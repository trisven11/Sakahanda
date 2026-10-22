import React, { useState } from 'react';
import { SMSMessage } from '../types/index.ts';
import { Send, CheckCircle2, Clock, Download, FileSpreadsheet, Check } from 'lucide-react';
import { downloadSmsCsv } from '../utils/csvExport.ts';

interface SMSOutboxProps {
  messages: SMSMessage[];
}

export const SMSOutbox: React.FC<SMSOutboxProps> = ({ messages }) => {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = () => {
    if (messages.length === 0) return;
    downloadSmsCsv(messages);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 p-3 sm:p-3.5 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-stone-100 pb-1.5 mb-2">
        <div>
          <h3 className="text-xs font-bold text-stone-900 tracking-tight flex items-center gap-1.5 uppercase">
            <Send className="w-3.5 h-3.5 text-stone-600" />
            SMS outbox
          </h3>
          <p className="text-[10.5px] text-stone-500">
            sent only when the level changes
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* CSV Download Button */}
          <button
            onClick={handleDownload}
            disabled={messages.length === 0}
            title={
              messages.length === 0
                ? 'Walang SMS sa outbox upang i-download'
                : 'I-download ang buong SMS audit log bilang CSV para sa MAO'
            }
            className={`flex items-center space-x-1 text-xs font-medium px-2 py-1 rounded transition-all cursor-pointer ${
              messages.length === 0
                ? 'bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200'
                : downloaded
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-300 shadow-2xs'
            }`}
          >
            {downloaded ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-stone-600" />
                <span>CSV</span>
              </>
            )}
          </button>

          <span className="text-xs font-mono font-semibold bg-stone-100 text-stone-700 px-2 py-0.5 rounded border border-stone-200">
            {messages.length}
          </span>
        </div>
      </div>

      {/* Messages List or Empty State */}
      {messages.length === 0 ? (
        <div className="py-6 px-4 text-center text-xs text-stone-500 bg-stone-50 rounded-md border border-dashed border-stone-200">
          <p className="font-medium text-stone-700 mb-1">Walang ipinadalang mensahe sa kasalukuyan.</p>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            Awtomatikong magpapadala ng SMS abiso sa mga rehistradong magsasaka kapag umabot sa alert threshold ang antas ng tubig sa palayan.
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-44 sm:max-h-52 overflow-y-auto pr-1 scrollbar-thin">
          {messages.map((msg) => {
            const isSent = msg.status === 'sent';
            return (
              <div
                key={msg.id}
                className="p-2.5 rounded-md border border-stone-200 bg-stone-50 text-xs transition-all hover:bg-stone-100/70"
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-semibold text-stone-800">
                    To: {msg.toName} ({msg.toNumber})
                  </span>
                  <span className="flex items-center gap-1 font-medium">
                    {isSent ? (
                      <span className="inline-flex items-center text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded text-[10px]">
                        <CheckCircle2 className="w-3 h-3 mr-0.5" />
                        sent {msg.sentAt || msg.timestamp}
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded text-[10px] animate-pulse">
                        <Clock className="w-3 h-3 mr-0.5" />
                        queued
                      </span>
                    )}
                  </span>
                </div>

                <p className="text-stone-700 text-xs leading-relaxed font-sans mb-1.5">
                  "{msg.body}"
                </p>

                <div className="flex items-center justify-between text-[10px] text-stone-400">
                  <span>Brgy {msg.barangayName}</span>
                  <span className="font-mono">
                    {msg.body.length}/160 chars · 1 SMS
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
