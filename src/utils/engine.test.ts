import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTAW,
  calculateRAW,
  calculateInitialDepletion,
  simulateWaterBalance,
  evaluateAlertLevel,
  generateSMSAdvisory,
  DEFAULT_PALAY_CONFIG,
  type ForecastItem,
} from './engine.ts';

test('calculateTAW and calculateRAW match FAO-56 standards for Morong rice soils', () => {
  const taw = calculateTAW(DEFAULT_PALAY_CONFIG);
  // (0.38 - 0.20) * 0.60 * 1000 = 108 mm
  assert.equal(Math.round(taw), 108);

  const raw = calculateRAW(DEFAULT_PALAY_CONFIG);
  // 0.40 * 108 = 43.2 mm (~44 mm in UI)
  assert.ok(Math.abs(raw - 43.2) < 0.1);
});

test('calculateInitialDepletion calculates 0 for saturated/wet soil and positive for dry', () => {
  // Wet cup: 70% moisture -> above field capacity 38% -> 0 depletion
  const wetDr = calculateInitialDepletion(70, DEFAULT_PALAY_CONFIG);
  assert.equal(wetDr, 0);

  // Dry cup: 35% moisture -> below field capacity 38% -> (0.38 - 0.35) * 600 = 18 mm
  const dryDr = calculateInitialDepletion(35, DEFAULT_PALAY_CONFIG);
  assert.equal(dryDr, 18);
});

test('simulateWaterBalance calculates days until stress based on ET0 and rainfall', () => {
  const sampleForecast: ForecastItem[] = [
    { date: '2026-10-05', dayName: 'Lun', rainMm: 0.0, et0Mm: 4.6 },
    { date: '2026-10-06', dayName: 'Mar', rainMm: 0.0, et0Mm: 4.8 },
    { date: '2026-10-07', dayName: 'Miy', rainMm: 2.4, et0Mm: 5.0 },
    { date: '2026-10-08', dayName: 'Huw', rainMm: 0.0, et0Mm: 4.9 },
    { date: '2026-10-09', dayName: 'Biy', rainMm: 0.0, et0Mm: 5.1 },
    { date: '2026-10-10', dayName: 'Sab', rainMm: 0.0, et0Mm: 5.2 },
    { date: '2026-10-11', dayName: 'Lin', rainMm: 1.2, et0Mm: 5.0 },
    { date: '2026-10-12', dayName: 'Lun', rainMm: 0.0, et0Mm: 4.7 },
  ];

  // At 70% moisture, starts at 0 depletion, takes ~7-8 days to reach ~44mm RAW
  const wetResult = simulateWaterBalance(70, sampleForecast, DEFAULT_PALAY_CONFIG);
  assert.ok(wetResult.daysUntilStress >= 7);

  // At 35% moisture (bone dry), starting depletion is 18 mm, reaches RAW much faster (around 4-5 days)
  const dryResult = simulateWaterBalance(35, sampleForecast, DEFAULT_PALAY_CONFIG);
  assert.ok(dryResult.daysUntilStress < wetResult.daysUntilStress);
});

test('evaluateAlertLevel immediately escalates to KRITIKAL and applies hysteresis on de-escalation', () => {
  const initialState = { currentLevel: 'LIGTAS' as const, consecutiveStepsAtPending: 0 };

  // Immediate escalation to BANTAYAN at 4 days
  const step1 = evaluateAlertLevel(4, initialState);
  assert.equal(step1.nextLevel, 'BANTAYAN');
  assert.equal(step1.changed, true);

  // Immediate escalation to KRITIKAL at 2 days
  const step2 = evaluateAlertLevel(2, step1.nextState);
  assert.equal(step2.nextLevel, 'KRITIKAL');
  assert.equal(step2.changed, true);

  // De-escalation attempt 1 (days rose to 4): should not immediately switch to BANTAYAN (hysteresis)
  const step3 = evaluateAlertLevel(4, step2.nextState);
  assert.equal(step3.nextLevel, 'KRITIKAL'); // Stays KRITIKAL
  assert.equal(step3.changed, false);
  assert.equal(step3.nextState.consecutiveStepsAtPending, 1);

  // De-escalation attempt 2 (second run with days at 4): now de-escalates to BANTAYAN
  const step4 = evaluateAlertLevel(4, step3.nextState);
  assert.equal(step4.nextLevel, 'BANTAYAN');
  assert.equal(step4.changed, true);
});

test('generateSMSAdvisory messages strictly fit GSM-7 160 character SMS limit', () => {
  const longBrgy = 'San Guillermo';

  const kritikalMsg = generateSMSAdvisory('KRITIKAL', longBrgy, 2, 'Okt 14');
  assert.ok(kritikalMsg.filipino.length <= 160, `Filipino KRITIKAL too long: ${kritikalMsg.filipino.length}`);
  assert.ok(kritikalMsg.filipino.includes('San Guillermo'));

  const boneDryMsg = generateSMSAdvisory('KRITIKAL', longBrgy, 0, 'Okt 14');
  assert.ok(boneDryMsg.filipino.length <= 160, `Filipino Bone Dry too long: ${boneDryMsg.filipino.length}`);
  assert.ok(boneDryMsg.filipino.includes('Kulang na sa tubig'));

  const bantayanMsg = generateSMSAdvisory('BANTAYAN', longBrgy, 4, 'Okt 14');
  assert.ok(bantayanMsg.filipino.length <= 160, `Filipino BANTAYAN too long: ${bantayanMsg.filipino.length}`);
  assert.ok(bantayanMsg.filipino.includes('tubo ng AWD'));

  const ligtasMsg = generateSMSAdvisory('LIGTAS', longBrgy, 7, 'Okt 14');
  assert.ok(ligtasMsg.filipino.length <= 160, `Filipino LIGTAS too long: ${ligtasMsg.filipino.length}`);
});
