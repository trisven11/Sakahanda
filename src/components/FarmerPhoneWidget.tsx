import React, { useState } from 'react';
import { SMSMessage, TownConfig } from '../types/index.ts';
import { ChevronLeft, Send, Sparkles, Smartphone, HelpCircle } from 'lucide-react';

interface FarmerPhoneWidgetProps {
  messages: SMSMessage[];
  onOpenFullScreen: () => void;
  onSendReply: (text: string) => void;
  currentTown?: TownConfig;
}

export const FarmerPhoneWidget: React.FC<FarmerPhoneWidgetProps> = ({
  messages,
  onOpenFullScreen,
  onSendReply,
  currentTown,
}) => {
  const [showEnglish, setShowEnglish] = useState(false);
  const [replyInput, setReplyInput] = useState('');

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim()) return;
    onSendReply(replyInput.trim());
    setReplyInput('');
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 p-3 sm:p-3.5 shadow-xs flex flex-col">
      {/* Widget Header */}
      <div className="flex items-center justify-between border-b border-stone-100 pb-1.5 mb-2">
        <div>
          <h3 className="text-xs font-bold text-stone-900 tracking-tight flex items-center gap-1.5 uppercase">
            <Smartphone className="w-3.5 h-3.5 text-stone-600" />
            On the farmer's phone
          </h3>
          <p className="text-[10.5px] text-stone-500">
            Real SMS preview (any basic phone)
          </p>
        </div>
        <button
          onClick={onOpenFullScreen}
          className="text-xs font-semibold text-emerald-800 hover:text-emerald-900 hover:underline cursor-pointer"
        >
          Open full screen
        </button>
      </div>

      {/* Realistic Mobile Phone Frame (Tall & Slender) */}
      <div className="w-full max-w-[275px] sm:max-w-[285px] mx-auto bg-stone-900 rounded-[2.25rem] p-2.5 shadow-xl border-4 border-stone-800 relative select-none">
        {/* Notch / Speaker */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-3.5 bg-stone-900 rounded-b-xl z-20 flex items-center justify-center">
          <div className="w-8 h-1 bg-stone-700 rounded-full"></div>
        </div>

        {/* Screen */}
        <div className="bg-stone-100 rounded-[1.6rem] overflow-hidden flex flex-col h-[400px] sm:h-[430px] text-stone-900 relative">
          {/* Status Bar */}
          <div className="h-5 bg-stone-200/70 px-4 pt-1 flex justify-between items-center text-[9.5px] font-semibold text-stone-600 z-10">
            <span>3:44</span>
            <div className="flex items-center space-x-1">
              <span>●●●●</span>
              <span>4G</span>
              <span>🔋 85%</span>
            </div>
          </div>

          {/* SMS App Header */}
          <div className="bg-stone-100 border-b border-stone-200 px-2.5 py-1.5 flex items-center space-x-1.5 shrink-0">
            <ChevronLeft className="w-4 h-4 text-stone-700" />
            <div className="w-7 h-7 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
              SH
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs text-stone-900 leading-tight">
                SakaHanda
              </div>
              <div className="text-[9.5px] text-stone-500 leading-tight">
                Text message · MAO {currentTown?.name || 'Morong'}
              </div>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 p-2.5 overflow-y-auto space-y-2 scrollbar-none">
            {/* Date divider */}
            <div className="flex justify-center my-0.5">
              <span className="bg-stone-200/80 text-stone-600 text-[9.5px] px-2 py-0.5 rounded-full font-medium">
                Lunes, Okt 5
              </span>
            </div>

            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-stone-400 text-xs text-center px-3">
                <Smartphone className="w-7 h-7 text-stone-300 mb-1.5" />
                <span className="font-semibold text-stone-600 text-xs">Walang mensahe</span>
                <span className="text-[10px] text-stone-400 mt-1 leading-relaxed max-w-[200px]">
                  Awtomatikong matatanggap dito ang alert SMS kapag may babala sa tubig
                </span>
              </div>
            ) : (
              messages.map((msg) => {
                const isKritikal = msg.level === 'KRITIKAL';
                const isBantayan = msg.level === 'BANTAYAN';

                return (
                  <div key={msg.id} className="space-y-1">
                    {/* SMS Bubble */}
                    <div
                      className={`p-3 rounded-2xl rounded-tl-xs max-w-[90%] text-xs shadow-2xs relative ${
                        isKritikal
                          ? 'bg-white border-l-4 border-red-500 text-stone-900'
                          : isBantayan
                          ? 'bg-white border-l-4 border-amber-400 text-stone-900'
                          : 'bg-white text-stone-900'
                      }`}
                    >
                      <p className="leading-relaxed font-sans">{msg.body}</p>

                      {/* English translation */}
                      {showEnglish && (
                        <div className="mt-2 pt-1.5 border-t border-stone-100 text-[11px] text-stone-600 bg-stone-50 p-1.5 rounded">
                          <span className="font-semibold text-emerald-800">English: </span>
                          {msg.englishTranslation}
                        </div>
                      )}

                      <div className="text-[9px] text-stone-400 text-right mt-1">
                        {msg.timestamp || 'Just now'}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Toggle English translation button */}
          <div className="px-3 py-1.5 bg-stone-100 border-t border-stone-200/60 flex justify-center">
            <button
              onClick={() => setShowEnglish(!showEnglish)}
              className="text-[11px] font-medium text-stone-700 hover:text-stone-900 bg-white px-3 py-1 rounded-full border border-stone-300 shadow-2xs flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-600" />
              {showEnglish ? 'Itago ang English translation' : 'Ipakita ang English translation'}
            </button>
          </div>

          {/* Bottom SMS Reply Bar */}
          <form
            onSubmit={handleReplySubmit}
            className="p-2 bg-stone-200/90 border-t border-stone-300 flex items-center space-x-1.5"
          >
            <input
              type="text"
              value={replyInput}
              onChange={(e) => setReplyInput(e.target.value)}
              placeholder="Text STATUS or STOP..."
              className="flex-1 bg-white border border-stone-300 rounded-full px-3 py-1 text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-emerald-700"
            />
            <button
              type="submit"
              className="w-7 h-7 rounded-full bg-emerald-800 text-white flex items-center justify-center shrink-0 hover:bg-emerald-900"
              title="Send reply"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
