import React from 'react';
import { ForecastDay } from '../types/index.ts';
import { CloudRain, CloudSun } from 'lucide-react';

interface ForecastStripProps {
  forecast: ForecastDay[];
}

export const ForecastStrip: React.FC<ForecastStripProps> = ({ forecast }) => {
  return (
    <div className="bg-white rounded-xl border border-stone-200/80 p-3 sm:p-3.5 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
        <h3 className="text-xs font-bold text-stone-900 tracking-tight">
          10-Araw na Pagtaya ng Panahon · Morong, Rizal
        </h3>
        <span className="text-[10.5px] text-stone-500 font-medium">
          Live Feed · Open-Meteo Agrometeorological Model
        </span>
      </div>

      {/* Forecast Strip Days */}
      <div className="overflow-x-auto pb-1 -mx-2 px-2 scrollbar-thin">
        <div className="grid grid-flow-col auto-cols-[minmax(60px,1fr)] gap-1.5 min-w-[600px]">
          {forecast.map((day, idx) => {
            const hasRain = day.rainMm > 0;

            return (
              <div
                key={day.date || idx}
                className={`p-1.5 rounded-lg border text-center transition-colors ${
                  hasRain
                    ? 'bg-blue-50/60 border-blue-200'
                    : 'bg-stone-50/70 border-stone-200'
                }`}
              >
                {/* Day name (e.g. Lun Okt 5) */}
                <div className="text-[11px] font-bold text-stone-800 leading-tight">
                  {day.dayName.split(' ')[0]}
                </div>
                <div className="text-[10px] text-stone-500 leading-tight mb-1.5">
                  {day.dayName.split(' ').slice(1).join(' ')}
                </div>

                {/* Weather icon */}
                <div className="flex justify-center mb-1">
                  {hasRain ? (
                    <CloudRain className="w-4 h-4 text-blue-600" />
                  ) : (
                    <CloudSun className="w-4 h-4 text-amber-500" />
                  )}
                </div>

                {/* Rain mm */}
                <div
                  className={`text-xs font-bold ${
                    hasRain ? 'text-blue-700' : 'text-stone-700'
                  }`}
                >
                  {day.rainMm.toFixed(1)} mm
                </div>

                {/* ET0 */}
                <div className="text-[10px] text-stone-500 font-mono mt-0.5">
                  ET₀ {day.et0Mm.toFixed(1)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
