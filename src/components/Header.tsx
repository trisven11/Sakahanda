import React, { useState, useEffect } from 'react';
import { Sprout, Volume2, VolumeX, Smartphone, History, Radio, MapPin, Clock } from 'lucide-react';
import { TownConfig } from '../types/index.ts';

interface HeaderProps {
  activeTab: 'overview' | 'register' | 'phone';
  setActiveTab: (tab: 'overview' | 'register' | 'phone') => void;
  connected: boolean;
  clientCount: number;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  onOpenMultiplayerModal: () => void;
  onOpenAlertHistory: () => void;
  alertHistoryCount: number;
  onOpenLiveSmsModal: () => void;
  currentTown?: TownConfig;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  connected,
  clientCount,
  soundEnabled,
  setSoundEnabled,
  onOpenMultiplayerModal,
  onOpenAlertHistory,
  alertHistoryCount,
  onOpenLiveSmsModal,
  currentTown,
}) => {
  const [phTime, setPhTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setPhTime(
        now.toLocaleTimeString('en-US', {
          timeZone: 'Asia/Manila',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);
  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-stone-200/80 sticky top-0 z-30 shadow-2xs w-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-1.5 sm:gap-2">
          {/* Logo & Municipal Identity */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5 select-none min-w-0">
            <div 
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-800 to-emerald-950 flex items-center justify-center text-white shadow-xs cursor-pointer shrink-0"
              onClick={() => setActiveTab('overview')}
            >
              <Sprout className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <span 
                  className="text-base sm:text-xl font-bold tracking-tight text-stone-900 font-serif cursor-pointer"
                  onClick={() => setActiveTab('overview')}
                >
                  SakaHanda
                </span>
                {/* Fixed Municipality Badge on Desktop (Morong, Rizal only) */}
                <span
                  title="Bayan ng Morong, Rizal"
                  className="hidden sm:inline-flex items-center space-x-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100/90 text-emerald-900 border border-emerald-300 shadow-2xs"
                >
                  <MapPin className="w-3 h-3 text-emerald-700" />
                  <span className="font-bold">{currentTown?.fullTitle || 'Morong, Rizal'}</span>
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-stone-500 font-medium truncate max-w-[130px] sm:max-w-none flex items-center gap-1">
                <span className="font-semibold text-emerald-800">MAO {currentTown?.name || 'Morong'}</span>
                <span>·</span>
                <span className="hidden sm:inline">Bantay-Tubig</span>
                {phTime && (
                  <span className="inline-flex items-center text-[10px] text-stone-600 bg-stone-100 px-1 py-0.2 rounded font-mono border border-stone-200">
                    <Clock className="w-2.5 h-2.5 mr-0.5 text-stone-500" />
                    {phTime} PST
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Center: Desktop Navigation Tabs (Hidden on mobile - mobile uses bottom nav) */}
          <nav className="hidden md:flex items-center space-x-1 bg-stone-100/80 p-1 rounded-xl border border-stone-200/70">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'overview'
                  ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              Command Center
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'register'
                  ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              Magpatala ng Magsasaka
            </button>
            <button
              onClick={() => setActiveTab('phone')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 ${
                activeTab === 'phone'
                  ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
              <span>Telepono ng Magsasaka</span>
            </button>
          </nav>

          {/* Right Action Icons (Responsive & Compact) */}
          <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">
            {/* Real Phone SMS trigger */}
            <button
              onClick={onOpenLiveSmsModal}
              title="Real-Phone SMS Setup"
              className="flex items-center space-x-1 text-xs font-semibold px-2 sm:px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white transition-colors cursor-pointer shadow-2xs"
            >
              <Smartphone className="w-3.5 h-3.5 text-white" />
              <span className="hidden sm:inline">Real Phone (SMS)</span>
              <span className="sm:hidden text-[11px]">SMS</span>
            </button>

            {/* Alert History Button */}
            <button
              onClick={onOpenAlertHistory}
              title="View Alert History Log"
              className="flex items-center space-x-1 text-xs font-semibold px-2 sm:px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 transition-colors cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-red-600" />
              <span className="hidden sm:inline">Alert Log</span>
              <span className="sm:hidden text-[11px]">Log</span>
              {alertHistoryCount > 0 && (
                <span className="bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {alertHistoryCount}
                </span>
              )}
            </button>

            {/* Multiplayer / Live Sync Badge */}
            <button
              onClick={onOpenMultiplayerModal}
              title="Live QR Sync"
              className="flex items-center space-x-1 text-xs font-medium px-1.5 sm:px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="hidden sm:inline">Sync</span>
              <span className="font-mono bg-emerald-200/70 px-1 rounded text-[10px]">{clientCount}</span>
            </button>

            {/* Sound Toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1 sm:p-1.5 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors"
              aria-label="Toggle sound"
              title={soundEnabled ? 'Alert chimes enabled' : 'Alert chimes muted'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-700" /> : <VolumeX className="w-4 h-4 text-stone-400" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
