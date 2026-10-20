import React, { useEffect, useState } from 'react';
import { AlertEvent } from '../types/index.ts';
import { AlertTriangle, Eye, ShieldCheck, X, ChevronRight, BellRing, ChevronUp } from 'lucide-react';

interface AlertToastProps {
  latestAlert: AlertEvent | null;
  onOpenHistory: () => void;
}

export const AlertToast: React.FC<AlertToastProps> = ({ latestAlert, onOpenHistory }) => {
  const [visible, setVisible] = useState(false);
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const [isMinimizedOnMobile, setIsMinimizedOnMobile] = useState(false);

  useEffect(() => {
    if (latestAlert && latestAlert.id !== dismissedId) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [latestAlert?.id, dismissedId]);

  if (!visible || !latestAlert || latestAlert.id === dismissedId) return null;

  const isKritikal = latestAlert.level === 'KRITIKAL';
  const isBantayan = latestAlert.level === 'BANTAYAN';

  const handleDismiss = () => {
    setVisible(false);
    setDismissedId(latestAlert.id);
  };

  return (
    <aside
      aria-label="High-risk water stress advisory alert"
      className={`fixed z-50 transition-all duration-300 ease-out 
        /* Mobile: Anchored at bottom above mobile navigation bar, full width with clean margins */
        bottom-20 left-3 right-3 sm:bottom-auto sm:top-20 sm:left-auto sm:right-6 sm:max-w-md sm:w-full
        rounded-2xl shadow-2xl border backdrop-blur-md ${
        isKritikal
          ? 'bg-red-950/95 text-white border-red-500/80 shadow-red-950/60'
          : isBantayan
          ? 'bg-amber-950/95 text-white border-amber-500/80 shadow-amber-950/60'
          : 'bg-emerald-950/95 text-white border-emerald-500/80 shadow-emerald-950/60'
      }`}
    >
      {/* Compact Mini-Bar on Mobile (when minimized) */}
      {isMinimizedOnMobile ? (
        <div className="p-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className={`w-2.5 h-2.5 rounded-full animate-ping ${isKritikal ? 'bg-red-400' : 'bg-amber-400'}`} />
            <span className="text-xs font-bold uppercase tracking-wider">
              {isKritikal ? 'KRITIKAL Alert' : 'BANTAYAN Watch'} · Brgy {latestAlert.barangayName} ({latestAlert.moisturePct.toFixed(0)}%)
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsMinimizedOnMobile(false)}
              className="text-xs text-stone-300 hover:text-white px-2 py-1 bg-white/10 rounded-md"
            >
              Expand
            </button>
            <button
              onClick={handleDismiss}
              className="text-stone-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Full Alert Toast (Responsive) */
        <div className="p-3.5 sm:p-4 space-y-2.5 sm:space-y-3">
          {/* Top Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <span className="relative flex h-2.5 w-2.5">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isKritikal ? 'bg-red-400' : isBantayan ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                    isKritikal ? 'bg-red-500' : isBantayan ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
              </span>
              <div className="flex items-center space-x-1.5 font-bold text-[11px] sm:text-xs uppercase tracking-wider">
                <BellRing className={`w-3.5 h-3.5 ${isKritikal ? 'text-red-400' : 'text-amber-400'}`} />
                <span className={isKritikal ? 'text-red-300' : 'text-amber-300'}>
                  {isKritikal
                    ? 'KRITIKAL: Tubig sa Ugat ng Palay'
                    : isBantayan
                    ? 'BANTAYAN: Pagbaba ng Antas ng Tubig'
                    : 'LIGTAS: Normal na Antas ng Tubig'}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-1 -mr-1 -mt-1">
              <button
                onClick={() => setIsMinimizedOnMobile(true)}
                className="sm:hidden text-stone-400 hover:text-white p-1 rounded"
                title="Minimize banner"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                onClick={handleDismiss}
                aria-label="Dismiss alert toast"
                className="text-stone-400 hover:text-white p-1 rounded transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Barangay & Summary */}
          <div>
            <div className="text-sm sm:text-base font-extrabold flex items-baseline gap-2">
              <span>Brgy {latestAlert.barangayName}</span>
              <span
                className={`text-[10px] sm:text-xs px-2 py-0.5 rounded uppercase font-bold tracking-wider ${
                  isKritikal
                    ? 'bg-red-500/30 text-red-200 border border-red-500/50'
                    : 'bg-amber-500/30 text-amber-200 border border-amber-500/50'
                }`}
              >
                {latestAlert.level}
              </span>
            </div>

            <p className="text-xs text-stone-300 mt-1 line-clamp-2 leading-relaxed">
              "{latestAlert.messagePreview}"
            </p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-3 gap-2 bg-black/40 rounded-xl p-2 sm:p-2.5 text-center text-xs border border-white/10">
            <div>
              <div className="text-[10px] text-stone-400 font-medium">Moisture</div>
              <div className="text-sm font-bold text-white font-mono">
                {latestAlert.moisturePct.toFixed(0)}%
              </div>
            </div>
            <div className="border-x border-white/10">
              <div className="text-[10px] text-stone-400 font-medium">Days to Stress</div>
              <div
                className={`text-sm font-black font-mono ${
                  isKritikal ? 'text-red-400' : 'text-amber-400'
                }`}
              >
                {latestAlert.daysUntilStress}d
              </div>
            </div>
            <div>
              <div className="text-[10px] text-stone-400 font-medium">Farmers</div>
              <div className="text-sm font-bold text-white font-mono">
                {latestAlert.farmersAffected}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-0.5">
            <span className="text-[10px] text-stone-400 truncate max-w-[180px]">
              {latestAlert.smsDispatchedCount} SMS · {latestAlert.timestamp}
            </span>
            <button
              onClick={() => {
                handleDismiss();
                onOpenHistory();
              }}
              className="text-xs font-semibold text-white bg-white/20 hover:bg-white/30 px-3 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>View Log</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
