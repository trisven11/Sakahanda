import React from 'react';
import { SunMedium } from 'lucide-react';

export const PAGASABanner: React.FC = () => {
  return (
    <div className="bg-amber-50/90 border border-amber-200/80 rounded-lg p-3 text-xs sm:text-sm text-stone-800 flex items-start space-x-2.5 shadow-2xs">
      <SunMedium className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0 mt-0.5" />
      <div>
        <span className="font-semibold text-stone-900">PAGASA advisory, 23 Sept 2026: </span>
        <span>
          a strong El Niño is active and likely to turn very strong by December, lasting through the first half of 2027.
          Rizal was already on PAGASA's dry-spell list in April.
        </span>
      </div>
    </div>
  );
};
