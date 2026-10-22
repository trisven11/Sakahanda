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
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface DemoControllerProps {
  currentMoisture: number;
  sensorOnline?: boolean;
  onSetMoisture: (pct: number) => void;
  onPreset: (type: 'wet' | 'dry' | 'bone_dry') => void;
  onReset: () => void;
}

export const DemoController: React.FC<DemoControllerProps> = ({
  currentMoisture,
  sensorOnline = false,
  onSetMoisture,
  onPreset,
  onReset,
}) => {
  const [showConfig, setShowConfig] = useState(false);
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
    <div className="bg-white rounded-2xl border border-stone-200/80 p-3 sm:p-3.5 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 mb-2 border-b border-stone-100 gap-1.5">
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-emerald-800 shrink-0" />
          <h3 className="text-xs sm:text-sm font-bold text-stone-900 tracking-tight font-serif">
            IoT Sensor Integration (Wokwi & ESP32)
          </h3>
        </div>

        <div className="flex items-center space-x-1.5 self-start sm:self-auto">
          {sensorOnline || serialConnected ? (
            <span className="inline-flex items-center space-x-1 text-[10.5px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-1" />
              Wokwi / Hardware Connected
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 text-[10.5px] font-semibold text-stone-500 bg-stone-100 px-2.5 py-0.5 rounded-full border border-stone-200">
              <span className="w-2 h-2 rounded-full bg-stone-400 mr-1" />
              Waiting for Wokwi Simulation
            </span>
          )}
        </div>
      </div>

      {/* Sensor Status & Live MQTT Instructions */}
      <div className="space-y-2">
        <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-2.5 sm:p-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-700">Kasalukuyang Antas mula sa Sensor:</span>
            <span className="font-mono text-xs font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-stone-200">
              {currentMoisture.toFixed(1)}% ({currentMoisture >= 60 ? 'LIGTAS' : currentMoisture >= 36 ? 'BANTAYAN' : 'KRITIKAL'})
            </span>
          </div>

          {/* Visual Bar Indicator (Read-only) */}
          <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                currentMoisture < 36 ? 'bg-red-500' : currentMoisture < 60 ? 'bg-amber-400' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(10, currentMoisture))}%` }}
            />
          </div>

          <p className="text-[11px] text-stone-500 leading-relaxed">
            🔒 <strong>Naka-lock sa IoT Telemetry:</strong> Ang antas ng tubig ay awtomatikong kontrolado ng simulated o pisikal na ESP32 via Wokwi MQTT / USB Serial.
          </p>
        </div>

        {/* Wokwi & MQTT Configuration Panel (Toggleable / Can be hidden) */}
        <div className="pt-1">
          <button
            onClick={() => setShowConfig(!showConfig)}
            className="flex items-center justify-between w-full px-3 py-2 bg-stone-100 hover:bg-stone-200/80 rounded-xl text-xs font-semibold text-stone-700 transition-colors cursor-pointer border border-stone-200"
          >
            <span className="flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-emerald-700" />
              <span>Wokwi MQTT Setup & ESP32 Code</span>
            </span>
            <span className="flex items-center text-[11px] text-stone-500 font-normal">
              {showConfig ? (
                <>
                  <span className="mr-1">Itago (Hide)</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span className="mr-1">Ipakita (Show config)</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </span>
          </button>
        </div>

        {showConfig && (
          <div className="bg-stone-900 text-stone-200 rounded-xl p-3.5 font-mono text-xs space-y-2 animate-in fade-in duration-200">
            <div className="flex items-center justify-between text-emerald-400 font-semibold font-sans">
              <span className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5" />
                <span>Wokwi MQTT Telemetry Config</span>
              </span>
            </div>

            <div className="bg-stone-950 p-2.5 rounded text-[11px] text-stone-300 space-y-1.5 border border-stone-800">
              <div className="flex justify-between items-center">
                <span className="text-stone-400">Broker:</span>
                <span className="text-emerald-400 font-bold">broker.hivemq.com:1883</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone-400">Topic:</span>
                <span className="text-amber-300 font-mono">sakahanda/c66bdcde/sensor</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone-400">Payload:</span>
                <span className="text-blue-300 font-mono">{'{"raw": 2855, "moisture": 70.0}'}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1 font-sans">
              <button
                onClick={copyWokwiMqttCode}
                className="text-xs bg-emerald-700 hover:bg-emerald-600 text-white font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                {copiedMqtt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedMqtt ? 'Na-kopya ang Wokwi Code!' : 'Kopyahin ang ESP32 Code'}</span>
              </button>

              {/* USB WebSerial Direct Connect Button for Hardware */}
              <button
                onClick={serialConnected ? handleDisconnectUsbSerial : handleConnectUsbSerial}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs ${
                  serialConnected
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700'
                }`}
              >
                <Usb className="w-3.5 h-3.5" />
                <span>{serialConnected ? 'Disconnect USB' : 'Connect Real USB ESP32'}</span>
              </button>
            </div>
          </div>
        )}

        {serialConnected && (
          <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-2 rounded-lg flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Aktibo ang direct USB reading mula sa nakasaksak na ESP32.</span>
          </div>
        )}

        {serialError && (
          <div className="text-[11px] text-red-700 bg-red-50 border border-red-200 p-2 rounded-lg flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
            <span>{serialError}</span>
          </div>
        )}
      </div>
    </div>
  );
};
