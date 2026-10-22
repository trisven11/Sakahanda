import React from 'react';
import { SensorReading } from '../types/index.ts';

interface SensorReadingsChartProps {
  readings: SensorReading[];
  currentMoisture: number;
}

export const SensorReadingsChart: React.FC<SensorReadingsChartProps> = ({
  readings,
  currentMoisture,
}) => {
  // We need at least 10-15 bars to show history smoothly
  const displayReadings = readings.length > 0 ? readings : [
    { id: '1', sensorId: 'ESP32', moisturePct: currentMoisture, raw: 2855, recordedAt: 'Now' }
  ];

  // Stress line is around 43%
  const stressLinePct = 43.2;

  return (
    <div className="bg-white rounded-xl border border-stone-200/80 p-3 sm:p-3.5 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="text-xs font-bold text-stone-900 tracking-tight">
          Sensor readings
        </div>
        <div className="text-[10.5px] text-stone-500">
          every 10 s · latest on the right
        </div>
      </div>

      {/* Chart Canvas / SVG */}
      <div className="relative h-20 sm:h-24 w-full pt-3 pb-1.5">
        {/* Stress line horizontal marker */}
        <div
          className="absolute left-0 right-0 border-b border-dashed border-red-500 z-10 flex items-center justify-end pr-2"
          style={{ bottom: `${(stressLinePct / 100) * 100}%` }}
        >
          <span className="text-[10px] font-semibold text-red-600 bg-white/90 px-1 py-0.2 rounded shadow-2xs">
            stress line, about 43%
          </span>
        </div>

        {/* 50% watch line */}
        <div
          className="absolute left-0 right-0 border-b border-dotted border-amber-300 opacity-60 z-0"
          style={{ bottom: '50%' }}
        />

        {/* Bars Container */}
        <div className="h-full w-full flex items-end justify-between gap-1 sm:gap-1.5 px-1">
          {displayReadings.map((r, idx) => {
            const pct = Math.max(0, Math.min(100, r.moisturePct));
            const isLatest = idx === displayReadings.length - 1;

            let barColor = 'bg-emerald-400';
            if (pct <= 43.2) {
              barColor = 'bg-red-500';
            } else if (pct <= 55) {
              barColor = 'bg-amber-400';
            }

            return (
              <div
                key={r.id || idx}
                className="flex-1 flex flex-col items-center group relative h-full justify-end"
              >
                {/* Tooltip on hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-stone-900 text-white text-[10px] py-0.5 px-1.5 rounded pointer-events-none whitespace-nowrap z-20 shadow-md">
                  {pct.toFixed(1)}% · {r.recordedAt}
                </div>

                {/* Bar */}
                <div
                  className={`w-full rounded-t-xs transition-all duration-300 ${barColor} ${
                    isLatest ? 'ring-2 ring-stone-800 ring-offset-1' : 'opacity-85'
                  }`}
                  style={{ height: `${pct}%` }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Chart Footer with scale */}
      <div className="flex items-center justify-between text-[10px] text-stone-400 border-t border-stone-100 pt-1.5 mt-1">
        <span>0% (Wilting Point / Tuyo)</span>
        <span>43% (Stress Threshold)</span>
        <span>70% (Field Capacity / Sapat)</span>
        <span>100%</span>
      </div>
    </div>
  );
};
