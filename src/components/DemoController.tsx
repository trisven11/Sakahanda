import React, { useState, useEffect, useRef } from 'react';
import {
  Sliders,
  Cpu,
  RefreshCw,
  Radio,
  Check,
  Copy,
  Usb,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

interface DemoControllerProps {
  currentMoisture: number;
  onSetMoisture: (pct: number) => void;
  onPreset: (type: 'wet' | 'dry' | 'bone_dry') => void;
  onReset: () => void;
}

export const DemoController: React.FC<DemoControllerProps> = ({
  currentMoisture,
  onSetMoisture,
  onPreset,
  onReset,
}) => {
  const [showHardwareCode, setShowHardwareCode] = useState(false);
  const [esp32Pinging, setEsp32Pinging] = useState(false);
  const [copiedMqtt, setCopiedMqtt] = useState(false);
  
  // Real Physical USB Hardware (WebSerial) State
  const [serialConnected, setSerialConnected] = useState(false);
  const [serialError, setSerialError] = useState<string | null>(null);
  const portRef = useRef<any>(null);
  const readerRef = useRef<any>(null);

  const apiEndpoint = typeof window !== 'undefined'
    ? `${window.location.origin}/api/sensors/readings`
    : 'https://ais-dev-4l5qu2zdvmlsunyf3mifut-141579697673.asia-east1.run.app/api/sensors/readings';

  // Connect to Physical ESP32 via Chrome WebSerial API
  const handleConnectUsbSerial = async () => {
    if (typeof navigator === 'undefined' || !('serial' in navigator)) {
      setSerialError('WebSerial requires Google Chrome, Edge, or Opera. Connect your ESP32 via USB and open Chrome.');
      return;
    }

    try {
      setSerialError(null);
      const port = await (navigator as any).serial.requestPort();
      await port.open({ baudRate: 115200 });
      portRef.current = port;
      setSerialConnected(true);

      const textDecoder = new TextDecoderStream();
      port.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;

      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          buffer += value;
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
              try {
                const data = JSON.parse(trimmed);
                if (typeof data.moisture === 'number') {
                  onSetMoisture(Math.round(data.moisture * 10) / 10);
                } else if (typeof data.raw === 'number') {
                  const m = 35 + ((data.raw - 1450) / (2855 - 1450)) * 35;
                  onSetMoisture(Math.round(Math.max(10, Math.min(95, m)) * 10) / 10);
                }
              } catch (e) {
                // Ignore
              }
            } else if (trimmed.includes('Moisture:') || trimmed.includes('Soil:')) {
              const match = trimmed.match(/(?:Moisture|Soil):\s*([\d.]+)/i);
              if (match && match[1]) {
                const m = parseFloat(match[1]);
                if (!isNaN(m)) {
                  onSetMoisture(Math.round(Math.max(10, Math.min(95, m)) * 10) / 10);
                }
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'NotFoundError') {
        console.error('Serial error:', err);
        setSerialError(err.message || 'Failed to open serial port');
      }
      setSerialConnected(false);
    }
  };

  const handleDisconnectUsbSerial = async () => {
    try {
      if (readerRef.current) await readerRef.current.cancel();
      if (portRef.current) await portRef.current.close();
    } catch (e) {
      console.error(e);
    } finally {
      setSerialConnected(false);
    }
  };

  const copyWokwiMqttCode = () => {
    const code = `// SakaHanda ESP32 Live Wokwi-to-Cloud Bridge (3 Vital Points)
#include <WiFi.h>
#include <PubSubClient.h>

const char* ssid = "Wokwi-GUEST";
const char* password = "";
const char* mqtt_server = "broker.hivemq.com";
const int mqtt_port = 1883;
const char* mqtt_topic = "sakahanda/c66bdcde/sensor";

const int SOIL_PIN = 34;
WiFiClient espClient;
PubSubClient client(espClient);

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(200);
  client.setServer(mqtt_server, mqtt_port);
}

void loop() {
  if (!client.connected()) client.connect("ESP32-SakaHanda");
  client.loop();
  int raw = analogRead(SOIL_PIN);
  float moisture = 35.0 + ((float)(raw - 1450) / (2855 - 1450)) * 35.0;
  String payload = "{\\"raw\\":" + String(raw) + ",\\"moisture\\":" + String(moisture, 1) + "}";
  client.publish(mqtt_topic, payload.c_str());
  delay(1000);
}`;
    navigator.clipboard.writeText(code);
    setCopiedMqtt(true);
    setTimeout(() => setCopiedMqtt(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-5 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-stone-100 gap-2">
        <div className="flex items-center space-x-2">
          <Sliders className="w-4 h-4 text-emerald-800 shrink-0" />
          <h3 className="text-sm font-bold text-stone-900 tracking-tight font-serif">
            Full Manual Control (3 Vital Zones)
          </h3>
        </div>

        <div className="flex items-center space-x-1.5 self-start sm:self-auto">
          <button
            onClick={() => setShowHardwareCode(!showHardwareCode)}
            className="text-[11px] font-semibold text-stone-600 hover:text-stone-900 px-2 py-1 rounded-md bg-stone-100 hover:bg-stone-200 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Cpu className="w-3.5 h-3.5 text-stone-700" />
            <span>ESP32 / Wokwi</span>
          </button>

          <button
            onClick={onReset}
            className="text-[11px] font-semibold text-stone-600 hover:text-stone-900 px-2 py-1 rounded-md bg-stone-100 hover:bg-stone-200 transition-colors flex items-center gap-1 cursor-pointer"
            title="Reset to LIGTAS (70%)"
          >
            <RefreshCw className="w-3.5 h-3.5 text-stone-700" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 3 Prominent Vital Points Buttons */}
      <div className="space-y-3">
        <label className="text-xs font-semibold text-stone-700 block">
          Pumili ng Vital Point / Zone (Agad-agad na babago ang advisory at SMS):
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5">
          {/* 1. LIGTAS (70%) */}
          <button
            type="button"
            onClick={() => onPreset('wet')}
            className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
              currentMoisture >= 60
                ? 'bg-emerald-50 border-emerald-600 shadow-sm ring-2 ring-emerald-200'
                : 'bg-white border-stone-200 hover:border-emerald-300 hover:bg-emerald-50/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-emerald-800 tracking-wider">
                1. LIGTAS (70%)
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            </div>
            <div className="text-sm font-bold text-stone-900 mt-1">Basang Lupa</div>
            <p className="text-[11px] text-stone-500 mt-0.5">Sapat ang tubig sa ugat · Walang aksyon</p>
          </button>

          {/* 2. BANTAYAN (48%) */}
          <button
            type="button"
            onClick={() => onPreset('dry')}
            className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
              currentMoisture >= 36 && currentMoisture < 60
                ? 'bg-amber-50 border-amber-500 shadow-sm ring-2 ring-amber-200'
                : 'bg-white border-stone-200 hover:border-amber-300 hover:bg-amber-50/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-amber-800 tracking-wider">
                2. BANTAYAN (48%)
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            </div>
            <div className="text-sm font-bold text-stone-900 mt-1">Safe AWD Window</div>
            <p className="text-[11px] text-stone-500 mt-0.5">Huwag magbomba · Silipin ang tubo</p>
          </button>

          {/* 3. KRITIKAL (28%) */}
          <button
            type="button"
            onClick={() => onPreset('bone_dry')}
            className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
              currentMoisture < 36
                ? 'bg-red-50 border-red-600 shadow-sm ring-2 ring-red-200'
                : 'bg-white border-stone-200 hover:border-red-300 hover:bg-red-50/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-red-800 tracking-wider">
                3. KRITIKAL (28%)
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
            </div>
            <div className="text-sm font-bold text-stone-900 mt-1">Tuyot na Ugat</div>
            <p className="text-[11px] text-stone-500 mt-0.5">0–2 araw na lang · Magpatubig na agad!</p>
          </button>
        </div>

        {/* Fine-Tuning Slider */}
        <div className="pt-2 bg-stone-50 p-3 rounded-xl border border-stone-200/80">
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="font-semibold text-stone-700">Manwal na Slider (Fine Adjustment):</span>
            <span className="font-mono font-bold text-stone-900 bg-white px-2 py-0.5 rounded border border-stone-200">
              {currentMoisture.toFixed(1)}%
            </span>
          </div>
          <input
            type="range"
            min="20"
            max="85"
            step="0.5"
            value={currentMoisture}
            onChange={(e) => onSetMoisture(parseFloat(e.target.value))}
            className="w-full accent-emerald-700 h-2 bg-stone-200 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-stone-500 mt-1">
            <span>20% (Kritikal na Tuyot)</span>
            <span>48% (Bantayan)</span>
            <span>85% (Baha / Basang-basa)</span>
          </div>
        </div>

        {/* USB WebSerial Direct Connect Button for Hackathon */}
        <div className="pt-1 flex flex-wrap gap-2 items-center">
          <button
            onClick={serialConnected ? handleDisconnectUsbSerial : handleConnectUsbSerial}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs ${
              serialConnected
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'bg-stone-900 hover:bg-stone-800 text-white'
            }`}
          >
            <Usb className="w-3.5 h-3.5" />
            <span>{serialConnected ? 'Disconnect USB ESP32' : 'Connect Real USB ESP32'}</span>
          </button>

          {serialConnected && (
            <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Live USB Reading Active
            </span>
          )}
        </div>

        {serialError && (
          <div className="text-[11px] text-red-700 bg-red-50 border border-red-200 p-2 rounded-lg flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
            <span>{serialError}</span>
          </div>
        )}
      </div>

      {/* Hardware / Wokwi Drawer */}
      {showHardwareCode && (
        <div className="mt-4 pt-3 border-t border-stone-200 bg-stone-900 text-stone-200 rounded-xl p-3.5 font-mono text-xs space-y-2">
          <div className="flex items-center justify-between text-emerald-400 font-semibold">
            <span className="flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" />
              <span>Wokwi & Live Hardware MQTT Bridge</span>
            </span>
          </div>

          <div className="bg-stone-950 p-2 rounded text-[11px] text-stone-300 space-y-1 border border-stone-800">
            <div className="flex justify-between">
              <span className="text-stone-400">Broker:</span>
              <span className="text-emerald-400 font-bold">broker.hivemq.com:1883</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-400">Topic:</span>
              <span className="text-amber-300 font-mono">sakahanda/c66bdcde/sensor</span>
            </div>
          </div>

          <button
            onClick={copyWokwiMqttCode}
            className="text-xs bg-emerald-700 hover:bg-emerald-600 text-white font-sans font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer mt-2"
          >
            {copiedMqtt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedMqtt ? 'Copied Wokwi Code!' : 'Copy Ready-to-Run Code'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
