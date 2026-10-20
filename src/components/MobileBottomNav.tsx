import React from 'react';
import { Home, MapPin, Smartphone, UserPlus, Trophy } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: 'overview' | 'register' | 'phone' | 'pitch';
  setActiveTab: (tab: 'overview' | 'register' | 'phone' | 'pitch') => void;
  unreadCount?: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  unreadCount = 0,
}) => {
  return (
    <nav 
      aria-label="Mobile Navigation Bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-stone-900/95 backdrop-blur-lg border-t border-stone-800 text-stone-400 px-2 py-1.5 flex items-center justify-around shadow-2xl safe-area-pb"
    >
      {/* 1. Overview */}
      <button
        onClick={() => setActiveTab('overview')}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
          activeTab === 'overview'
            ? 'text-emerald-400 font-semibold'
            : 'text-stone-400 hover:text-stone-200'
        }`}
      >
        <Home className={`w-5 h-5 ${activeTab === 'overview' ? 'text-emerald-400 scale-110' : 'text-stone-400'}`} />
        <span className="text-[10px] mt-0.5 tracking-tight">Overview</span>
      </button>

      {/* 2. Register Farmer */}
      <button
        onClick={() => setActiveTab('register')}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
          activeTab === 'register'
            ? 'text-emerald-400 font-semibold'
            : 'text-stone-400 hover:text-stone-200'
        }`}
      >
        <UserPlus className={`w-5 h-5 ${activeTab === 'register' ? 'text-emerald-400 scale-110' : 'text-stone-400'}`} />
        <span className="text-[10px] mt-0.5 tracking-tight">Register</span>
      </button>

      {/* 3. Farmer Phone Simulator */}
      <button
        onClick={() => setActiveTab('phone')}
        className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
          activeTab === 'phone'
            ? 'text-emerald-400 font-semibold'
            : 'text-stone-400 hover:text-stone-200'
        }`}
      >
        <div className="relative">
          <Smartphone className={`w-5 h-5 ${activeTab === 'phone' ? 'text-emerald-400 scale-110' : 'text-stone-400'}`} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-emerald-500 text-stone-950 font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </div>
        <span className="text-[10px] mt-0.5 tracking-tight">Phone</span>
      </button>

      {/* 4. Pitch & ROI */}
      <button
        onClick={() => setActiveTab('pitch')}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
          activeTab === 'pitch'
            ? 'text-emerald-400 font-semibold'
            : 'text-stone-400 hover:text-stone-200'
        }`}
      >
        <Trophy className={`w-5 h-5 ${activeTab === 'pitch' ? 'text-emerald-400 scale-110' : 'text-stone-400'}`} />
        <span className="text-[10px] mt-0.5 tracking-tight">Pitch</span>
      </button>
    </nav>
  );
};
