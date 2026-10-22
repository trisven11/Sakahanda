import React, { useState } from 'react';
import { StationState, RiskLevel } from '../types/index.ts';
import { Radio, ShieldCheck, AlertTriangle, Eye, Droplets, Info, HelpCircle } from 'lucide-react';

interface ReferenceStationCardProps {
  station: StationState;
  farmerCount: number;
  sensorBarangayName?: string;
  sensorId?: string;
}

export const ReferenceStationCard: React.FC<ReferenceStationCardProps> = ({
  station,
  farmerCount,
  sensorBarangayName = 'San Guillermo',
  sensorId = 'ESP32-MORONG-01',
}) => {
  const [showAwdExplainer, setShowAwdExplainer] = useState(false);

  const getStatusDetails = (level: RiskLevel) => {
    switch (level) {
      case 'KRITIKAL':
        return {
          title: 'KRITIKAL · Magpatubig Na',
          subtext: 'Nasa kritikal na antas na ang tubig sa ugat. Magpatubig na agad kung may bomba bago mamatay ang palay.',
          badgeColor: 'bg-red-100 text-red-900 border-red-300',
          numberColor: 'text-red-600',
          awdLabel: 'Lagpas na sa 15cm na lalim ng ugat',
          pulseColor: 'bg-red-500',
        };
      case 'BANTAYAN':
        return {
          title: 'BANTAYAN · Bantayan ang Tubo',
          subtext: 'Bumababa ang tubig ngunit ligtas pa. Huwag munang magbomba. Silipin ang tubig sa loob ng Tubo ng AWD.',
          badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
          numberColor: 'text-amber-600',
          awdLabel: 'Pababa na sa 10–14cm (Safe AWD Window)',
          pulseColor: 'bg-amber-500',
        };
      case 'LIGTAS':
      default:
        return {
          title: 'LIGTAS · Sapat ang Tubig',
          subtext: 'May sapat na kahalumigmigan sa lupa para sa malusog na paglaki. Walang kailangang gawin ngayon.',
          badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
          numberColor: 'text-emerald-700',
          awdLabel: 'Nasa ibabaw o 0–5cm mula sa lupa',
          pulseColor: 'bg-emerald-500',
        };
    }
  };

  const status = getStatusDetails(station.currentLevel);

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 p-3.5 sm:p-4 shadow-xs transition-all">
      {/* Top Station Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 mb-2.5 border-b border-stone-100 gap-1.5">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-sm sm:text-base font-bold text-stone-900 tracking-tight font-serif">
              Brgy {sensorBarangayName} · Reference Station
            </h2>
          </div>
          <p className="text-[11px] text-stone-500 font-medium">
            Palay (Mid-Season) · {farmerCount} rehistradong magsasaka sa estasyong ito
          </p>
        </div>

        <div className="flex items-center self-start sm:self-auto space-x-2">
          {station.sensorOnline ? (
            <div className="inline-flex items-center space-x-1.5 bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border border-emerald-200/80">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>Wokwi / ESP32 Online</span>
            </div>
          ) : (
            <div className="inline-flex items-center space-x-1.5 bg-stone-100 text-stone-600 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border border-stone-300">
              <span className="w-2 h-2 rounded-full bg-stone-400 mr-0.5" />
              <span>Offline (Waiting for Wokwi)</span>
            </div>
          )}

          <button
            onClick={() => setShowAwdExplainer(!showAwdExplainer)}
            className="text-stone-400 hover:text-stone-700 p-1 rounded-md transition-colors"
            title="Ano ang Tubo ng AWD?"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* AWD Explainer Drawer (if toggled) */}
      {showAwdExplainer && (
        <div className="mb-3 p-3 bg-emerald-50/80 rounded-xl border border-emerald-200 text-xs text-emerald-900 space-y-1 animate-in fade-in duration-200">
          <div className="font-bold flex items-center gap-1.5">
            <Info className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Ang Agham ng Tubo ng AWD (Alternate Wetting & Drying - IRRI / PhilRice):</span>
          </div>
          <p className="leading-relaxed text-emerald-800 text-[11px]">
            Ang mga magsasaka ay nagbabaon ng ₱100 butas-butas na tubong PVC sa kanilang pilapil. Hangga't ang tubig ay hindi lumalagpas sa <strong>15 sentimetro sa ilalim ng lupa</strong>, ang palay ay hindi nalulugi sa ani at nakakatipid ng hanggang <strong>30% sa diesel sa patubig</strong>. Ang reference sensor na ito ay nagbibigay ng maagang babala bago abutin ang 15cm limit!
          </p>
        </div>
      )}

      {/* Main Core Display */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Left: Giant Days Until Stress */}
        <div className="md:col-span-7 space-y-1.5">
          {/* Status Label */}
          <div className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-lg border text-xs font-bold uppercase tracking-wider shadow-2xs">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md ${status.badgeColor}`}>
              {station.currentLevel === 'KRITIKAL' ? (
                <AlertTriangle className="w-3.5 h-3.5 mr-1" />
              ) : station.currentLevel === 'BANTAYAN' ? (
                <Eye className="w-3.5 h-3.5 mr-1" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 mr-1" />
              )}
              {status.title}
            </span>
          </div>

          {/* Big Number & Days Label */}
          <div className="flex items-baseline space-x-2.5 pt-0.5">
            <span className={`text-4xl sm:text-5xl font-black tracking-tight font-mono ${status.numberColor}`}>
              {station.daysUntilStress}
            </span>
            <div>
              <div className="text-sm sm:text-base font-bold text-stone-900 leading-tight">
                araw bago mag-water stress
              </div>
              <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed max-w-sm">
                {status.subtext}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Sensor Moisture & Depletion Metrics */}
        <div className="md:col-span-5 bg-stone-50 rounded-xl p-2.5 sm:p-3 border border-stone-200/80 space-y-2">
          {/* Soil Moisture */}
          <div>
            <div className="flex justify-between items-center text-xs text-stone-500 mb-1">
              <span className="font-semibold flex items-center gap-1 text-stone-700">
                <Droplets className="w-3.5 h-3.5 text-blue-500" />
                Kahalumigmigan ng Lupa
              </span>
              <span className="font-mono text-[11px] text-stone-400">
                ADC {station.rawAdc}
              </span>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-mono">
                {station.moisturePct.toFixed(0)}%
              </span>
              <span className="text-xs font-semibold text-stone-600">
                {station.moisturePct >= 65
                  ? 'Basang-basa (70%)'
                  : station.moisturePct <= 35
                  ? 'Kritikal na Tuyot (28%)'
                  : 'Katamtaman (48%)'}
              </span>
            </div>

            {/* Visual Moisture Bar */}
            <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden mt-1.5">
              <div
                className={`h-full transition-all duration-300 ${
                  station.moisturePct <= 35
                    ? 'bg-red-500'
                    : station.moisturePct <= 55
                    ? 'bg-amber-400'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, Math.max(10, station.moisturePct))}%` }}
              />
            </div>
          </div>

          {/* Root-Zone Depletion (FAO-56) */}
          <div className="pt-2.5 border-t border-stone-200/70">
            <div className="flex justify-between text-xs text-stone-600 font-medium mb-0.5">
              <span>Bawas sa Tubig (Depletion):</span>
              <span className="font-mono font-bold text-stone-900">
                {station.currentDepletionMm} / {station.rawMm} mm
              </span>
            </div>
            <p className="text-[10px] text-stone-500 leading-tight">
              FAO-56 model para sa palay (Kc = 1.20). Ang tubig na mawawala bago kailanganing magbomba.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
