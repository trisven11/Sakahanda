import type { AlertEvent, RiskLevel } from '../types/index.ts';

export type SeverityFilter = 'all' | 'critical' | 'warning' | 'information';
export type AlertSortOption = 'severity_desc' | 'severity_asc' | 'time_desc' | 'time_asc';

export function getSeverityRank(level: RiskLevel): number {
  switch (level) {
    case 'KRITIKAL':
      return 3;
    case 'BANTAYAN':
      return 2;
    case 'LIGTAS':
    default:
      return 1;
  }
}

export function filterAndSortAlerts(
  alerts: AlertEvent[],
  filter: SeverityFilter,
  sort: AlertSortOption
): AlertEvent[] {
  // Filter by severity
  const filtered = alerts.filter((alert) => {
    if (filter === 'all') return true;
    if (filter === 'critical') return alert.level === 'KRITIKAL';
    if (filter === 'warning') return alert.level === 'BANTAYAN';
    if (filter === 'information') return alert.level === 'LIGTAS';
    return true;
  });

  // Sort
  return [...filtered].sort((a, b) => {
    if (sort === 'severity_desc') {
      const diff = getSeverityRank(b.level) - getSeverityRank(a.level);
      if (diff !== 0) return diff;
      return b.id.localeCompare(a.id);
    }
    if (sort === 'severity_asc') {
      const diff = getSeverityRank(a.level) - getSeverityRank(b.level);
      if (diff !== 0) return diff;
      return b.id.localeCompare(a.id);
    }
    if (sort === 'time_asc') {
      return a.id.localeCompare(b.id);
    }
    // time_desc
    return b.id.localeCompare(a.id);
  });
}
