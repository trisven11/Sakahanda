import type { Barangay, Farmer, ForecastDay, SensorReading } from '../types/index.ts';
import { MORONG_TOWN } from './townPresets.ts';

export const INITIAL_BARANGAYS: Barangay[] = MORONG_TOWN.barangays;

export const INITIAL_FARMERS: Farmer[] = MORONG_TOWN.farmers;

export const INITIAL_FORECAST: ForecastDay[] = [
  { date: '2026-10-05', dayName: 'Lun Okt 5', rainMm: 0.0, et0Mm: 4.6, rainProb: 10, tempMaxC: 32, tempMinC: 24 },
  { date: '2026-10-06', dayName: 'Mar Okt 6', rainMm: 0.0, et0Mm: 4.8, rainProb: 5, tempMaxC: 33, tempMinC: 25 },
  { date: '2026-10-07', dayName: 'Miy Okt 7', rainMm: 2.4, et0Mm: 5.0, rainProb: 45, tempMaxC: 31, tempMinC: 24 },
  { date: '2026-10-08', dayName: 'Huw Okt 8', rainMm: 0.0, et0Mm: 4.9, rainProb: 15, tempMaxC: 33, tempMinC: 25 },
  { date: '2026-10-09', dayName: 'Biy Okt 9', rainMm: 0.0, et0Mm: 5.1, rainProb: 10, tempMaxC: 34, tempMinC: 25 },
  { date: '2026-10-10', dayName: 'Sab Okt 10', rainMm: 0.0, et0Mm: 5.2, rainProb: 10, tempMaxC: 34, tempMinC: 26 },
  { date: '2026-10-11', dayName: 'Lin Okt 11', rainMm: 1.2, et0Mm: 5.0, rainProb: 30, tempMaxC: 32, tempMinC: 25 },
  { date: '2026-10-12', dayName: 'Lun Okt 12', rainMm: 0.0, et0Mm: 4.7, rainProb: 10, tempMaxC: 33, tempMinC: 24 },
  { date: '2026-10-13', dayName: 'Mar Okt 13', rainMm: 0.0, et0Mm: 4.9, rainProb: 15, tempMaxC: 33, tempMinC: 25 },
  { date: '2026-10-14', dayName: 'Miy Okt 14', rainMm: 3.0, et0Mm: 5.0, rainProb: 50, tempMaxC: 31, tempMinC: 24 },
];

export const INITIAL_SENSOR_HISTORY: SensorReading[] = [
  { id: 'sr-1', sensorId: 'ESP32-MORONG-01', moisturePct: 70, raw: 2855, recordedAt: '10:00:00 AM' },
  { id: 'sr-2', sensorId: 'ESP32-MORONG-01', moisturePct: 70.2, raw: 2862, recordedAt: '10:00:10 AM' },
  { id: 'sr-3', sensorId: 'ESP32-MORONG-01', moisturePct: 69.8, raw: 2850, recordedAt: '10:00:20 AM' },
  { id: 'sr-4', sensorId: 'ESP32-MORONG-01', moisturePct: 70.1, raw: 2860, recordedAt: '10:00:30 AM' },
  { id: 'sr-5', sensorId: 'ESP32-MORONG-01', moisturePct: 70.0, raw: 2858, recordedAt: '10:00:40 AM' },
  { id: 'sr-6', sensorId: 'ESP32-MORONG-01', moisturePct: 69.9, raw: 2852, recordedAt: '10:00:50 AM' },
  { id: 'sr-7', sensorId: 'ESP32-MORONG-01', moisturePct: 70.1, raw: 2861, recordedAt: '10:01:00 AM' },
];
