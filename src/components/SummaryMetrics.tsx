import React from 'react';
import { AlertTriangle, Eye, ShieldCheck, MessageSquare, Send } from 'lucide-react';
import { Barangay, Farmer, SMSMessage } from '../types/index.ts';

interface SummaryMetricsProps {
  barangays: Barangay[];
  farmers: Farmer[];
  smsOutbox: SMSMessage[];
}

export const SummaryMetrics: React.FC<SummaryMetricsProps> = ({
  barangays,
  farmers,
  smsOutbox,
}) => {
  // Compute counts per risk level
  let kritikalCount = 0;
  let bantayanCount = 0;
  let ligtasCount = 0;

  barangays.forEach((b) => {
    const count = farmers.filter(
      (f) => f.barangayCode === b.psgcCode || f.barangayName.toLowerCase() === b.name.toLowerCase()
    ).length;

    if (b.riskLevel === 'KRITIKAL') {
      kritikalCount += count;
    } else if (b.riskLevel === 'BANTAYAN') {
      bantayanCount += count;
    } else {
      ligtasCount += count;
    }
  });

  const sentSmsCount = smsOutbox.filter((s) => s.status === 'sent').length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      {/* 1. KRITIKAL */}
      <div
        className={`rounded-xl p-2.5 sm:p-4 border transition-all ${
          kritikalCount > 0
            ? 'bg-red-50/70 border-red-300 shadow-2xs'
            : 'bg-white border-stone-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1 sm:space-x-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-red-800">
            <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
            <span className="truncate">Kritikal</span>
          </div>
          {kritikalCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse shrink-0" />
          )}
        </div>
        <div className="mt-1.5 sm:mt-2 flex items-baseline space-x-1">
          <span className="text-xl sm:text-3xl font-black text-stone-900 tracking-tight font-mono">
            {kritikalCount}
          </span>
          <span className="text-[10px] sm:text-xs text-stone-500 font-medium">magsasaka</span>
        </div>
        <p className="text-[9.5px] sm:text-[11px] text-red-700/80 mt-1 font-medium truncate">
          0–2 araw bago mag-stress
        </p>
      </div>

      {/* 2. BANTAYAN */}
      <div
        className={`rounded-xl p-2.5 sm:p-4 border transition-all ${
          bantayanCount > 0
            ? 'bg-amber-50/70 border-amber-300 shadow-2xs'
            : 'bg-white border-stone-200'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1 sm:space-x-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-800">
            <Eye className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="truncate">Bantayan</span>
          </div>
          {bantayanCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
          )}
        </div>
        <div className="mt-1.5 sm:mt-2 flex items-baseline space-x-1">
          <span className="text-xl sm:text-3xl font-black text-stone-900 tracking-tight font-mono">
            {bantayanCount}
          </span>
          <span className="text-[10px] sm:text-xs text-stone-500 font-medium">magsasaka</span>
        </div>
        <p className="text-[9.5px] sm:text-[11px] text-amber-800/80 mt-1 font-medium truncate">
          Tuyo na · silipin ang tubo
        </p>
      </div>

      {/* 3. LIGTAS */}
      <div className="bg-white rounded-xl p-2.5 sm:p-4 border border-stone-200 shadow-2xs">
        <div className="flex items-center space-x-1 sm:space-x-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-800">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="truncate">Ligtas</span>
        </div>
        <div className="mt-1.5 sm:mt-2 flex items-baseline space-x-1">
          <span className="text-xl sm:text-3xl font-black text-stone-900 tracking-tight font-mono">
            {ligtasCount}
          </span>
          <span className="text-[10px] sm:text-xs text-stone-500 font-medium">magsasaka</span>
        </div>
        <p className="text-[9.5px] sm:text-[11px] text-emerald-700/80 mt-1 font-medium truncate">
          Sapat ang tubig sa ugat
        </p>
      </div>

      {/* 4. SMS SENT */}
      <div className="bg-white rounded-xl p-2.5 sm:p-4 border border-stone-200 shadow-2xs">
        <div className="flex items-center space-x-1 sm:space-x-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-700">
          <Send className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span className="truncate">SMS Naipadala</span>
        </div>
        <div className="mt-1.5 sm:mt-2 flex items-baseline space-x-1">
          <span className="text-xl sm:text-3xl font-black text-stone-900 tracking-tight font-mono">
            {sentSmsCount}
          </span>
          <span className="text-[10px] sm:text-xs text-stone-500 font-medium">mensahe</span>
        </div>
        <p className="text-[9.5px] sm:text-[11px] text-stone-500 mt-1 font-medium truncate">
          Keypad SMS alert
        </p>
      </div>
    </div>
  );
};
