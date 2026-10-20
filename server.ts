import express, { Request, Response } from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import mqtt from 'mqtt';
import {
  AppState,
  Barangay,
  Farmer,
  ForecastDay,
  RiskLevel,
  SensorReading,
  SMSMessage,
  FarmerReply,
  AlertEvent,
  WebSocketClientMessage,
  WebSocketServerMessage,
} from './src/types/index.ts';
import {
  INITIAL_FORECAST,
  INITIAL_SENSOR_HISTORY,
} from './src/data/seedData.ts';
import {
  MORONG_TOWN,
  TownConfig,
} from './src/data/townPresets.ts';
import {
  simulateWaterBalance,
  evaluateAlertLevel,
  generateSMSAdvisory,
  DEFAULT_PALAY_CONFIG,
} from './src/utils/engine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

const app = express();
app.use(express.json());

// Enable CORS for external IoT simulators (Wokwi, Postman, hardware ESP32)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer });

// In-memory Authoritative State
let currentMoisturePct = 70.0;
let currentRawAdc = 2855;
let sensorOnline = true;

// SakaHanda is scoped to a single municipality: Morong, Rizal
const currentTown: TownConfig = JSON.parse(JSON.stringify(MORONG_TOWN));
const barangays: Barangay[] = JSON.parse(JSON.stringify(currentTown.barangays));
const farmers: Farmer[] = JSON.parse(JSON.stringify(currentTown.farmers));
let forecast: ForecastDay[] = JSON.parse(JSON.stringify(INITIAL_FORECAST));
const sensorHistory: SensorReading[] = JSON.parse(JSON.stringify(INITIAL_SENSOR_HISTORY));
const smsOutbox: SMSMessage[] = [];
const farmerReplies: FarmerReply[] = [];
const alertHistory: AlertEvent[] = [];

// State machine tracking for hysteresis
let stateMachine = {
  currentLevel: 'LIGTAS' as RiskLevel,
  previousLevel: 'LIGTAS' as RiskLevel,
  pendingLevel: undefined as RiskLevel | undefined,
  consecutiveStepsAtPending: 0,
};

let lastSimResult = simulateWaterBalance(currentMoisturePct, forecast, DEFAULT_PALAY_CONFIG);

