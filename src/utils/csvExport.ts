import type { SMSMessage } from '../types/index.ts';

/**
 * Escapes a single CSV field value per RFC 4180
 */
export function escapeCsvField(val: string | number | undefined | null): string {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates an RFC 4180 compliant CSV string from an array of SMS messages
 */
export function exportSmsOutboxToCsv(messages: SMSMessage[]): string {
  const headers = [
    'Message ID',
    'Advisory ID',
    'Recipient Name',
    'Phone Number',
    'Barangay',
    'Alert Level',
    'Message Body (GSM-7)',
    'English Translation',
    'Status',
    'Timestamp',
    'Sent At',
    'Character Count',
    'SMS Segments',
  ];

  const rows = messages.map((m) => [
    m.id,
    m.advisoryId,
    m.toName,
    m.toNumber,
    m.barangayName,
    m.level,
    m.body,
    m.englishTranslation,
    m.status,
    m.timestamp,
    m.sentAt || '',
    m.body.length,
    Math.ceil(m.body.length / 160) || 1,
  ]);

  const csvLines = [
    headers.map(escapeCsvField).join(','),
    ...rows.map((row) => row.map(escapeCsvField).join(',')),
  ];

  return csvLines.join('\r\n');
}

/**
 * Triggers a browser download of the CSV file
 */
export function downloadSmsCsv(
  messages: SMSMessage[],
  filename: string = `sakahanda_sms_log_${new Date().toISOString().slice(0, 10)}.csv`
): void {
  const csvContent = exportSmsOutboxToCsv(messages);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 100);
}
