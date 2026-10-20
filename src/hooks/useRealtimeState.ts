import { useState, useEffect, useRef, useCallback } from 'react';
import {
  AppState,
  Farmer,
  SensorReading,
  SMSMessage,
  WebSocketClientMessage,
  WebSocketServerMessage,
} from '../types/index.ts';
import {
  INITIAL_FORECAST,
  INITIAL_SENSOR_HISTORY,
} from '../data/seedData.ts';
import { MORONG_TOWN } from '../data/townPresets.ts';

const DEFAULT_INITIAL_STATE: AppState = {
  currentTown: MORONG_TOWN,
  station: {
    sensorOnline: true,
    moisturePct: 70.0,
    rawAdc: 2855,
    lastReadingTime: 'Just now',
    daysUntilStress: 7,
    currentDepletionMm: 0,
    tawMm: 108,
    rawMm: 44,
    currentLevel: 'LIGTAS',
    previousLevel: 'LIGTAS',
    consecutiveStepsAtPending: 0,
  },
  barangays: MORONG_TOWN.barangays,
  farmers: MORONG_TOWN.farmers,
  sensorHistory: INITIAL_SENSOR_HISTORY,
  forecast: INITIAL_FORECAST,
  smsOutbox: [],
  farmerReplies: [],
  alertHistory: [],
  lastUpdated: new Date().toISOString(),
  activeClientsCount: 1,
};

export function useRealtimeState() {
  const [state, setState] = useState<AppState>(DEFAULT_INITIAL_STATE);
  const [connected, setConnected] = useState(false);
  const [latestSmsAlert, setLatestSmsAlert] = useState<SMSMessage | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const playChime = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.setValueAtTime(880.0, audioCtx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch {
      // AudioContext might be blocked until user gesture, ignore
    }
  }, [soundEnabled]);

  // Initial fetch from REST API as fallback/instant data
  useEffect(() => {
    fetch('/api/state')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setState(data);
      })
      .catch(() => {
        // use default state
      });
  }, []);

  // WebSocket Connection
  useEffect(() => {
    let isMounted = true;

    function connectWs() {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}`;

      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!isMounted) return;
          setConnected(true);
        };

        ws.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const data: WebSocketServerMessage = JSON.parse(event.data);
            if (data.type === 'init' || data.type === 'state_updated') {
              setState(data.state);
            } else if (data.type === 'reading_added') {
              setState(data.state);
            } else if (data.type === 'sms_sent') {
              setLatestSmsAlert(data.message);
              playChime();
            } else if (data.type === 'client_count') {
              setState((prev) => ({ ...prev, activeClientsCount: data.count }));
            }
          } catch (e) {
            console.error('Failed to parse WebSocket message:', e);
          }
        };

        ws.onclose = () => {
          if (!isMounted) return;
          setConnected(false);
          // Auto reconnect after 2 seconds
          reconnectTimeoutRef.current = setTimeout(connectWs, 2000);
        };

        ws.onerror = () => {
          ws.close();
        };
      } catch (err) {
        console.warn('WebSocket connection error:', err);
        reconnectTimeoutRef.current = setTimeout(connectWs, 2000);
      }
    }

    connectWs();

    return () => {
      isMounted = false;
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [playChime]);

  const sendWsMessage = (msg: WebSocketClientMessage) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    } else {
      // Fallback to REST API if WebSocket is temporarily disconnected
      if (msg.type === 'set_sensor') {
        fetch('/api/demo/trigger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'custom', moisture: msg.moisturePct }),
        });
      } else if (msg.type === 'reset_demo') {
        fetch('/api/demo/trigger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'reset' }),
        });
      }
    }
  };

  const setSensor = (moisturePct: number, rawAdc?: number) => {
    sendWsMessage({ type: 'set_sensor', moisturePct, rawAdc });
  };

  const triggerPreset = (preset: 'wet' | 'dry' | 'bone_dry') => {
    if (preset === 'wet') setSensor(70.0, 2855);
    else if (preset === 'dry') setSensor(48.0, 1980);
    else if (preset === 'bone_dry') setSensor(28.0, 1150);
  };

  const resetDemo = () => {
    sendWsMessage({ type: 'reset_demo' });
  };

  const registerFarmer = async (farmer: Omit<Farmer, 'id' | 'consentAt'>) => {
    // Send over WebSocket or REST
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      sendWsMessage({ type: 'register_farmer', farmer });
      return true;
    } else {
      const res = await fetch('/api/farmers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(farmer),
      });
      return res.ok;
    }
  };

  const sendFarmerReply = (text: string, fromNumber?: string) => {
    sendWsMessage({ type: 'send_reply', text, fromNumber });
  };

  return {
    state,
    connected,
    latestSmsAlert,
    soundEnabled,
    setSoundEnabled,
    setSensor,
    triggerPreset,
    resetDemo,
    registerFarmer,
    sendFarmerReply,
  };
}