function recalculateState() {
  lastSimResult = simulateWaterBalance(currentMoisturePct, forecast, DEFAULT_PALAY_CONFIG);
  const evaluation = evaluateAlertLevel(lastSimResult.daysUntilStress, stateMachine);

  const levelChanged = evaluation.changed;
  const previousLevel = stateMachine.currentLevel;
  stateMachine.currentLevel = evaluation.nextLevel;
  stateMachine.pendingLevel = evaluation.nextState.pendingLevel;
  stateMachine.consecutiveStepsAtPending = evaluation.nextState.consecutiveStepsAtPending;

  // Update Reference Sensor Barangay on the map
  const sensorBrgy = barangays.find((b) => b.hasSensor) || barangays[0];
  if (sensorBrgy) {
    sensorBrgy.riskLevel = stateMachine.currentLevel;
  }

  // If level changed, log alert event & queue SMS outbox messages
  if (levelChanged) {
    const brgyName = sensorBrgy ? sensorBrgy.name : currentTown.sensorBarangayName;
    const targetFarmers = farmers.filter(
      (f) =>
        (f.barangayName.toLowerCase() === brgyName.toLowerCase() ||
          (sensorBrgy && f.barangayCode === sensorBrgy.psgcCode)) &&
        !f.optedOutAt
    );
    const advisoryTexts = generateSMSAdvisory(
      stateMachine.currentLevel,
      brgyName,
      lastSimResult.daysUntilStress,
      'Okt 14'
    );
    const alertEvent: AlertEvent = {
      id: `alert-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      level: stateMachine.currentLevel,
      previousLevel,
      barangayName: brgyName,
      moisturePct: currentMoisturePct,
      rawAdc: currentRawAdc,
      daysUntilStress: lastSimResult.daysUntilStress,
      depletionMm: lastSimResult.initialDepletionMm,
      farmersAffected: targetFarmers.length,
      smsDispatchedCount: targetFarmers.length,
      messagePreview: advisoryTexts.filipino,
    };
    alertHistory.unshift(alertEvent);

    queueSmsForBarangay(brgyName, stateMachine.currentLevel, lastSimResult.daysUntilStress);
  }

  return { levelChanged, previousLevel, currentLevel: stateMachine.currentLevel };
}

// Real-World Semaphore SMS Integration for Hackathon Stage Demo
let liveSmsConfig = {
  apiKey: process.env.SEMAPHORE_API_KEY || '',
  phoneNumber: '',
  enabled: false,
};

async function sendSemaphoreSMS(number: string, message: string) {
  if (!liveSmsConfig.apiKey || !number) return null;
  try {
    const params = new URLSearchParams();
    params.append('apikey', liveSmsConfig.apiKey);
    params.append('number', number);
    params.append('message', message);
    params.append('sendername', 'SEMAPHORE');

    const resp = await fetch('https://api.semaphore.co/api/v4/messages', {
      method: 'POST',
      body: params,
    });
    const data = await resp.json();
    console.log('[SEMAPHORE LIVE REAL-PHONE SMS DISPATCHED]:', data);
    return data;
  } catch (err) {
    console.error('[SEMAPHORE DISPATCH ERROR]:', err);
    return null;
  }
}

function queueSmsForBarangay(barangayName: string, level: RiskLevel, daysUntilStress: number) {
  const targetFarmers = farmers.filter(
    (f) => f.barangayName.toLowerCase() === barangayName.toLowerCase() && !f.optedOutAt
  );

  const advisoryTexts = generateSMSAdvisory(level, barangayName, daysUntilStress, 'Okt 14');
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // If live real-phone SMS is configured, dispatch the text to the presenter's physical phone!
  if (liveSmsConfig.enabled && liveSmsConfig.apiKey && liveSmsConfig.phoneNumber) {
    sendSemaphoreSMS(liveSmsConfig.phoneNumber, advisoryTexts.filipino);
  }

  targetFarmers.forEach((farmer, idx) => {
    const smsId = `sms-${Date.now()}-${idx}`;
    const smsMsg: SMSMessage = {
      id: smsId,
      advisoryId: `adv-${Date.now()}`,
      toName: farmer.name,
      toNumber: farmer.mobile,
      barangayName: farmer.barangayName,
      level,
      body: farmer.language === 'ilocano' ? advisoryTexts.ilocano : advisoryTexts.filipino,
      englishTranslation: advisoryTexts.english,
      ilocanoVersion: advisoryTexts.ilocano,
      status: 'queued',
      timestamp: timeStr,
      attempts: 1,
    };
    smsOutbox.unshift(smsMsg);

    // Simulate SMS delivery via Android SMS Gateway
    setTimeout(() => {
      const found = smsOutbox.find((s) => s.id === smsId);
      if (found) {
        found.status = 'sent';
        found.sentAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        broadcast({ type: 'sms_sent', message: found });
        broadcastState();
      }
    }, 1200 + idx * 300);
  });
}

function getFullAppState(): AppState {
  return {
    currentTown,
    station: {
      sensorOnline,
      moisturePct: currentMoisturePct,
      rawAdc: currentRawAdc,
      lastReadingTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      daysUntilStress: lastSimResult.daysUntilStress,
      currentDepletionMm: lastSimResult.initialDepletionMm,
      tawMm: lastSimResult.tawMm,
      rawMm: lastSimResult.rawMm,
      currentLevel: stateMachine.currentLevel,
      previousLevel: stateMachine.previousLevel,
      consecutiveStepsAtPending: stateMachine.consecutiveStepsAtPending,
      pendingLevel: stateMachine.pendingLevel,
    },
    barangays,
    farmers,
    sensorHistory: sensorHistory.slice(-15),
    forecast,
    smsOutbox: smsOutbox.slice(0, 30),
    farmerReplies: farmerReplies.slice(0, 20),
    alertHistory: alertHistory.slice(0, 50),
    lastUpdated: new Date().toISOString(),
    activeClientsCount: wss.clients.size,
  };
}

function broadcast(msg: WebSocketServerMessage) {
  const payload = JSON.stringify(msg);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

function broadcastState() {
  const state = getFullAppState();
  broadcast({ type: 'state_updated', state });
}

// WebSocket connection handling
wss.on('connection', (ws: WebSocket) => {
  // Send initial full state to newly connected client
  const initialState = getFullAppState();
  ws.send(JSON.stringify({ type: 'init', state: initialState }));

  // Notify all clients of new connection count
  broadcast({ type: 'client_count', count: wss.clients.size });

  ws.on('message', async (data: string) => {
    try {
      const msg: WebSocketClientMessage = JSON.parse(data.toString());
      if (msg.type === 'set_sensor') {
        applySensorReading(msg.moisturePct, msg.rawAdc);
      } else if (msg.type === 'reset_demo') {
        resetDemoState();
      } else if (msg.type === 'register_farmer') {
        registerNewFarmer(msg.farmer);
      } else if (msg.type === 'send_reply') {
        handleFarmerReply(msg.text, msg.fromNumber);
      }
    } catch (e) {
      console.error('Error handling WebSocket message:', e);
    }
  });

  ws.on('close', () => {
    broadcast({ type: 'client_count', count: wss.clients.size });
  });
});

function applySensorReading(moisturePct: number, rawAdc?: number) {
  currentMoisturePct = Math.max(0, Math.min(100, Math.round(moisturePct * 10) / 10));
  // Linear calibration: 70% ~ 2855, 50% ~ 2050, 35% ~ 1450
  currentRawAdc = rawAdc ?? Math.round(1450 + (currentMoisturePct - 35) * ((2855 - 1450) / 35));
  sensorOnline = true;

  const reading: SensorReading = {
    id: `sr-${Date.now()}`,
    sensorId: currentTown.sensorId || 'ESP32-NODE-01',
    moisturePct: currentMoisturePct,
    raw: currentRawAdc,
    recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
  sensorHistory.push(reading);
  if (sensorHistory.length > 30) sensorHistory.shift();

  recalculateState();
  broadcastState();
}

// Public IoT MQTT Broker Bridge for Wokwi Simulation & Live ESP32 Hardware
const MQTT_SENSOR_TOPIC = 'sakahanda/c66bdcde/sensor';
try {
  const mqttClient = mqtt.connect('mqtt://broker.hivemq.com:1883', {
    clientId: `sakahanda-backend-${Date.now()}`,
    clean: true,
  });

  mqttClient.on('connect', () => {
    console.log(`[MQTT] Connected to HiveMQ Broker. Subscribed to topic: ${MQTT_SENSOR_TOPIC}`);
    mqttClient.subscribe(MQTT_SENSOR_TOPIC);
  });

  mqttClient.on('message', (_topic, payload) => {
    try {
      const msgStr = payload.toString().trim();
      if (!msgStr) return;
      const data = JSON.parse(msgStr);
      let pct: number | undefined;
      let raw: number | undefined;

      if (typeof data.moisture === 'number') pct = data.moisture;
      else if (typeof data.moisture_pct === 'number') pct = data.moisture_pct;

      if (typeof data.raw === 'number') raw = data.raw;

      if (pct !== undefined || raw !== undefined) {
        if (pct === undefined && raw !== undefined) {
          pct = 35 + ((raw - 1450) / (2855 - 1450)) * 35;
        }
        if (pct !== undefined) {
          applySensorReading(pct, raw);
        }
      }
    } catch (e) {
      console.error('[MQTT] Message parsing error:', e);
    }
  });

  mqttClient.on('error', (err) => {
    console.warn('[MQTT] HiveMQ broker connection warning:', err.message);
  });
} catch (e) {
  console.error('[MQTT] Failed to start MQTT client:', e);
}

function resetDemoState() {
  currentMoisturePct = 70.0;
  currentRawAdc = 2855;
  sensorOnline = true;
  stateMachine = {
    currentLevel: 'LIGTAS',
    previousLevel: 'LIGTAS',
    pendingLevel: undefined,
    consecutiveStepsAtPending: 0,
  };
  const sensorBrgy = barangays.find((b) => b.hasSensor) || barangays[0];
  if (sensorBrgy) sensorBrgy.riskLevel = 'LIGTAS';

  sensorHistory.length = 0;
  sensorHistory.push(...JSON.parse(JSON.stringify(INITIAL_SENSOR_HISTORY)));
  smsOutbox.length = 0;
  farmerReplies.length = 0;
  alertHistory.length = 0;

  recalculateState();
  broadcastState();
}

function registerNewFarmer(farmerData: Omit<Farmer, 'id' | 'consentAt'>) {
  const newFarmer: Farmer = {
    ...farmerData,
    id: `f-${Date.now()}`,
    consentAt: new Date().toISOString(),
  };
  farmers.unshift(newFarmer);

  // Update barangay count
  const brgy = barangays.find((b) => b.name.toLowerCase() === farmerData.barangayName.toLowerCase());
  if (brgy) {
    brgy.farmerCount += 1;
  }

  broadcastState();
  return newFarmer;
}

function handleFarmerReply(text: string, fromNumber?: string) {
  const normalized = text.trim().toUpperCase();
  const farmer = farmers.find((f) => f.mobile === fromNumber) || farmers[0];

  let replyText = '';
  if (normalized === 'STATUS') {
    const days = lastSimResult.daysUntilStress;
    if (stateMachine.currentLevel === 'KRITIKAL') {
      replyText = `SakaHanda advisory: KRITIKAL level. Palay has ~${days} days of water. If you have pump, irrigate now.`;
    } else if (stateMachine.currentLevel === 'BANTAYAN') {
      replyText = `SakaHanda advisory: BANTAYAN level. ~${days} days before water stress. Wait to pump, monitor AWD tube.`;
    } else {
      replyText = `SakaHanda advisory: LIGTAS level. Soil moisture is good (~${currentMoisturePct}%). No action needed today.`;
    }
  } else if (normalized === 'STOP') {
    farmer.optedOutAt = new Date().toISOString();
    replyText = 'SakaHanda: You have successfully unsubscribed. Text START to receive water advisories again.';
  } else {
    replyText = 'SakaHanda: Salamat sa mensahe. I-text ang STATUS para sa kasalukuyang payo o STOP para mag-opt out.';
  }

  const replyRecord: FarmerReply = {
    id: `rep-${Date.now()}`,
    fromNumber: farmer.mobile,
    farmerName: farmer.name,
    barangayName: farmer.barangayName,
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    responseSent: replyText,
  };
  farmerReplies.unshift(replyRecord);

  // Also push reply into smsOutbox
  smsOutbox.unshift({
    id: `sms-rep-${Date.now()}`,
    advisoryId: `rep-adv-${Date.now()}`,
    toName: farmer.name,
    toNumber: farmer.mobile,
    barangayName: farmer.barangayName,
    level: stateMachine.currentLevel,
    body: replyText,
    englishTranslation: replyText,
    ilocanoVersion: replyText,
    status: 'sent',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    sentAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    attempts: 1,
  });

  broadcastState();
}

// REST Endpoints
app.get('/api/state', (_req: Request, res: Response) => {
  res.json(getFullAppState());
});

// ESP32 Hardware & Simulator POST Endpoint
app.post('/api/sensors/readings', (req: Request, res: Response) => {
  const { raw, moisture_pct } = req.body;

  // Signal validation (per Game Plan section 3: reject 0 or 4095 as loose wire)
  if (raw !== undefined && (raw <= 0 || raw >= 4095)) {
    return res.status(400).json({ error: 'Rejected: loose wire reading (0 or 4095)' });
  }

  let finalPct = currentMoisturePct;
  if (typeof moisture_pct === 'number') {
    finalPct = moisture_pct;
  } else if (typeof raw === 'number') {
    // Map raw ADC (1450 = 35%, 2855 = 70%)
    finalPct = 35 + ((raw - 1450) / (2855 - 1450)) * 35;
  }

  applySensorReading(finalPct, raw);
  res.json({ success: true, reading: { moisturePct: currentMoisturePct, raw: currentRawAdc } });
});

// Register farmer REST endpoint
app.post('/api/farmers', (req: Request, res: Response) => {
  const { name, mobile, barangayCode, barangayName, crop, transplantingDate, waterSource, language } = req.body;
  if (!name || !mobile || !barangayName) {
    return res.status(400).json({ error: 'Missing required farmer details' });
  }

  const newFarmer = registerNewFarmer({
    name,
    mobile,
    barangayCode: barangayCode || (barangays[0] ? barangays[0].psgcCode : '045809005'),
    barangayName,
    crop: crop || 'Palay (SRI Organic)',
    transplantingDate: transplantingDate || new Date().toISOString().split('T')[0],
    waterSource: waterSource || 'own_pump',
    language: language || 'filipino',
  });

  res.status(201).json({ success: true, farmer: newFarmer });
});

// Demo mode trigger REST endpoint
app.post('/api/demo/trigger', (req: Request, res: Response) => {
  const { mode, moisture } = req.body;
  if (mode === 'wet') {
    applySensorReading(70.0, 2855);
  } else if (mode === 'dry') {
    applySensorReading(48.0, 1980);
  } else if (mode === 'bone_dry') {
    // 28% moisture is past RAW stress threshold (0-2 days -> KRITIKAL)
    applySensorReading(28.0, 1150);
  } else if (mode === 'custom' && typeof moisture === 'number') {
    applySensorReading(moisture);
  } else if (mode === 'reset') {
    resetDemoState();
  }
  res.json({ success: true, state: getFullAppState() });
});

// Farmer two-way reply webhook endpoint (for Android SMS Gateway or UI)
app.post('/api/sms/reply', (req: Request, res: Response) => {
  const { text, fromNumber } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Missing text content' });
  }
  handleFarmerReply(text, fromNumber);
  res.json({ success: true });
});

// Real-Phone Semaphore SMS Configuration & Testing Endpoints
app.get('/api/sms/live-config', (_req: Request, res: Response) => {
  res.json({
    enabled: liveSmsConfig.enabled,
    phoneNumber: liveSmsConfig.phoneNumber,
    hasApiKey: Boolean(liveSmsConfig.apiKey),
    apiKeyMasked: liveSmsConfig.apiKey ? `${liveSmsConfig.apiKey.slice(0, 4)}••••••••` : '',
  });
});

app.post('/api/sms/live-config', (req: Request, res: Response) => {
  const { apiKey, phoneNumber, enabled } = req.body;
  if (typeof apiKey === 'string' && apiKey.trim()) {
    liveSmsConfig.apiKey = apiKey.trim();
  }
  if (typeof phoneNumber === 'string') {
    liveSmsConfig.phoneNumber = phoneNumber.trim();
  }
  if (typeof enabled === 'boolean') {
    liveSmsConfig.enabled = enabled;
  }
  res.json({
    success: true,
    enabled: liveSmsConfig.enabled,
    phoneNumber: liveSmsConfig.phoneNumber,
    hasApiKey: Boolean(liveSmsConfig.apiKey),
  });
});

app.post('/api/sms/send-test', async (req: Request, res: Response) => {
  const { number, message } = req.body;
  const targetNumber = number || liveSmsConfig.phoneNumber;
  if (!targetNumber) {
    return res.status(400).json({ error: 'Please enter a valid mobile number (e.g. 09171234567)' });
  }
  if (!liveSmsConfig.apiKey) {
    return res.status(400).json({
      error: 'Semaphore API key is missing. Sign up for free at semaphore.co to get 50 free SMS credits!',
    });
  }

  const msgToSend = message || `SakaHanda ${currentTown.name}: Live test alert for T.I.P.A. Hackathon. Status: KRITIKAL! Soil moisture at 35%. Halos walang ulan hanggang Okt 14.`;
  const result = await sendSemaphoreSMS(targetNumber, msgToSend);
  if (result) {
    res.json({ success: true, result });
  } else {
    res.status(500).json({ error: 'Failed to dispatch SMS via Semaphore API' });
  }
});

// Municipality info endpoint (read-only; SakaHanda is fixed to Morong, Rizal)
app.get('/api/town', (_req: Request, res: Response) => {
  res.json({ currentTown });
});

// Fetch live weather from Open-Meteo for coordinates or use cached
let lastForecastFetch = 0;

async function fetchForecastForCoords(lat: number, lng: number) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=precipitation_sum,et0_fao_evapotranspiration,precipitation_probability_max,temperature_2m_max,temperature_2m_min&timezone=Asia%2FManila&forecast_days=10`;
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      const days = ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'];
      const months = ['Ene', 'Peb', 'Mar', 'Abr', 'May', 'Hun', 'Hul', 'Ago', 'Set', 'Okt', 'Nob', 'Dis'];

      const parsedForecast: ForecastDay[] = data.daily.time.map((t: string, i: number) => {
        const d = new Date(t);
        const dayName = `${days[d.getDay()]} ${months[d.getMonth()]} ${d.getDate()}`;
        return {
          date: t,
          dayName,
          rainMm: Math.round((data.daily.precipitation_sum?.[i] ?? 0) * 10) / 10,
          et0Mm: Math.round((data.daily.et0_fao_evapotranspiration?.[i] ?? 4.8) * 10) / 10,
          rainProb: data.daily.precipitation_probability_max?.[i] ?? 10,
          tempMaxC: Math.round(data.daily.temperature_2m_max?.[i] ?? 32),
          tempMinC: Math.round(data.daily.temperature_2m_min?.[i] ?? 24),
        };
      });
      forecast = parsedForecast;
      lastForecastFetch = Date.now();
      recalculateState();
      broadcastState();
      return true;
    }
  } catch (err) {
    console.warn(`Open-Meteo fetch failed for ${lat}, ${lng}:`, err);
  }
  return false;
}

