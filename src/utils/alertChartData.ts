import type { AlertEvent } from '../types/index.ts';

export interface AlertFrequencyPoint {
  timeLabel: string;
  critical: number;
  warning: number;
  info: number;
  total: number;
}

/**
 * Aggregates alert events into chronological time buckets for Recharts visualization.
 */
export function generateAlertFrequencyData(history: AlertEvent[]): AlertFrequencyPoint[] {
  if (!history || history.length === 0) {
    return [];
  }

  // Reverse history so it runs chronologically (oldest to newest)
  const chronological = [...history].reverse();

  // If there are fewer than 10 alerts, each alert or unique timestamp is its own point
  const mapByTime = new Map<string, { critical: number; warning: number; info: number }>();

  chronological.forEach((event, idx) => {
    // Use minute-level timestamp or formatted time
    const label = event.timestamp.split(':').slice(0, 2).join(':') || `T${idx + 1}`;
    const current = mapByTime.get(label) || { critical: 0, warning: 0, info: 0 };

    if (event.level === 'KRITIKAL') {
      current.critical += 1;
    } else if (event.level === 'BANTAYAN') {
      current.warning += 1;
    } else {
      current.info += 1;
    }

    mapByTime.set(label, current);
  });

  const points: AlertFrequencyPoint[] = [];
  mapByTime.forEach((val, timeLabel) => {
    points.push({
      timeLabel,
      critical: val.critical,
      warning: val.warning,
      info: val.info,
      total: val.critical + val.warning + val.info,
    });
  });

  return points;
}
