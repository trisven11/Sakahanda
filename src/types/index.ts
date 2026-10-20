export type RiskLevel = 'LIGTAS' | 'BANTAYAN' | 'KRITIKAL';

export interface Barangay {
  psgcCode: string;
  name: string;
  municipality: string;
  lat: number;
  lng: number;
  farmerCount: number;
  riskLevel: RiskLevel;
  hasSensor: boolean;
  statusNote: string;
  gridX: number; // for schematic map rendering
  gridY: number;
  hectares?: string;
  crops?: string;
  irrigationSource?: string;
  activeSitios?: string;
}

export type WaterSource = 'own_pump' | 'irrigation_canal' | 'rainfed_only';
export type FarmerLanguage = 'filipino' | 'ilocano';

export interface Farmer {
  id: string;
  name: string;
  mobile: string;
  barangayCode: string;
  barangayName: string;
  crop: string;
  transplantingDate: string;
  waterSource: WaterSource;
  language: FarmerLanguage;
  consentAt: string;
  optedOutAt?: string | null;
}

export interface SensorReading {
  id: string;
  sensorId: string;
  moisturePct: number;
  raw: number;
  recordedAt: string;
}

export interface ForecastDay {
  date: string;
  dayName: string;
  rainMm: number;
  et0Mm: number;
  rainProb: number;
  tempMaxC?: number;
  tempMinC?: number;
}

export interface SMSMessage {
  id: string;
  advisoryId: string;
  toName: string;
  toNumber: string;
  barangayName: string;
  level: RiskLevel;
  body: string;
  englishTranslation: string;
  ilocanoVersion: string;
  status: 'queued' | 'sending' | 'sent' | 'failed';
  timestamp: string;
  sentAt?: string;
  attempts: number;
}

export interface FarmerReply {
  id: string;
  fromNumber: string;
  farmerName: string;
  barangayName: string;
  text: string;
  timestamp: string;
  responseSent?: string;
}

export interface StationState {
  sensorOnline: boolean;
  moisturePct: number;
  rawAdc: number;
  lastReadingTime: string;
  daysUntilStress: number;
  currentDepletionMm: number;
  tawMm: number;
  rawMm: number;
  currentLevel: RiskLevel;
  previousLevel: RiskLevel;
  consecutiveStepsAtPending: number;
  pendingLevel?: RiskLevel;
}

export interface AlertEvent {
  id: string;
  timestamp: string;
  level: RiskLevel;
  previousLevel: RiskLevel;
  barangayName: string;
  moisturePct: number;
  rawAdc: number;
  daysUntilStress: number;
  depletionMm: number;
  farmersAffected: number;
  smsDispatchedCount: number;
  messagePreview: string;
}

export interface TownConfig {
  id: string;
  name: string;
  province: string;
  region: string;
  fullTitle: string;
  maoOffice: string;
  lat: number;
  lng: number;
  zoom: number;
  sensorBarangayName: string;
  sensorId: string;
  description: string;
  cropSeason?: string;
  primaryIrrigation?: string;
}

export interface AppState {
  currentTown?: TownConfig;
  station: StationState;
  barangays: Barangay[];
  farmers: Farmer[];
  sensorHistory: SensorReading[];
  forecast: ForecastDay[];
  smsOutbox: SMSMessage[];
  farmerReplies: FarmerReply[];
  alertHistory: AlertEvent[];
  lastUpdated: string;
  activeClientsCount: number;
}

export type WebSocketClientMessage =
  | { type: 'set_sensor'; moisturePct: number; rawAdc?: number }
  | { type: 'reset_demo' }
  | { type: 'register_farmer'; farmer: Omit<Farmer, 'id' | 'consentAt'> }
  | { type: 'send_reply'; text: string; fromNumber?: string }
  | { type: 'ping' };

export type WebSocketServerMessage =
  | { type: 'init'; state: AppState }
  | { type: 'state_updated'; state: AppState }
  | { type: 'reading_added'; reading: SensorReading; state: AppState }
  | { type: 'sms_sent'; message: SMSMessage }
  | { type: 'client_count'; count: number };