app.get('/api/forecast', async (req: Request, res: Response) => {
  const reqLat = req.query.lat ? parseFloat(req.query.lat as string) : currentTown.lat;
  const reqLng = req.query.lng ? parseFloat(req.query.lng as string) : currentTown.lng;
  const now = Date.now();

  // 1-hour cache
  if (now - lastForecastFetch < 60 * 60 * 1000 && forecast.length > 0) {
    return res.json({ forecast, source: 'cache' });
  }

  const success = await fetchForecastForCoords(reqLat, reqLng);
  if (success) {
    return res.json({ forecast, source: 'open-meteo' });
  }
  res.json({ forecast, source: 'fallback' });
});

// Periodic sensor heartbeat reading (every 10s) to simulate live ESP32 in demo
setInterval(() => {
  // Minor natural fluctuations (±0.2%)
  const jitter = (Math.random() - 0.5) * 0.4;
  const newMoisture = Math.max(0, Math.min(100, Math.round((currentMoisturePct + jitter) * 10) / 10));
  const rawJitter = Math.round((Math.random() - 0.5) * 8);

  const reading: SensorReading = {
    id: `sr-${Date.now()}`,
    sensorId: currentTown.sensorId || 'ESP32-NODE-01',
    moisturePct: newMoisture,
    raw: currentRawAdc + rawJitter,
    recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
  sensorHistory.push(reading);
  if (sensorHistory.length > 20) sensorHistory.shift();

  broadcast({
    type: 'reading_added',
    reading,
    state: getFullAppState(),
  });
}, 10000);

// Initial calculation on start
recalculateState();

// Vite Middleware integration in dev or static files in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`🌾 SakaHanda Server & WebSocket listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
