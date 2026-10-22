import React, { useState } from 'react';
import { Barangay, Farmer, RiskLevel, TownConfig } from '../types/index.ts';
import { MapPin, Radio, Layers, ListFilter, Maximize2, Minimize2 } from 'lucide-react';

interface BarangayRiskMapProps {
  barangays: Barangay[];
  farmers: Farmer[];
  selectedBarangayCode: string;
  onSelectBarangay: (code: string) => void;
  currentTown?: TownConfig;
}

export const BarangayRiskMap: React.FC<BarangayRiskMapProps> = ({
  barangays,
  farmers,
  selectedBarangayCode,
  onSelectBarangay,
  currentTown,
}) => {
  const [mapMode, setMapMode] = useState<'schematic' | 'satellite'>('schematic');
  const [mobileTab, setMobileTab] = useState<'map' | 'list'>('map');
  const [isLargeView, setIsLargeView] = useState(false);

  const totalFarmers = farmers.length;
  const townName = currentTown?.name || 'Morong';
  const townFull = currentTown?.fullTitle || 'Morong, Rizal';
  const lat = currentTown?.lat ?? 14.5126;
  const lng = currentTown?.lng ?? 121.2384;

  const getColorClasses = (level: RiskLevel) => {
    switch (level) {
      case 'KRITIKAL':
        return {
          fill: '#ef4444',
          stroke: '#dc2626',
          bg: 'bg-red-500',
          badgeBg: 'bg-red-100 text-red-900 border-red-300',
          ring: 'ring-red-400',
        };
      case 'BANTAYAN':
        return {
          fill: '#f59e0b',
          stroke: '#d97706',
          bg: 'bg-amber-400',
          badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
          ring: 'ring-amber-300',
        };
      case 'LIGTAS':
      default:
        return {
          fill: '#22c55e',
          stroke: '#16a34a',
          bg: 'bg-emerald-400',
          badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
          ring: 'ring-emerald-300',
        };
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wide font-serif">
              Mapa ng Panganib sa {townName}
            </h2>
          </div>
          <p className="text-xs text-stone-500 font-medium">
            {totalFarmers} magsasaka sa {barangays.length} barangay · {townFull}
          </p>
        </div>

        <div className="flex items-center space-x-1.5">
          {/* Desktop Schematic / OSM Toggle */}
          <div className="flex items-center space-x-1 text-[11px] bg-stone-100 p-0.5 rounded-lg border border-stone-200">
            <button
              onClick={() => setMapMode('schematic')}
              className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                mapMode === 'schematic' ? 'bg-white shadow-2xs text-stone-800' : 'text-stone-500'
              }`}
            >
              Schematic
            </button>
            <button
              onClick={() => setMapMode('satellite')}
              className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                mapMode === 'satellite' ? 'bg-white shadow-2xs text-stone-800' : 'text-stone-500'
              }`}
            >
              OSM
            </button>
          </div>

          {/* Map Size Toggle (Desktop) */}
          <button
            onClick={() => setIsLargeView(!isLargeView)}
            title={isLargeView ? 'Ibalik sa standard na laki' : 'Palakihin pa ang mapa sa desktop'}
            className="hidden sm:inline-flex items-center gap-1 text-[11px] bg-stone-100 hover:bg-stone-200/80 text-stone-700 px-2.5 py-1 rounded-lg border border-stone-200 font-medium transition-colors cursor-pointer"
          >
            {isLargeView ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-stone-600" />
                <span className="hidden xl:inline font-semibold">Standard</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-stone-600" />
                <span className="hidden xl:inline font-semibold">Palakihin</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile-Only Tab Switcher to prevent clutter */}
      <div className="flex sm:hidden items-center justify-between mb-2.5 bg-stone-100 p-1 rounded-xl border border-stone-200">
        <button
          onClick={() => setMobileTab('map')}
          className={`flex-1 py-1 text-xs font-semibold rounded-lg transition-all ${
            mobileTab === 'map' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-500'
          }`}
        >
          Tingnan ang Mapa
        </button>
        <button
          onClick={() => setMobileTab('list')}
          className={`flex-1 py-1 text-xs font-semibold rounded-lg transition-all ${
            mobileTab === 'list' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-500'
          }`}
        >
          Listahan ({barangays.length})
        </button>
      </div>

      {/* Map Graphic Container */}
      <div className={`${mobileTab === 'list' ? 'hidden sm:block' : 'block'}`}>
        <div
          className={`relative w-full rounded-xl border border-stone-200 overflow-hidden bg-stone-50 mb-2.5 select-none shadow-inner transition-all duration-300 ${
            isLargeView
              ? 'h-72 sm:h-80 lg:h-[460px] xl:h-[500px]'
              : 'h-52 sm:h-64 lg:h-[330px] xl:h-[360px]'
          }`}
        >
          {mapMode === 'schematic' ? (
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <rect x="0" y="0" width="100" height="100" fill="#f8fafc" />

              {/* Natural boundary labels for Morong River Basin */}
              <text x="14" y="10" fill="#cbd5e1" fontSize="2.4" fontStyle="italic">Hilagang Bulubundukin</text>
              <text x="72" y="10" fill="#cbd5e1" fontSize="2.4" fontStyle="italic">Sierra Madre Foothills</text>
              <text x="6" y="74" fill="#cbd5e1" fontSize="2.4" fontStyle="italic">Kanlurang Kapatagan</text>

              {/* Simplified Morong geographic boundary outline */}
              <path
                d="M 68,3 L 73,7 L 72,16 L 76,26 L 75,44 L 72,58 L 74,62 L 70,72 L 71,79 L 68,88 L 65,92 L 58,85 L 53,88 L 47,88 L 38,91 L 34,83 L 31,70 L 33,63 L 30,64 L 32,58 L 38,55 L 43,51 L 49,43 L 53,27 L 61,26 L 64,13 L 64,8 Z"
                fill="#f8fafc"
                stroke="#cbd5e1"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />

              {/* Internal boundary separation lines */}
              {/* Lagundi / Maybancal boundary */}
              <path d="M 60,26 L 62,38 L 60,54 L 69,57" fill="none" stroke="#e2e8f0" strokeWidth="0.8" strokeDasharray="1,1" />
              {/* San Guillermo / Maybancal-San Jose boundary */}
              <path d="M 49,43 L 48,56 L 44,76 L 35,76" fill="none" stroke="#e2e8f0" strokeWidth="0.8" strokeDasharray="1,1" />
              {/* Bombongan boundary */}
              <path d="M 35,76 L 48,78 L 56,87" fill="none" stroke="#e2e8f0" strokeWidth="0.8" strokeDasharray="1,1" />
              {/* San Pedro / Poblacion coastal */}
              <path d="M 50,73 L 61,72 L 68,78" fill="none" stroke="#e2e8f0" strokeWidth="0.8" strokeDasharray="1,1" />

              {/* Ilog Morong (Morong River) flowing from San Guillermo / Maybancal down between San Jose and Can-Cal-Lan to Laguna de Bay */}
              <path
                d="M 58,18 C 56,32 54,46 51,60 C 49,70 54,78 57,88"
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M 62,48 Q 54,62 51,68"
                fill="none"
                stroke="#93c5fd"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <text
                x="47"
                y="52"
                fill="#3b82f6"
                fontSize="2.4"
                fontFamily="sans-serif"
                fontStyle="italic"
                opacity="0.8"
              >
                Ilog Morong
              </text>

              {/* Laguna de Bay at bottom */}
              <path
                d="M 0,88 Q 30,86 65,92 L 72,96 L 100,96 L 100,100 L 0,100 Z"
                fill="#bae6fd"
              />
              <text
                x="92"
                y="95"
                textAnchor="end"
                fill="#0369a1"
                fontSize="3.2"
                fontFamily="sans-serif"
                fontStyle="italic"
                fontWeight="600"
              >
                Laguna de Bay
              </text>

              {/* Barangay Node Markers */}
              {barangays.map((b) => {
                const colors = getColorClasses(b.riskLevel);
                const isSelected = selectedBarangayCode === b.psgcCode;

                return (
                  <g
                    key={b.psgcCode}
                    onClick={() => onSelectBarangay(b.psgcCode)}
                    className="cursor-pointer group"
                  >
                    {/* Pulsing ring for reference sensor station */}
                    {b.hasSensor && (
                      <circle
                        cx={b.gridX}
                        cy={b.gridY}
                        r="7.5"
                        fill={colors.fill}
                        opacity="0.25"
                        className="animate-ping"
                      />
                    )}

                    {/* Highlight ring if selected */}
                    {isSelected && (
                      <circle
                        cx={b.gridX}
                        cy={b.gridY}
                        r="6.5"
                        fill="none"
                        stroke="#1e293b"
                        strokeWidth="0.8"
                        strokeDasharray="1,1"
                      />
                    )}

                    {/* Main Node Circle */}
                    <circle
                      cx={b.gridX}
                      cy={b.gridY}
                      r="4.2"
                      fill={colors.fill}
                      stroke="#ffffff"
                      strokeWidth="1"
                      className="transition-transform group-hover:scale-125 origin-center"
                    />

                    {/* Node Name Label */}
                    <text
                      x={b.gridX + (b.gridX > 60 ? 5.5 : -5.5)}
                      y={b.gridY + 1.2}
                      textAnchor={b.gridX > 60 ? 'start' : 'end'}
                      fill="#1e293b"
                      fontSize="3.4"
                      fontFamily="sans-serif"
                      fontWeight={b.hasSensor || isSelected ? '700' : '500'}
                    >
                      {b.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <div className="w-full h-full relative">
              <iframe
                title={`${townFull} OpenStreetMap`}
                className="w-full h-full border-0 pointer-events-none"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${(lng - 0.05).toFixed(4)}%2C${(lat - 0.04).toFixed(4)}%2C${(lng + 0.05).toFixed(4)}%2C${(lat + 0.04).toFixed(4)}&layer=mapnik&marker=${lat.toFixed(4)}%2C${lng.toFixed(4)}`}
              />
              <div className="absolute top-2 left-2 bg-white/95 backdrop-blur-xs px-2 py-1 rounded text-[10px] font-semibold text-stone-800 shadow-xs border border-stone-200">
                📍 {townFull} ({lat.toFixed(4)}° N, {lng.toFixed(4)}° E)
              </div>
            </div>
          )}
        </div>
        <p className="text-[10px] text-stone-400 mb-3 italic">
          I-tap ang alinmang barangay node upang tingnan ang kalagayan.
        </p>
      </div>

      {/* Barangay List */}
      <div
        className={`divide-y divide-stone-100 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin ${
          mobileTab === 'map' ? 'hidden sm:block' : 'block'
        }`}
      >
        {barangays.map((b) => {
          const colors = getColorClasses(b.riskLevel);
          const isSelected = selectedBarangayCode === b.psgcCode;
          const count = farmers.filter(
            (f) => f.barangayCode === b.psgcCode || f.barangayName.toLowerCase() === b.name.toLowerCase()
          ).length;

          return (
            <div
              key={b.psgcCode}
              onClick={() => onSelectBarangay(b.psgcCode)}
              className={`py-2 px-2.5 rounded-xl cursor-pointer transition-colors flex items-center justify-between ${
                isSelected ? 'bg-stone-100/90 font-medium' : 'hover:bg-stone-50'
              }`}
            >
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold text-stone-900">
                    Brgy {b.name}
                  </span>
                  {b.hasSensor && (
                    <span className="inline-flex items-center text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-semibold">
                      <Radio className="w-2.5 h-2.5 mr-0.5 animate-pulse text-emerald-600" />
                      sensor
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-stone-500">
                  {count} magsasaka · {b.statusNote}
                </div>
                {isSelected && (b.hectares || b.crops || b.irrigationSource || b.activeSitios) && (
                  <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 text-[10.5px] text-stone-600">
                    {b.hectares && (
                      <div><span className="font-semibold text-stone-800">Sakahan:</span> {b.hectares}</div>
                    )}
                    {b.crops && (
                      <div><span className="font-semibold text-stone-800">Pananim:</span> {b.crops}</div>
                    )}
                    {b.irrigationSource && (
                      <div><span className="font-semibold text-stone-800">Patubig:</span> {b.irrigationSource}</div>
                    )}
                    {b.activeSitios && (
                      <div><span className="font-semibold text-stone-800">Sitio/Purok:</span> {b.activeSitios}</div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase tracking-wider ${colors.badgeBg}`}
                >
                  {b.riskLevel}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
