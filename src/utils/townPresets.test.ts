import test from 'node:test';
import assert from 'node:assert/strict';
import { TOWN_PRESETS, MORONG_TOWN } from '../data/townPresets.ts';

test('TOWN_PRESETS is focused strictly on Morong, Rizal with 8 official barangays', () => {
  assert.equal(TOWN_PRESETS.length, 1, 'Only Morong, Rizal should be in TOWN_PRESETS');
  
  const morong = MORONG_TOWN;
  assert.ok(morong, 'Morong, Rizal should exist as default preset');
  assert.equal(morong.name, 'Morong');
  assert.equal(morong.province, 'Rizal');
  assert.equal(morong.sensorBarangayName, 'San Guillermo');
  assert.equal(morong.barangays.length, 8);
  assert.ok(morong.farmers.length > 0);

  // Validate the 8 official barangays and deep research fields
  const brgyNames = morong.barangays.map((b) => b.name);
  assert.ok(brgyNames.includes('San Guillermo'));
  assert.ok(brgyNames.includes('Lagundi'));
  assert.ok(brgyNames.includes('Maybancal'));
  assert.ok(brgyNames.includes('Bombongan'));
  assert.ok(brgyNames.includes('San Pedro'));
  assert.ok(brgyNames.includes('San Jose'));
  assert.ok(brgyNames.includes('San Juan'));
  assert.ok(brgyNames.includes('Can-Cal-Lan'));

  const lagundi = morong.barangays.find((b) => b.name === 'Lagundi');
  assert.equal(lagundi?.hectares, '120 - 150 has.');
  assert.ok(lagundi?.activeSitios?.includes('Pulong Kumanoy'));
  assert.ok(lagundi?.irrigationSource?.includes('Barihan-Lagundi Solar Pump'));
});
