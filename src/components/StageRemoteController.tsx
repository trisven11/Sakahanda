import React from 'react';
import { Sliders, RefreshCw, Radio, Check, Smartphone, ExternalLink } from 'lucide-react';
import { StationState } from '../types/index.ts';

interface StageRemoteControllerProps {
  station: StationState;
  onSetMoisture: (pct: number) => void;
  onPreset: (preset: 'wet' | 'dry' | 'bone_dry') => void;
  onReset: () => void;
  onSwitchToOverview: () => void;
}

export const StageRemoteController: React.FC<StageRemoteControllerProps> = ({
  station,
  onSetMoisture,
  onPreset,
  onReset,
  onSwitchToOverview,
}) => {
  return (
    <div className="max-w-md mx-auto p-4 sm:p-6 space-y-4">
      {/* Remote Header */}
      <div className="bg-stone-900 text-white rounded-2xl p-4 shadow-lg flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-bold">Stage Remote Control</h1>
            <p className="text-[11px] text-stone-400">ESP32 & Soil Moisture Remote</p>
          </div>
        </div>
        <button
          onClick={onSwitchToOverview}
          className="text-xs text-stone-300 hover:text-white underline"
        >
          MAO Console
        </button>
      </div>

      {/* Current Realtime Status Pill */}
      <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-xs text-center space-y-2">
        <span className="text-xs text-stone-500 uppercase tracking-wider font-semibold">
          Synchronized Station State
        </span>
        <div className="flex items-center justify-center gap-4">
          <div>
            <div className="text-3xl font-black text-stone-900">
              {station.moisturePct.toFixed(0)}%
            </div>
            <div className="text-[11px] text-stone-500">Soil moisture</div>
          </div>
          <div className="h-8 w-px bg-stone-200" />
          <div>
            <div
              className={`text-3xl font-black ${
                station.currentLevel === 'KRITIKAL'
                  ? 'text-red-600'
                  : station.currentLevel === 'BANTAYAN'
                  ? 'text-amber-600'
                  : 'text-emerald-700'
              }`}
            >
              {station.daysUntilStress}d
            </div>
            <div className="text-[11px] text-stone-500">Days to stress</div>
          </div>
          <div className="h-8 w-px bg-stone-200" />
          <div>
            <span
              className={`text-xs font-bold px-2 py-1 rounded uppercase ${
                station.currentLevel === 'KRITIKAL'
                  ? 'bg-red-100 text-red-800'
                  : station.currentLevel === 'BANTAYAN'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {station.currentLevel}
            </span>
            <div className="text-[11px] text-stone-500 mt-1">Alert level</div>
          </div>
        </div>
      </div>

      {/* Stage Preset Buttons (Large touch targets for mobile) */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-stone-700 uppercase tracking-wide">
          Mabilisang Pagsusuri ng Antas
        </div>

        <button
          onClick={() => onPreset('wet')}
          className="w-full py-4 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-sm flex items-center justify-between cursor-pointer active:scale-98 transition-transform"
        >
          <div className="text-left">
            <div>Sapat na Tubig (70%)</div>
            <div className="text-xs text-emerald-100 font-normal">Saturated paddy · LIGTAS</div>
          </div>
          {Math.abs(station.moisturePct - 70) < 3 && <Check className="w-5 h-5 text-white" />}
        </button>

        <button
          onClick={() => onPreset('dry')}
          className="w-full py-4 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-base shadow-sm flex items-center justify-between cursor-pointer active:scale-98 transition-transform"
        >
          <div className="text-left">
            <div>Bumababang Antas (50%)</div>
            <div className="text-xs text-amber-100 font-normal">Drying soil · BANTAYAN</div>
          </div>
          {Math.abs(station.moisturePct - 50) < 3 && <Check className="w-5 h-5 text-white" />}
        </button>

        <button
          onClick={() => onPreset('bone_dry')}
          className="w-full py-4 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-base shadow-sm flex items-center justify-between cursor-pointer active:scale-98 transition-transform"
        >
          <div className="text-left">
            <div>Kritikal na Patuyuan (35%)</div>
            <div className="text-xs text-red-100 font-normal">Severe water stress · KRITIKAL</div>
          </div>
          {Math.abs(station.moisturePct - 35) < 3 && <Check className="w-5 h-5 text-white" />}
        </button>
      </div>

      {/* Slider */}
      <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-xs space-y-2">
        <div className="flex justify-between items-center text-xs font-semibold text-stone-700">
          <span>Slider Control</span>
          <span className="font-mono text-sm text-stone-900">{station.moisturePct.toFixed(0)}%</span>
        </div>
        <input
          type="range"
          min="10"
          max="95"
          step="1"
          value={station.moisturePct}
          onChange={(e) => onSetMoisture(Number(e.target.value))}
          className="w-full h-3 accent-emerald-700 cursor-pointer"
        />
      </div>

      {/* Reset */}
      <button
        onClick={onReset}
        className="w-full py-3 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-xl font-semibold text-xs flex items-center justify-center gap-2"
      >
        <RefreshCw className="w-4 h-4" />
        I-reset sa LIGTAS (70%)
      </button>
    </div>
  );
};
