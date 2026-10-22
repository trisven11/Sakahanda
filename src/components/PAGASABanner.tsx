import React from 'react';
import { SunMedium } from 'lucide-react';

export const PAGASABanner: React.FC = () => {
  return (
    <div className="bg-amber-50/90 border border-amber-200/80 rounded-xl py-2 px-3 sm:py-2.5 sm:px-3.5 text-xs text-stone-800 flex items-center space-x-2.5 shadow-2xs">
      <SunMedium className="w-4 h-4 text-amber-600 shrink-0" />
      <div className="leading-tight">
        <span className="font-bold text-stone-900">PAGASA Advisory (23 Sept 2026): </span>
        <span className="text-stone-700">
          Aktibo ang malakas na El Niño at inaasahang lalakas pa pagsapit ng Disyembre hanggang unang hati ng 2027. Ang lalawigan ng Rizal ay kasama sa dry-spell advisory list ng PAGASA.
        </span>
      </div>
    </div>
  );
};
