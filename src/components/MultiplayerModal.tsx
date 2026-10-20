import React, { useState } from 'react';
import { Smartphone, Radio, Copy, Check, ExternalLink, Users, Wifi } from 'lucide-react';

interface MultiplayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientCount: number;
  connected: boolean;
}

export const MultiplayerModal: React.FC<MultiplayerModalProps> = ({
  isOpen,
  onClose,
  clientCount,
  connected,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentUrl = window.location.origin;
  const phoneUrl = `${currentUrl}/?view=phone`;
  const controllerUrl = `${currentUrl}/?view=controller`;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Real-Time Multiplayer & Live Demo Sync
              </h2>
              <p className="text-xs text-stone-500">
                Synchronized across all phones and laptops via WebSockets
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 text-xl font-bold leading-none"
          >
            ✕
          </button>
        </div>

        {/* Live Status Pill */}
        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-emerald-900">
              {connected ? 'WebSocket Network Connected' : 'Connecting to WebSocket...'}
            </span>
          </div>
          <span className="text-xs font-semibold bg-emerald-200/80 text-emerald-900 px-2 py-0.5 rounded-full">
            {clientCount} {clientCount === 1 ? 'screen active' : 'screens synchronized'}
          </span>
        </div>

        {/* Live Presentation Demo Links */}
        <div className="space-y-3">
          <p className="text-xs text-stone-600">
            For the live hackathon pitch, open these URLs on secondary phones or presentation tabs:
          </p>

          {/* Option 1: Farmer Phone on mobile */}
          <div className="p-3.5 rounded-xl border border-stone-200 hover:border-emerald-300 bg-stone-50/60 transition-all">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-700" />
                Farmer's Phone View (Presenter or Judge Phone)
              </span>
              <a
                href={phoneUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-emerald-700 hover:underline flex items-center gap-0.5 font-semibold"
              >
                Open in new tab <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-[11px] text-stone-500 mb-2">
              Shows only the farmer's mobile SMS screen. When you dry the soil on the laptop, this phone immediately dings and receives the SMS!
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={phoneUrl}
                className="flex-1 bg-white border border-stone-300 rounded px-2.5 py-1 text-[11px] font-mono text-stone-700 select-all"
              />
              <button
                onClick={() => handleCopy(phoneUrl)}
                className="px-2.5 py-1 text-xs bg-stone-900 text-white rounded hover:bg-stone-800 flex items-center gap-1"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                Copy
              </button>
            </div>
          </div>

          {/* Option 2: IoT Sensor Stage Remote */}
          <div className="p-3.5 rounded-xl border border-stone-200 hover:border-emerald-300 bg-stone-50/60 transition-all">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-amber-600" />
                IoT Sensor Stage Remote (Walk-around Phone)
              </span>
              <a
                href={controllerUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-emerald-700 hover:underline flex items-center gap-0.5 font-semibold"
              >
                Open in new tab <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-[11px] text-stone-500 mb-2">
              A touch remote controller for a presenter walking the stage: tap Wet cup, Dry cup, or Bone dry to control the main dashboard remotely!
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={controllerUrl}
                className="flex-1 bg-white border border-stone-300 rounded px-2.5 py-1 text-[11px] font-mono text-stone-700 select-all"
              />
              <button
                onClick={() => handleCopy(controllerUrl)}
                className="px-2.5 py-1 text-xs bg-stone-900 text-white rounded hover:bg-stone-800 flex items-center gap-1"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                Copy
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-stone-900 text-white rounded-xl text-xs font-semibold hover:bg-stone-800"
        >
          Close
        </button>
      </div>
    </div>
  );
};
