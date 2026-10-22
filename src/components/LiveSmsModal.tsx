import React, { useState, useEffect } from 'react';
import { Smartphone, Send, Check, AlertCircle, ExternalLink, X, Shield, Radio, Key } from 'lucide-react';

interface LiveSmsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LiveSmsModal: React.FC<LiveSmsModalProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [autoSendEnabled, setAutoSendEnabled] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/sms/live-config')
        .then((res) => res.json())
        .then((data) => {
          setPhoneNumber(data.phoneNumber || '');
          setAutoSendEnabled(Boolean(data.enabled));
          setHasApiKey(Boolean(data.hasApiKey));
        })
        .catch(console.error);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveConfig = async () => {
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/sms/live-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: apiKey || undefined,
          phoneNumber,
          enabled: autoSendEnabled,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setHasApiKey(data.hasApiKey);
        setApiKey('');
        setStatusMsg({ type: 'success', text: 'Live SMS configuration saved successfully!' });
      } else {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to save configuration.' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Network error saving config.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSendTest = async () => {
    if (!phoneNumber) {
      setStatusMsg({ type: 'error', text: 'Please enter your mobile phone number first (e.g. 09171234567).' });
      return;
    }
    setTesting(true);
    setStatusMsg(null);
    try {
      // Auto-save first if user typed a key
      if (apiKey) {
        await fetch('/api/sms/live-config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKey, phoneNumber, enabled: autoSendEnabled }),
        });
      }

      const res = await fetch('/api/sms/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          number: phoneNumber,
          message: `SakaHanda Morong: OPISYAL NA PAGSUBOK SA SISTEMA NG BANTAY-TUBIG. Ang inyong numero ay matagumpay na nakakonekta sa MAO Morong SMS Advisory Network.`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg({
          type: 'success',
          text: `✅ SMS dispatched to ${phoneNumber}! Check your real mobile phone right now!`,
        });
      } else {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to send SMS.' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Error triggering real SMS.' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-stone-200 flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-4 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-2xs">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2">
                Real-Phone SMS Setup
              </h2>
              <p className="text-xs text-stone-500">
                Tumanggap ng totoong SMS advisory sa iyong pisikal na mobile phone mula sa MAO Morong
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 p-1 rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Instructions */}
        <div className="space-y-4 text-xs text-stone-600">
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-emerald-900 text-xs">
              <Shield className="w-4 h-4 text-emerald-700" />
              <span>Uses Semaphore API (Official PH Telco Gateway)</span>
            </div>
            <p className="leading-relaxed text-emerald-800 text-[11px]">
              Semaphore connects directly to <strong>Smart, Globe, Dito, TNT, and TM</strong>. Sign up to get{' '}
              <strong>50 free SMS credits</strong> immediately.
            </p>
            <a
              href="https://semaphore.co"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 underline mt-1"
            >
              <span>Sign up for 50 Free SMS at semaphore.co</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Configuration Form */}
          <div className="space-y-3 bg-stone-50 p-3.5 rounded-xl border border-stone-200">
            {/* Mobile Number */}
            <div>
              <label className="block text-xs font-semibold text-stone-800 mb-1">
                Your Philippine Mobile Phone Number:
              </label>
              <div className="relative">
                <input
                  type="tel"
                  placeholder="e.g. 09171234567 or +639171234567"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs font-mono text-stone-900 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>
              <p className="text-[10px] text-stone-500 mt-1">
                This is the real phone that will chime and receive texts when soil drops to KRITIKAL.
              </p>
            </div>

            {/* Semaphore API Key */}
            <div>
              <label className="block text-xs font-semibold text-stone-800 mb-1 flex items-center justify-between">
                <span>Semaphore API Key:</span>
                {hasApiKey && (
                  <span className="text-[10px] text-emerald-700 font-normal flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-600" /> Key is configured
                  </span>
                )}
              </label>
              <div className="relative">
                <input
                  type="password"
                  placeholder={hasApiKey ? '•••••••••••• (Leave blank to keep current)' : 'Paste your Semaphore API key here'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs font-mono text-stone-900 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>
              <p className="text-[10px] text-stone-500 mt-1">
                Found on your Semaphore Dashboard under <strong>Settings &gt; API</strong>.
              </p>
            </div>

            {/* Auto-Send Toggle */}
            <div className="pt-2 border-t border-stone-200 flex items-center justify-between">
              <div>
                <span className="font-semibold text-stone-800 text-xs block">
                  Auto-Dispatch Real SMS on Critical Alert
                </span>
                <span className="text-[10px] text-stone-500 block">
                  When sensor drops below 43%, automatically text your phone.
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoSendEnabled}
                onChange={(e) => setAutoSendEnabled(e.target.checked)}
                className="w-4 h-4 accent-emerald-700 cursor-pointer"
              />
            </div>
          </div>

          {/* Status Message */}
          {statusMsg && (
            <div
              className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                  : 'bg-red-50 text-red-900 border border-red-200'
              }`}
            >
              {statusMsg.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <button
              onClick={handleSendTest}
              disabled={testing || !phoneNumber}
              className="flex-1 bg-emerald-700 hover:bg-emerald-600 disabled:bg-stone-300 text-white font-semibold py-2.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{testing ? 'Sending Real SMS...' : 'Send Test SMS to My Phone Now'}</span>
            </button>

            <button
              onClick={handleSaveConfig}
              disabled={loading}
              className="bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors cursor-pointer"
            >
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-stone-100 pt-3 mt-4 flex justify-between items-center text-xs text-stone-400 shrink-0">
          <span>SakaHanda Telecom Bridge</span>
          <button onClick={onClose} className="text-stone-600 hover:text-stone-900 font-medium cursor-pointer">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
