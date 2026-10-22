import type { Barangay, Farmer } from '../types/index.ts';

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
  cropSeason: string;
  primaryIrrigation: string;
  barangays: Barangay[];
  farmers: Farmer[];
}

export const TOWN_PRESETS: TownConfig[] = [
  {
    id: 'morong_rizal',
    name: 'Morong',
    province: 'Rizal',
    region: 'Region IV-A (CALABARZON)',
    fullTitle: 'Morong, Rizal',
    maoOffice: 'MAO · Tanggapan ng Pambayang Agrikultor, Munisipyo ng Morong, Rizal',
    lat: 14.5126,
    lng: 121.2384,
    zoom: 13,
    sensorBarangayName: 'San Guillermo',
    sensorId: 'ESP32-MORONG-01',
    description: 'Sentro ng agrikultura sa Morong River basin. Pangunahing rice granary sa Lagundi (120-150 has), Maybancal (100-130 has), at Bombongan (85-100 has); upland agroforestry sa San Guillermo (150-180 has); at makasaysayang pamana ng Kapisanang Magsasaka (1897), NIA Maybangkal CIS, at Barihan-Lagundi Solar Pump.',
    cropSeason: 'Wet Season 2026 (Palay NSIC Rc-222 / Tubigan 18 & Rc-160)',
    primaryIrrigation: 'Barihan-Lagundi Solar Pump, Maybangkal CIS, Uugong CIS, Agas-As Small Irrigation, at Shallow Tube Wells',
    barangays: [
      {
        psgcCode: '045809005',
        name: 'San Guillermo',
        municipality: 'Morong, Rizal',
        lat: 14.5361,
        lng: 121.258,
        farmerCount: 8,
        riskLevel: 'LIGTAS',
        hasSensor: true,
        statusNote: '150-180 has. upland rice & prutas sa Sitio Agas-As; Reference AWD Station',
        gridX: 38,
        gridY: 66,
        hectares: '150 - 180 has.',
        crops: 'Prutas (Mangga, Saging), Upland Rice',
        irrigationSource: 'Agas-As Small Irrigation, Rainfed',
        activeSitios: 'Sitio Agas-As, Sitio Kay-umboy',
      },
      {
        psgcCode: '045809003',
        name: 'Lagundi',
        municipality: 'Morong, Rizal',
        lat: 14.5204,
        lng: 121.2185,
        farmerCount: 9,
        riskLevel: 'BANTAYAN',
        hasSensor: false,
        statusNote: '120-150 has. pangunahing palayan; Barihan-Lagundi Solar Pump & Sitio Pulong Kumanoy',
        gridX: 68,
        gridY: 28,
        hectares: '120 - 150 has.',
        crops: 'Palay, Mais, Gulayan',
        irrigationSource: 'Barihan-Lagundi Solar Pump, CIS',
        activeSitios: 'Sitio Pulong Kumanoy, Sitio Barihan',
      },
      {
        psgcCode: '045809004',
        name: 'Maybancal',
        municipality: 'Morong, Rizal',
        lat: 14.5085,
        lng: 121.2483,
        farmerCount: 8,
        riskLevel: 'LIGTAS',
        hasSensor: false,
        statusNote: '100-130 has. Maybangkal CIS (gravity diversion) at Shallow Tube Wells sa Sitio Tanza',
        gridX: 55,
        gridY: 48,
        hectares: '100 - 130 has.',
        crops: 'Palay, Okra, Kamatis',
        irrigationSource: 'Maybangkal CIS, Shallow Tube Wells',
        activeSitios: 'Sitio Tanza, Purok 3 & 4',
      },
      {
        psgcCode: '045809001',
        name: 'Bombongan',
        municipality: 'Morong, Rizal',
        lat: 14.5042,
        lng: 121.229,
        farmerCount: 6,
        riskLevel: 'LIGTAS',
        hasSensor: false,
        statusNote: '85-100 has. sa Sitio Uugong; Uugong CIS & Morong River diversion',
        gridX: 44,
        gridY: 88,
        hectares: '85 - 100 has.',
        crops: 'Palay, Talong, Sitaw',
        irrigationSource: 'Uugong CIS, Morong River diversion',
        activeSitios: 'Sitio Uugong, Purok 1 & 2',
      },
      {
        psgcCode: '045809008',
        name: 'San Pedro',
        municipality: 'Morong, Rizal',
        lat: 14.502,
        lng: 121.2425,
        farmerCount: 5,
        riskLevel: 'LIGTAS',
        hasSensor: false,
        statusNote: '< 10 has. bantayog ng "Statwa ng Magsasaka"; makasaysayang pamana ng Kapisanang Magsasaka',
        gridX: 62,
        gridY: 86,
        hectares: '< 10 has.',
        crops: 'Urban gardening, ornamental',
        irrigationSource: 'Deep well / Piped water',
        activeSitios: 'Urban / Residential zones (Statwa ng Magsasaka)',
      },
      {
        psgcCode: '045809006',
        name: 'San Jose',
        municipality: 'Morong, Rizal',
        lat: 14.498,
        lng: 121.236,
        farmerCount: 4,
        riskLevel: 'LIGTAS',
        hasSensor: false,
        statusNote: '< 10 has. pocket farmlands at gulayan sa Poblacion',
        gridX: 52,
        gridY: 72,
        hectares: '< 10 has.',
        crops: 'Halamang Ugat, Backyard crops',
        irrigationSource: 'Deep well / Piped water',
        activeSitios: 'Urban / Residential zones',
      },
      {
        psgcCode: '045809007',
        name: 'San Juan',
        municipality: 'Morong, Rizal',
        lat: 14.5105,
        lng: 121.2405,
        farmerCount: 3,
        riskLevel: 'LIGTAS',
        hasSensor: false,
        statusNote: '15-20 has. sa Sitio San Juan Ibaba; tabing-ilog at bukana ng lawa',
        gridX: 59,
        gridY: 77,
        hectares: '15 - 20 has.',
        crops: 'Palay, Gulayan (tag-araw)',
        irrigationSource: 'Ilog Morong, Rainfed',
        activeSitios: 'Sitio San Juan Ibaba',
      },
      {
        psgcCode: '045809002',
        name: 'Can-Cal-Lan',
        municipality: 'Morong, Rizal',
        lat: 14.512,
        lng: 121.233,
        farmerCount: 4,
        riskLevel: 'LIGTAS',
        hasSensor: false,
        statusNote: '30-45 has. sa Sitio Wawa; baybaying lawa na binabantayan sa backflow',
        gridX: 67,
        gridY: 70,
        hectares: '30 - 45 has.',
        crops: 'Palay, Kangkong, Isda',
        irrigationSource: 'Rainfed, Laguna Lake backflow',
        activeSitios: 'Sitio Wawa, Coastal areas',
      },
    ],
    farmers: [
      { id: 'mr-sg-1', name: 'Mang Juan dela Cruz (Sitio Agas-As)', mobile: '09171234567', barangayCode: '045809005', barangayName: 'San Guillermo', crop: 'Palay (NSIC Rc-222) / Mangga', transplantingDate: '2026-08-15', waterSource: 'irrigation_canal', language: 'filipino', consentAt: '2026-08-10' },
      { id: 'mr-sg-2', name: 'Aling Maria Santos (Sitio Kay-umboy)', mobile: '09182345678', barangayCode: '045809005', barangayName: 'San Guillermo', crop: 'Upland Rice / Saging', transplantingDate: '2026-08-20', waterSource: 'rainfed_only', language: 'filipino', consentAt: '2026-08-11' },
      { id: 'mr-sg-3', name: 'Tatay Pedro Reyes', mobile: '09193456789', barangayCode: '045809005', barangayName: 'San Guillermo', crop: 'Palay / Gulayan', transplantingDate: '2026-08-12', waterSource: 'own_pump', language: 'filipino', consentAt: '2026-08-12' },
      { id: 'mr-lg-1', name: 'Ka Roger Mendoza (Sitio Pulong Kumanoy)', mobile: '09248901234', barangayCode: '045809003', barangayName: 'Lagundi', crop: 'Palay (Tubigan 18) / Mais', transplantingDate: '2026-08-14', waterSource: 'irrigation_canal', language: 'filipino', consentAt: '2026-08-10' },
      { id: 'mr-lg-2', name: 'Ate Cora Diaz (Sitio Barihan)', mobile: '09259012345', barangayCode: '045809003', barangayName: 'Lagundi', crop: 'Palay (Barihan Solar Pump)', transplantingDate: '2026-08-19', waterSource: 'irrigation_canal', language: 'filipino', consentAt: '2026-08-12' },
      { id: 'mr-mb-1', name: 'Mang Crispin Soriano (Sitio Tanza)', mobile: '09260123456', barangayCode: '045809004', barangayName: 'Maybancal', crop: 'Palay (Maybangkal CIS)', transplantingDate: '2026-08-16', waterSource: 'irrigation_canal', language: 'filipino', consentAt: '2026-08-13' },
      { id: 'mr-mb-2', name: 'Kuya Berto Ramos (Purok 3)', mobile: '09204567890', barangayCode: '045809004', barangayName: 'Maybancal', crop: 'Palay / Okra / Kamatis', transplantingDate: '2026-08-18', waterSource: 'own_pump', language: 'filipino', consentAt: '2026-08-14' },
      { id: 'mr-bm-1', name: 'Nanay Elena Bautista (Sitio Uugong)', mobile: '09215678901', barangayCode: '045809001', barangayName: 'Bombongan', crop: 'Palay (Uugong CIS) / Sitaw', transplantingDate: '2026-08-22', waterSource: 'irrigation_canal', language: 'filipino', consentAt: '2026-08-15' },
      { id: 'mr-bm-2', name: 'Mang Lando Garcia (Purok 1)', mobile: '09226789012', barangayCode: '045809001', barangayName: 'Bombongan', crop: 'Palay / Talong', transplantingDate: '2026-08-10', waterSource: 'own_pump', language: 'filipino', consentAt: '2026-08-15' },
      { id: 'mr-cl-1', name: 'Mang Berting Perez (Sitio Wawa)', mobile: '09437788001', barangayCode: '045809002', barangayName: 'Can-Cal-Lan', crop: 'Palay / Kangkong / Isda', transplantingDate: '2026-08-20', waterSource: 'rainfed_only', language: 'filipino', consentAt: '2026-08-18' },
      { id: 'mr-sj-1', name: 'Tatay Celso Raymundo (Sitio San Juan Ibaba)', mobile: '09415566889', barangayCode: '045809007', barangayName: 'San Juan', crop: 'Palay / Gulayan', transplantingDate: '2026-08-18', waterSource: 'own_pump', language: 'filipino', consentAt: '2026-08-14' },
      { id: 'mr-sp-1', name: 'Manong Tomas Pascual (Statwa ng Magsasaka)', mobile: '09237890123', barangayCode: '045809008', barangayName: 'San Pedro', crop: 'Urban Farming / Gulayan', transplantingDate: '2026-08-25', waterSource: 'own_pump', language: 'filipino', consentAt: '2026-08-16' },
      { id: 'mr-so-1', name: 'Nanay Fe San Jose', mobile: '09448899112', barangayCode: '045809006', barangayName: 'San Jose', crop: 'Halamang Ugat / Backyard crops', transplantingDate: '2026-08-24', waterSource: 'rainfed_only', language: 'filipino', consentAt: '2026-08-19' },
    ],
  },
];

/** SakaHanda is scoped to a single municipality: Morong, Rizal. */
export const MORONG_TOWN: TownConfig = TOWN_PRESETS[0];

export function createCustomTown(params?: Partial<TownConfig>): TownConfig {
  return {
    ...MORONG_TOWN,
    ...params,
  };
}
