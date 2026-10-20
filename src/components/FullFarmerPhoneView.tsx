import React, { useState } from 'react';
import { SMSMessage, FarmerReply, TownConfig } from '../types/index.ts';
import { ChevronLeft, Send, Sparkles, Smartphone, Info, Check, ShieldAlert } from 'lucide-react';

interface FullFarmerPhoneViewProps {
  messages: SMSMessage[];
  farmerReplies: FarmerReply[];
  onSendReply: (text: string) => void;
  onBackToOverview: () => void;
  currentTown?: TownConfig;
}

export const FullFarmerPhoneView: React.FC<FullFarmerPhoneViewProps> = ({
  messages,
  farmerReplies,
  onSendReply,
  onBackToOverview,
  currentTown,
}) => {
  const [showEnglish, setShowEnglish] = useState(false);
  const [replyInput, setReplyInput] = useState('');
  const [showAwdModal, setShowAwdModal] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim()) return;
    onSendReply(replyInput.trim());
    setReplyInput('');
  };

  return (
    <div className="max-w-md mx-auto py-4 px-2 sm:px-4">
      {/* Top Helper Bar for Hackathon / Presentation */}
      <div className="flex items-center justify-between mb-4 bg-white p-3 rounded-xl border border-stone-200 shadow-xs">
        <button
          onClick={onBackToOverview}
          className="text-xs font-semibold text-stone-700 hover:text-stone-900 flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to MAO Console
        </button>

        <button
          onClick={() => setShowAwdModal(true)}
          className="text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-md border border-emerald-200 flex items-center gap-1"
        >
          <Info className="w-3.5 h-3.5" />
          What is "Tubo ng AWD"?
        </button>
      </div>

      {/* Realistic Mobile Device Container */}
      <div className="bg-stone-900 rounded-[3rem] p-3.5 sm:p-4 shadow-2xl border-4 border-stone-800 relative">
        {/* Dynamic Island / Camera Notch */}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-5 bg-stone-950 rounded-full z-30 flex items-center justify-between px-3">
          <div className="w-2.5 h-2.5 bg-stone-800 rounded-full"></div>
          <div className="w-2 h-2 bg-emerald-700/60 rounded-full"></div>
        </div>

        {/* Device Screen */}
        <div className="bg-stone-100 rounded-[2.5rem] overflow-hidden flex flex-col h-[640px] text-stone-900 relative">
          {/* Status Bar */}
          <div className="h-8 bg-stone-200/80 px-6 pt-2 flex justify-between items-center text-xs font-semibold text-stone-700 z-20">
            <span>3:44 PM</span>
            <div className="flex items-center space-x-1.5 text-[11px]">
              <span>SMART LTE</span>
              <span>📶</span>
              <span>🔋 92%</span>
            </div>
          </div>

          {/* SMS App Header */}
          <div className="bg-white/95 backdrop-blur-xs border-b border-stone-200 px-4 py-2.5 flex items-center space-x-3 shrink-0 shadow-2xs z-10">
            <button
              onClick={onBackToOverview}
              className="text-stone-700 hover:text-stone-900 p-1 -ml-1 rounded"
              title="Back"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="w-10 h-10 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
              SH
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold text-sm text-stone-900 leading-tight">
                SakaHanda
              </h2>
              <p className="text-xs text-stone-500 leading-tight">
                Text message · MAO {currentTown?.name || 'Morong'}
              </p>
            </div>
          </div>

          {/* SMS Messages Thread */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-stone-100 scrollbar-thin">
            {/* Date Header */}
            <div className="flex justify-center my-1">
              <span className="bg-stone-200 text-stone-600 text-xs px-3 py-0.5 rounded-full font-medium shadow-2xs">
                Lunes, Okt 5
              </span>
            </div>

            {/* If no messages yet, show sample intro */}
            {messages.length === 0 ? (
              <div className="bg-white p-4 rounded-2xl text-xs text-stone-600 border border-stone-200 shadow-2xs space-y-2">
                <div className="font-semibold text-stone-900 text-sm flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-800" />
                  SakaHanda SMS Service Active
                </div>
                <p>
                  Ito ang opisyal na babala ng tubig mula sa MAO {currentTown?.fullTitle || 'Morong, Rizal'}.
                  Makatatanggap ka ng text tuwing nagbabago ang antas ng tubig sa inyong barangay.
                </p>
                <div className="text-[11px] text-stone-500 bg-stone-50 p-2 rounded">
                  💡 <em>Subukang mag-text ng <strong className="text-stone-800">STATUS</strong> sa ibaba para humingi ng kasalukuyang payo.</em>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isKritikal = msg.level === 'KRITIKAL';
                const isBantayan = msg.level === 'BANTAYAN';

                return (
                  <div key={msg.id} className="space-y-1">
                    <div
                      className={`p-3.5 rounded-2xl rounded-tl-xs max-w-[92%] text-xs sm:text-sm shadow-xs transition-all relative ${
                        isKritikal
                          ? 'bg-white border-l-4 border-red-500 text-stone-900'
                          : isBantayan
                          ? 'bg-white border-l-4 border-amber-400 text-stone-900'
                          : 'bg-white text-stone-900'
                      }`}
                    >
                      <p className="leading-relaxed font-sans">{msg.body}</p>

                      {/* Judge English Translation */}
                      {showEnglish && (
                        <div className="mt-2.5 pt-2 border-t border-stone-200/80 text-xs text-stone-700 bg-amber-50/70 p-2 rounded">
                          <span className="font-bold text-amber-900">
                            English translation for judges:
                          </span>
                          <p className="mt-0.5">{msg.englishTranslation}</p>
                        </div>
                      )}

                      <div className="text-[10px] text-stone-400 text-right mt-1.5 font-medium">
                        {msg.sentAt || msg.timestamp || '3:44 PM'}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Render any sent farmer replies and bot responses */}
            {farmerReplies.map((reply) => (
              <div key={reply.id} className="space-y-2">
                {/* Farmer outgoing text (green bubble on right) */}
                <div className="flex justify-end">
                  <div className="bg-emerald-700 text-white p-3 rounded-2xl rounded-tr-xs max-w-[80%] text-xs sm:text-sm shadow-xs">
                    <p>{reply.text}</p>
                    <div className="text-[9px] text-emerald-200 text-right mt-1">
                      {reply.timestamp} · Sent
                    </div>
                  </div>
                </div>

                {/* System automated reply (incoming bubble on left) */}
                {reply.responseSent && (
                  <div className="flex justify-start">
                    <div className="bg-white p-3 rounded-2xl rounded-tl-xs max-w-[85%] text-xs sm:text-sm shadow-xs border border-stone-200 text-stone-900">
                      <p>{reply.responseSent}</p>
                      <div className="text-[9px] text-stone-400 text-right mt-1">
                        {reply.timestamp}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Toggle English Translation Button */}
          <div className="px-4 py-2 bg-stone-100 border-t border-stone-200 flex justify-center">
            <button
              onClick={() => setShowEnglish(!showEnglish)}
              className="text-xs font-semibold text-stone-800 hover:text-stone-950 bg-white px-4 py-1.5 rounded-full border border-stone-300 shadow-2xs flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              {showEnglish ? 'Hide English for judges' : 'Show English for judges'}
            </button>
          </div>

          {/* Quick preset keywords */}
          <div className="px-3 py-1.5 bg-stone-200/60 border-t border-stone-300 flex items-center justify-center space-x-2 text-[11px]">
            <span className="text-stone-500 font-medium">Quick text:</span>
            <button
              onClick={() => onSendReply('STATUS')}
              className="px-2 py-0.5 rounded bg-white text-stone-800 font-mono font-semibold border border-stone-300 hover:bg-stone-50"
            >
              STATUS
            </button>
            <button
              onClick={() => onSendReply('STOP')}
              className="px-2 py-0.5 rounded bg-white text-stone-800 font-mono font-semibold border border-stone-300 hover:bg-stone-50"
            >
              STOP
            </button>
          </div>

          {/* Bottom SMS Input Bar */}
          <form
            onSubmit={handleSend}
            className="p-3 bg-stone-200/90 border-t border-stone-300 flex items-center space-x-2"
          >
            <input
              type="text"
              value={replyInput}
              onChange={(e) => setReplyInput(e.target.value)}
              placeholder="Text message (e.g. STATUS)..."
              className="flex-1 bg-white border border-stone-300 rounded-full px-4 py-2 text-xs sm:text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
            <button
              type="submit"
              className="w-9 h-9 rounded-full bg-emerald-800 hover:bg-emerald-900 text-white flex items-center justify-center shrink-0 shadow-xs cursor-pointer"
              title="Send SMS"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* AWD Explanation Modal */}
      {showAwdModal && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-base font-bold text-stone-900">
                Understanding "Tubo ng AWD" (Safe AWD)
              </h3>
              <button
                onClick={() => setShowAwdModal(false)}
                className="text-stone-400 hover:text-stone-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-stone-600 space-y-2.5 leading-relaxed">
              <p>
                <strong>Alternate Wetting and Drying (AWD)</strong> is a smart water-saving technology developed by the <strong>International Rice Research Institute (IRRI)</strong>.
              </p>
              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-950 font-medium">
                🌱 <strong>Key Agronomic Fact:</strong> AWD reduces irrigation water use by <strong>15% to 30%</strong> without reducing rice yields, saving farmers huge diesel pumping costs!
              </div>
              <p>
                The <strong>field water tube</strong> (perforated PVC pipe inserted 15 cm into the paddy soil) allows farmers to see the underground water level.
              </p>
              <p>
                When SakaHanda sends a <strong>BANTAYAN</strong> advisory, it instructs farmers: <em>"Huwag munang magbomba. Bantayan ang tubo ng AWD."</em> (Don't pump prematurely if water is still within the 15 cm root threshold).
              </p>
            </div>

            <button
              onClick={() => setShowAwdModal(false)}
              className="w-full py-2 bg-stone-900 text-white rounded-lg text-xs font-semibold hover:bg-stone-800"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
