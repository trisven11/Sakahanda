import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAlertFrequencyData } from './alertChartData.ts';
import type { AlertEvent } from '../types/index.ts';

test('generateAlertFrequencyData aggregates empty history safely', () => {
  const result = generateAlertFrequencyData([]);
  assert.deepEqual(result, []);
});

test('generateAlertFrequencyData aggregates Critical and Warning alerts by timestamp', () => {
  const mockEvents: AlertEvent[] = [
    {
      id: 'a1',
      timestamp: '09:01:10 AM',
      level: 'KRITIKAL',
      previousLevel: 'LIGTAS',
      barangayName: 'San Guillermo',
      moisturePct: 28,
      rawAdc: 1150,
      daysUntilStress: 0,
      depletionMm: 60,
      farmersAffected: 7,
      smsDispatchedCount: 7,
      messagePreview: 'Critical alert 1',
    },
    {
      id: 'a2',
      timestamp: '09:01:45 AM',
      level: 'BANTAYAN',
      previousLevel: 'KRITIKAL',
      barangayName: 'San Guillermo',
      moisturePct: 50,
      rawAdc: 2050,
      daysUntilStress: 4,
      depletionMm: 18,
      farmersAffected: 7,
      smsDispatchedCount: 7,
      messagePreview: 'Warning alert 1',
    },
    {
      id: 'a3',
      timestamp: '09:05:00 AM',
      level: 'KRITIKAL',
      previousLevel: 'BANTAYAN',
      barangayName: 'San Guillermo',
      moisturePct: 25,
      rawAdc: 1100,
      daysUntilStress: 0,
      depletionMm: 65,
      farmersAffected: 7,
      smsDispatchedCount: 7,
      messagePreview: 'Critical alert 2',
    },
  ];

  const points = generateAlertFrequencyData(mockEvents);
  assert.equal(points.length, 2); // 09:01 bucket and 09:05 bucket
  const bucket0901 = points.find((p) => p.timeLabel === '09:01');
  assert.ok(bucket0901);
  assert.equal(bucket0901.critical, 1);
  assert.equal(bucket0901.warning, 1);
  assert.equal(bucket0901.total, 2);

  const bucket0905 = points.find((p) => p.timeLabel === '09:05');
  assert.ok(bucket0905);
  assert.equal(bucket0905.critical, 1);
  assert.equal(bucket0905.warning, 0);
});
