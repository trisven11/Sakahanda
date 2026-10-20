import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeCsvField, exportSmsOutboxToCsv } from './csvExport.ts';
import type { SMSMessage } from '../types/index.ts';

test('escapeCsvField correctly handles plain values, commas, quotes, and newlines', () => {
  assert.equal(escapeCsvField('hello'), 'hello');
  assert.equal(escapeCsvField(123), '123');
  assert.equal(escapeCsvField(null), '');
  assert.equal(escapeCsvField(undefined), '');

  // Commas should be quoted
  assert.equal(escapeCsvField('Lagundi, Morong'), '"Lagundi, Morong"');

  // Quotes should be doubled and wrapped
  assert.equal(escapeCsvField('Say "Hello"'), '"Say ""Hello"""');

  // Newlines should be quoted
  assert.equal(escapeCsvField("line 1\nline 2"), '"line 1\nline 2"');
});

test('exportSmsOutboxToCsv produces valid CSV headers and rows', () => {
  const sampleMessages: SMSMessage[] = [
    {
      id: 'sms-001',
      advisoryId: 'adv-001',
      toName: 'Juan dela Cruz',
      toNumber: '+639175550101',
      barangayName: 'San Guillermo',
      level: 'KRITIKAL',
      body: 'SakaHanda Brgy San Guillermo: Kulang na sa tubig ngayon ang palay mo.',
      englishTranslation: 'Your rice crop is short of water today.',
      ilocanoVersion: 'Kurang ti danum ti pagay mo ita.',
      status: 'sent',
      timestamp: '09:00 PM',
      sentAt: '09:01 PM',
      attempts: 1,
    },
    {
      id: 'sms-002',
      advisoryId: 'adv-001',
      toName: 'Maria Santos',
      toNumber: '+639185550102',
      barangayName: 'San Guillermo',
      level: 'KRITIKAL',
      body: 'SakaHanda Brgy San Guillermo: Halos walang ulan, magpatubig na.',
      englishTranslation: 'Almost no rain, irrigate now.',
      ilocanoVersion: '',
      status: 'queued',
      timestamp: '09:00 PM',
      attempts: 1,
    },
  ];

  const csv = exportSmsOutboxToCsv(sampleMessages);
  assert.ok(csv.startsWith('Message ID,Advisory ID,Recipient Name'));
  assert.ok(csv.includes('Juan dela Cruz'));
  assert.ok(csv.includes('+639175550101'));
  assert.ok(csv.includes('KRITIKAL'));
  assert.ok(csv.includes('Maria Santos'));

  const lines = csv.split('\r\n');
  assert.equal(lines.length, 3); // header + 2 data rows
});
