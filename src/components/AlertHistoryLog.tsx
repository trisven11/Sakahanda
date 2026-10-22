import React, { useState, useMemo } from 'react';
import { AlertEvent, RiskLevel } from '../types/index.ts';
import {
  AlertTriangle,
  Eye,
  ShieldCheck,
  Clock,
  Download,
  X,
  History,
  Filter,
  ArrowUpDown,
  RefreshCw,
  BarChart2,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { escapeCsvField } from '../utils/csvExport.ts';
import {
  filterAndSortAlerts,
  SeverityFilter,
  AlertSortOption,
} from '../utils/alertFilter.ts';
import { generateAlertFrequencyData } from '../utils/alertChartData.ts';

interface AlertHistoryLogProps {
  isOpen: boolean;
  onClose: () => void;
  history: AlertEvent[];
}

export const AlertHistoryLog: React.FC<AlertHistoryLogProps> = ({
  isOpen,
  onClose,
  history,
}) => {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const [sortOption, setSortOption] = useState<AlertSortOption>('time_desc');
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');

  // Count alerts by severity
  const counts = useMemo(() => {
    let critical = 0;
    let warning = 0;
    let info = 0;
    history.forEach((e) => {
      if (e.level === 'KRITIKAL') critical++;
      else if (e.level === 'BANTAYAN') warning++;
      else info++;
    });
    return { all: history.length, critical, warning, info };
  }, [history]);

  // Aggregate frequency chart data
  const chartData = useMemo(() => {
    return generateAlertFrequencyData(history);
  }, [history]);

  // Filtered and sorted alerts for the timeline
  const displayedAlerts = useMemo(() => {
    return filterAndSortAlerts(history, severityFilter, sortOption);
  }, [history, severityFilter, sortOption]);

  if (!isOpen) return null;

  const downloadHistoryCsv = () => {
    const listToExport = displayedAlerts.length > 0 ? displayedAlerts : history;
    if (listToExport.length === 0) return;

    const headers = [
      'Alert ID',
      'Timestamp',
      'Barangay',
      'Severity Level',
      'Previous Level',
      'Soil Moisture (%)',
      'Raw ADC',
      'Days Until Stress',
      'Root-zone Depletion (mm)',
      'Farmers Affected',
      'SMS Dispatched',
      'Message Preview',
    ];

    const rows = listToExport.map((e) => [
      e.id,
      e.timestamp,
      e.barangayName,
      e.level,
      e.previousLevel,
      e.moisturePct.toFixed(1),
      e.rawAdc,
      e.daysUntilStress,
      e.depletionMm,
      e.farmersAffected,
      e.smsDispatchedCount,
      e.messagePreview,
    ]);

    const csvLines = [
      headers.map(escapeCsvField).join(','),
      ...rows.map((row) => row.map(escapeCsvField).join(',')),
    ];

    const blob = new Blob([csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sakahanda_alert_history_${severityFilter}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-4 sm:p-6 shadow-2xl border border-stone-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-3 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-lg bg-red-100 text-red-800 flex items-center justify-center shadow-2xs">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2">
                Alert History & High-Risk Event Log
              </h2>
              <p className="text-xs text-stone-500">
                Audit trail of critical thresholds, level changes, and SMS dispatch runs
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={downloadHistoryCsv}
              disabled={displayedAlerts.length === 0}
              className={`text-xs font-semibold px-2.5 py-1.5 rounded-md flex items-center gap-1 border transition-colors cursor-pointer ${
                displayedAlerts.length === 0
                  ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
                  : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-300 shadow-2xs'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={onClose}
              aria-label="Close alert history log"
              className="text-stone-400 hover:text-stone-600 p-1 rounded-md cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* RECHARTS VISUALIZATION: Critical vs Warning Frequency Over Time */}
        {chartData.length > 0 && (
          <div className="bg-stone-50 rounded-xl border border-stone-200 p-3 mb-3 shrink-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-stone-800 flex items-center gap-1 uppercase tracking-wider">
                  <BarChart2 className="w-3.5 h-3.5 text-stone-600" />
                  Frequency Over Time
                </span>
                <span className="text-[11px] text-stone-400">
                  (Critical vs Warning)
                </span>
              </div>

              {/* Chart Type Toggle & Legend */}
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 text-[11px] font-semibold">
                  <span className="flex items-center space-x-1 text-red-700">
                    <span className="w-2 h-2 rounded-full bg-red-600"></span>
                    <span>Critical</span>
                  </span>
                  <span className="flex items-center space-x-1 text-amber-700">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <span>Warning</span>
                  </span>
                </div>

                <div className="flex bg-stone-200/80 rounded-md p-0.5 text-[10px] font-bold">
                  <button
                    onClick={() => setChartType('bar')}
                    className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                      chartType === 'bar' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600'
                    }`}
                  >
                    Bar
                  </button>
                  <button
                    onClick={() => setChartType('line')}
                    className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                      chartType === 'line' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600'
                    }`}
                  >
                    Line
                  </button>
                </div>
              </div>
            </div>

            {/* Recharts Container */}
            <div className="h-28 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'bar' ? (
                  <BarChart data={chartData} margin={{ top: 4, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="timeLabel" tick={{ fontSize: 10, fill: '#78716c' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#78716c' }} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const crit = payload.find((p) => p.dataKey === 'critical')?.value || 0;
                          const warn = payload.find((p) => p.dataKey === 'warning')?.value || 0;
                          return (
                            <div className="bg-stone-900 text-white text-[11px] p-2 rounded-lg shadow-lg border border-stone-700 space-y-1">
                              <div className="font-bold text-stone-300">{label}</div>
                              <div className="text-red-400">Critical: {crit} alert(s)</div>
                              <div className="text-amber-400">Warning: {warn} alert(s)</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="critical" name="Critical" fill="#dc2626" radius={[3, 3, 0, 0]} maxBarSize={28} />
                    <Bar dataKey="warning" name="Warning" fill="#d97706" radius={[3, 3, 0, 0]} maxBarSize={28} />
                  </BarChart>
                ) : (
                  <LineChart data={chartData} margin={{ top: 4, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="timeLabel" tick={{ fontSize: 10, fill: '#78716c' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#78716c' }} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const crit = payload.find((p) => p.dataKey === 'critical')?.value || 0;
                          const warn = payload.find((p) => p.dataKey === 'warning')?.value || 0;
                          return (
                            <div className="bg-stone-900 text-white text-[11px] p-2 rounded-lg shadow-lg border border-stone-700 space-y-1">
                              <div className="font-bold text-stone-300">{label}</div>
                              <div className="text-red-400">Critical: {crit} alert(s)</div>
                              <div className="text-amber-400">Warning: {warn} alert(s)</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="critical"
                      name="Critical"
                      stroke="#dc2626"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#dc2626' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="warning"
                      name="Warning"
                      stroke="#d97706"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#d97706' }}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Filter and Sorting Toolbar */}
        <div className="bg-stone-50 p-2.5 sm:p-3 rounded-xl border border-stone-200 mb-3 shrink-0 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            {/* Filter Dropdown */}
            <div className="flex items-center space-x-2 flex-1">
              <Filter className="w-3.5 h-3.5 text-stone-500 shrink-0" />
              <label htmlFor="severity-filter" className="text-xs font-semibold text-stone-700 whitespace-nowrap">
                Filter by Severity:
              </label>
              <select
                id="severity-filter"
                aria-label="Filter alerts by severity"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as SeverityFilter)}
                className="bg-white border border-stone-300 rounded-lg px-2.5 py-1 text-xs text-stone-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-700 flex-1 sm:max-w-[200px]"
              >
                <option value="all">All Severities ({counts.all})</option>
                <option value="critical">Critical · KRITIKAL ({counts.critical})</option>
                <option value="warning">Warning · BANTAYAN ({counts.warning})</option>
                <option value="information">Information · LIGTAS ({counts.info})</option>
              </select>
            </div>

            {/* Sorting Dropdown */}
            <div className="flex items-center space-x-2">
              <ArrowUpDown className="w-3.5 h-3.5 text-stone-500 shrink-0" />
              <label htmlFor="sort-option" className="text-xs font-semibold text-stone-700 whitespace-nowrap">
                Sort:
              </label>
              <select
                id="sort-option"
                aria-label="Sort alerts"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as AlertSortOption)}
                className="bg-white border border-stone-300 rounded-lg px-2.5 py-1 text-xs text-stone-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-700"
              >
                <option value="severity_desc">Severity: High to Low (Critical first)</option>
                <option value="severity_asc">Severity: Low to High (Info first)</option>
                <option value="time_desc">Time: Newest First</option>
                <option value="time_asc">Time: Oldest First</option>
              </select>
            </div>
          </div>

          {/* Quick Filter Badges / Pills */}
          <div className="flex items-center space-x-1.5 pt-1 border-t border-stone-200/60 overflow-x-auto text-[11px]">
            <span className="text-stone-500 font-medium whitespace-nowrap">Quick Filter:</span>
            <button
              onClick={() => setSeverityFilter('all')}
              className={`px-2 py-0.5 rounded-full font-medium transition-colors cursor-pointer ${
                severityFilter === 'all'
                  ? 'bg-stone-900 text-white shadow-2xs'
                  : 'bg-white text-stone-600 hover:bg-stone-200 border border-stone-200'
              }`}
            >
              All ({counts.all})
            </button>
            <button
              onClick={() => setSeverityFilter('critical')}
              className={`px-2 py-0.5 rounded-full font-medium transition-colors flex items-center gap-1 cursor-pointer ${
                severityFilter === 'critical'
                  ? 'bg-red-700 text-white shadow-2xs'
                  : 'bg-white text-red-800 hover:bg-red-50 border border-red-200'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block"></span>
              <span>Critical ({counts.critical})</span>
            </button>
            <button
              onClick={() => setSeverityFilter('warning')}
              className={`px-2 py-0.5 rounded-full font-medium transition-colors flex items-center gap-1 cursor-pointer ${
                severityFilter === 'warning'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'bg-white text-amber-800 hover:bg-amber-50 border border-amber-200'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block"></span>
              <span>Warning ({counts.warning})</span>
            </button>
            <button
              onClick={() => setSeverityFilter('information')}
              className={`px-2 py-0.5 rounded-full font-medium transition-colors flex items-center gap-1 cursor-pointer ${
                severityFilter === 'information'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'bg-white text-emerald-800 hover:bg-emerald-50 border border-emerald-200'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
              <span>Information ({counts.info})</span>
            </button>
          </div>
        </div>

        {/* Timeline Log Content */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-thin">
          {history.length === 0 ? (
            <div className="py-12 text-center text-stone-400 text-xs bg-stone-50 rounded-xl border border-dashed border-stone-200">
              <History className="w-8 h-8 text-stone-300 mx-auto mb-2" />
              <p className="font-semibold text-stone-700">Walang naitalang alert event sa kasalukuyan.</p>
              <p className="text-stone-500 mt-1 max-w-sm mx-auto">
                Awtomatikong magtatala rito kapag nakapagtala ang IoT sensor o agrometeorological engine ng pagbabago sa alert level ng lupa.
              </p>
            </div>
          ) : displayedAlerts.length === 0 ? (
            <div className="py-10 text-center text-stone-500 text-xs bg-stone-50 rounded-xl border border-stone-200 space-y-2">
              <Filter className="w-7 h-7 text-stone-400 mx-auto" />
              <p className="font-semibold text-stone-800">
                No alerts found matching the "{severityFilter}" severity filter.
              </p>
              <button
                onClick={() => setSeverityFilter('all')}
                className="inline-flex items-center gap-1 px-3 py-1 bg-stone-900 text-white rounded-lg text-xs font-semibold hover:bg-stone-800 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Show All Severities</span>
              </button>
            </div>
          ) : (
            displayedAlerts.map((event) => {
              const isKritikal = event.level === 'KRITIKAL';
              const isBantayan = event.level === 'BANTAYAN';

              return (
                <div
                  key={event.id}
                  className={`p-3.5 rounded-xl border text-xs transition-all ${
                    isKritikal
                      ? 'border-red-300 bg-red-50/40'
                      : isBantayan
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-emerald-300 bg-emerald-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] uppercase tracking-wider flex items-center gap-1 ${
                          isKritikal
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : isBantayan
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}
                      >
                        {isKritikal && <AlertTriangle className="w-3 h-3 text-red-600" />}
                        {isBantayan && <Eye className="w-3 h-3 text-amber-600" />}
                        {!isKritikal && !isBantayan && <ShieldCheck className="w-3 h-3 text-emerald-600" />}
                        <span>{isKritikal ? 'Critical' : isBantayan ? 'Warning' : 'Information'} · {event.level}</span>
                      </span>
                      <span className="font-semibold text-stone-800">
                        Brgy {event.barangayName}
                      </span>
                      <span className="text-[11px] text-stone-400">
                        ({event.previousLevel} → {event.level})
                      </span>
                    </div>

                    <div className="flex items-center space-x-1 text-[11px] text-stone-500 font-medium">
                      <Clock className="w-3 h-3 text-stone-400" />
                      <span>{event.timestamp}</span>
                    </div>
                  </div>

                  {/* Summary metrics row */}
                  <div className="grid grid-cols-4 gap-2 bg-white/80 rounded-lg p-2 border border-stone-200/60 mb-2 text-center text-[11px]">
                    <div>
                      <span className="text-stone-400 block text-[10px]">Moisture</span>
                      <span className="font-bold text-stone-900 font-mono">
                        {event.moisturePct.toFixed(0)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[10px]">Days to Stress</span>
                      <span
                        className={`font-black font-mono ${
                          isKritikal ? 'text-red-600' : 'text-amber-600'
                        }`}
                      >
                        {event.daysUntilStress}d
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[10px]">Farmers at Risk</span>
                      <span className="font-bold text-stone-900 font-mono">
                        {event.farmersAffected}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[10px]">SMS Sent</span>
                      <span className="font-bold text-emerald-700 font-mono">
                        {event.smsDispatchedCount}
                      </span>
                    </div>
                  </div>

                  {/* Message body */}
                  <p className="text-stone-700 text-xs italic bg-white/60 p-2 rounded border border-stone-200/50">
                    "{event.messagePreview}"
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-stone-100 pt-3 mt-3 flex justify-between items-center text-xs text-stone-500 shrink-0">
          <span>
            Showing {displayedAlerts.length} of {history.length} event(s)
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-900 text-white rounded-lg font-semibold hover:bg-stone-800 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
