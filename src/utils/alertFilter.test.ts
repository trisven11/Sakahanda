import test from 'node:test';
import assert from 'node:assert/strict';
import { filterAndSortAlerts, getSeverityRank } from './alertFilter.ts';
import type { AlertEvent } from '../types/index.ts';

const mockAlerts: AlertEvent[] = [
  {
    id: 'alert-1',
    timestamp: '09:00:00 AM',
    level: 'LIGTAS',
    previousLevel: 'BANTAYAN',
    barangayName: 'San Guillermo',
    moisturePct: 70,
    rawAdc: 2855,
    daysUntilStress: 7,
    depletionMm: 0,
    farmersAffected: 7,
    smsDispatchedCount: 7,
    messagePreview: 'Sapat na ulit ang tubig...',
  },
  {
    id: 'alert-2',
    timestamp: '09:05:00 AM',
    level: 'BANTAYAN',
    previousLevel: 'LIGTAS',
    barangayName: 'San Guillermo',
    moisturePct: 50,
    rawAdc: 2050,
    daysUntilStress: 4,
    depletionMm: 18,
    farmersAffected: 7,
    smsDispatchedCount: 7,
    messagePreview: 'Natutuyo na ang lupa...',
  },
  {
    id: 'alert-3',
    timestamp: '09:10:00 AM',
    level: 'KRITIKAL',
    previousLevel: 'BANTAYAN',
    barangayName: 'San Guillermo',
    moisturePct: 28,
    rawAdc: 1150,
    daysUntilStress: 0,
    depletionMm: 60,
    farmersAffected: 7,
    smsDispatchedCount: 7,
    messagePreview: 'Kulang na sa tubig ngayon...',
  },
];

test('getSeverityRank returns correct relative weights', () => {
  assert.equal(getSeverityRank('KRITIKAL'), 3);
  assert.equal(getSeverityRank('BANTAYAN'), 2);
  assert.equal(getSeverityRank('LIGTAS'), 1);
});

test('filterAndSortAlerts filters by severity accurately', () => {
  const criticalOnly = filterAndSortAlerts(mockAlerts, 'critical', 'time_desc');
  assert.equal(criticalOnly.length, 1);
  assert.equal(criticalOnly[0].level, 'KRITIKAL');

  const warningOnly = filterAndSortAlerts(mockAlerts, 'warning', 'time_desc');
  assert.equal(warningOnly.length, 1);
  assert.equal(warningOnly[0].level, 'BANTAYAN');

  const infoOnly = filterAndSortAlerts(mockAlerts, 'information', 'time_desc');
  assert.equal(infoOnly.length, 1);
  assert.equal(infoOnly[0].level, 'LIGTAS');

  const all = filterAndSortAlerts(mockAlerts, 'all', 'time_desc');
  assert.equal(all.length, 3);
});

test('filterAndSortAlerts sorts by severity descending (Critical first)', () => {
  const sorted = filterAndSortAlerts(mockAlerts, 'all', 'severity_desc');
  assert.equal(sorted[0].level, 'KRITIKAL');
  assert.equal(sorted[1].level, 'BANTAYAN');
  assert.equal(sorted[2].level, 'LIGTAS');
});

test('filterAndSortAlerts sorts by severity ascending (Information first)', () => {
  const sorted = filterAndSortAlerts(mockAlerts, 'all', 'severity_asc');
  assert.equal(sorted[0].level, 'LIGTAS');
  assert.equal(sorted[1].level, 'BANTAYAN');
  assert.equal(sorted[2].level, 'KRITIKAL');
});
