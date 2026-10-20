import React, { useState, useEffect } from 'react';
import { useRealtimeState } from './hooks/useRealtimeState.ts';
import { Header } from './components/Header.tsx';
import { PAGASABanner } from './components/PAGASABanner.tsx';
import { SummaryMetrics } from './components/SummaryMetrics.tsx';
import { BarangayRiskMap } from './components/BarangayRiskMap.tsx';
import { ReferenceStationCard } from './components/ReferenceStationCard.tsx';
import { SensorReadingsChart } from './components/SensorReadingsChart.tsx';
import { ForecastStrip } from './components/ForecastStrip.tsx';
import { DemoController } from './components/DemoController.tsx';
import { SMSOutbox } from './components/SMSOutbox.tsx';
import { FarmerPhoneWidget } from './components/FarmerPhoneWidget.tsx';
import { RegisterFarmerView } from './components/RegisterFarmerView.tsx';
import { FullFarmerPhoneView } from './components/FullFarmerPhoneView.tsx';
import { HackathonPitchView } from './components/HackathonPitchView.tsx';
import { StageRemoteController } from './components/StageRemoteController.tsx';
import { MultiplayerModal } from './components/MultiplayerModal.tsx';
import { AlertToast } from './components/AlertToast.tsx';
import { AlertHistoryLog } from './components/AlertHistoryLog.tsx';
import { LiveSmsModal } from './components/LiveSmsModal.tsx';
import { MobileBottomNav } from './components/MobileBottomNav.tsx';

export default function App() {
  const {
    state,
    connected,
    soundEnabled,
    setSoundEnabled,
    setSensor,
    triggerPreset,
    resetDemo,
    registerFarmer,
    sendFarmerReply,
  } = useRealtimeState();

  const [activeTab, setActiveTab] = useState<'overview' | 'register' | 'phone' | 'pitch'>('overview');
  const [selectedBarangayCode, setSelectedBarangayCode] = useState('045809005');
  const [multiplayerModalOpen, setMultiplayerModalOpen] = useState(false);
  const [alertHistoryOpen, setAlertHistoryOpen] = useState(false);
  const [liveSmsModalOpen, setLiveSmsModalOpen] = useState(false);
  const [standaloneView, setStandaloneView] = useState<'phone' | 'controller' | null>(null);

  // Keep the selected barangay valid against the current Morong barangay list
  useEffect(() => {
    if (state.barangays.length > 0 && !state.barangays.some((b) => b.psgcCode === selectedBarangayCode)) {
      setSelectedBarangayCode(state.barangays[0].psgcCode);
    }
  }, [state.barangays, selectedBarangayCode]);

  // Check URL query parameters for standalone presentation views
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');
    if (view === 'phone') {
      setStandaloneView('phone');
    } else if (view === 'controller') {
      setStandaloneView('controller');
    }
  }, []);

  // Filter messages for San Guillermo / active preview
  const outboxMessages = state.smsOutbox;

  // Selected barangay info
  const selectedBarangay =
    state.barangays.find((b) => b.psgcCode === selectedBarangayCode) || state.barangays[0];
  const selectedFarmerCount = state.farmers.filter(
    (f) =>
      f.barangayCode === selectedBarangay.psgcCode ||
      f.barangayName.toLowerCase() === selectedBarangay.name.toLowerCase()
  ).length;

  // Render standalone views if requested via URL
  if (standaloneView === 'phone') {
    return (
      <div className="min-h-screen bg-stone-200 py-6">
        <FullFarmerPhoneView
          messages={outboxMessages}
          farmerReplies={state.farmerReplies}
          onSendReply={sendFarmerReply}
          onBackToOverview={() => setStandaloneView(null)}
        />
      </div>
    );
  }

  if (standaloneView === 'controller') {
    return (
      <div className="min-h-screen bg-stone-100 py-6">
        <StageRemoteController
          station={state.station}
          onSetMoisture={setSensor}
          onPreset={triggerPreset}
          onReset={resetDemo}
          onSwitchToOverview={() => setStandaloneView(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col font-sans selection:bg-emerald-200 selection:text-emerald-950">
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        connected={connected}
        clientCount={state.activeClientsCount}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onOpenMultiplayerModal={() => setMultiplayerModalOpen(true)}
        onOpenAlertHistory={() => setAlertHistoryOpen(true)}
        alertHistoryCount={state.alertHistory?.length || 0}
        onOpenLiveSmsModal={() => setLiveSmsModalOpen(true)}
        currentTown={state.currentTown}
      />

      {/* Real-time Visual Alert Toast for High-Risk Zones (Non-blocking, bottom on mobile) */}
      <AlertToast
        latestAlert={state.alertHistory?.[0] || null}
        onOpenHistory={() => setAlertHistoryOpen(true)}
      />

      {/* Main Body with bottom padding for mobile navigation */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-5 pb-24 md:pb-8 space-y-4 sm:space-y-5">
        {/* TAB 1: OVERVIEW (Command Center) */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* PAGASA El Niño Top Advisory Banner */}
            <PAGASABanner />

            {/* 4 Summary Metric Cards */}
            <SummaryMetrics
              barangays={state.barangays}
              farmers={state.farmers}
              smsOutbox={state.smsOutbox}
            />

            {/* Responsive 3-Column Core Grid (Mobile-first prioritized order) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Center Column on Desktop -> FIRST on Mobile! (Reference Station & Controls) */}
              <div className="lg:col-span-5 space-y-4 order-1 lg:order-2">
                {/* Reference Station Card (Hero Gauge) */}
                <ReferenceStationCard
                  station={state.station}
                  farmerCount={selectedFarmerCount}
                  sensorBarangayName={state.currentTown?.sensorBarangayName}
                  sensorId={state.currentTown?.sensorId}
                />

                {/* 3 Vital Points Quick Controller (Full Manual Control) */}
                <DemoController
                  currentMoisture={state.station.moisturePct}
                  onSetMoisture={setSensor}
                  onPreset={triggerPreset}
                  onReset={resetDemo}
                />

                {/* 10-day Open-Meteo Forecast Strip */}
                <ForecastStrip forecast={state.forecast} />

                {/* Sensor Readings Bar Chart */}
                <SensorReadingsChart
                  readings={state.sensorHistory}
                  currentMoisture={state.station.moisturePct}
                />
              </div>

              {/* Left Column on Desktop -> SECOND on Mobile (Barangay Risk Map) */}
              <div className="lg:col-span-3 order-2 lg:order-1">
                <BarangayRiskMap
                  barangays={state.barangays}
                  farmers={state.farmers}
                  selectedBarangayCode={selectedBarangayCode}
                  onSelectBarangay={setSelectedBarangayCode}
                  currentTown={state.currentTown}
                />
              </div>

              {/* Right Column on Desktop -> THIRD on Mobile (SMS Outbox & Farmer Phone) */}
              <div className="lg:col-span-4 space-y-4 order-3 lg:order-3">
                {/* Farmer's Phone Interactive Preview */}
                <FarmerPhoneWidget
                  messages={state.smsOutbox}
                  onOpenFullScreen={() => setActiveTab('phone')}
                  onSendReply={sendFarmerReply}
                  currentTown={state.currentTown}
                />

                {/* SMS Outbox Feed */}
                <SMSOutbox messages={state.smsOutbox} />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REGISTER A FARMER */}
        {activeTab === 'register' && (
          <RegisterFarmerView
            barangays={state.barangays}
            farmers={state.farmers}
            onRegisterFarmer={registerFarmer}
            onCancel={() => setActiveTab('overview')}
            currentTown={state.currentTown}
          />
        )}

        {/* TAB 3: FARMER'S PHONE (Full Keypad Phone View) */}
        {activeTab === 'phone' && (
          <FullFarmerPhoneView
            messages={outboxMessages}
            farmerReplies={state.farmerReplies}
            onSendReply={sendFarmerReply}
            onBackToOverview={() => setActiveTab('overview')}
            currentTown={state.currentTown}
          />
        )}

        {/* TAB 4: HACKATHON PITCH & Q&A APPENDIX */}
        {activeTab === 'pitch' && <HackathonPitchView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white/80 py-4 mb-14 md:mb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-stone-500 space-y-1">
          <p>
            SakaHanda · Agricultural Water Stress Early Warning System · {state.currentTown?.maoOffice || 'Municipal Agriculturist Office (MAO), Bayan ng Morong, Rizal'}
          </p>
          <p className="text-[11px] text-stone-400">
            Open-Meteo FAO-56 Evapotranspiration · IRRI / PhilRice Alternate Wetting & Drying (AWD) · PSA PSGC Geographic Codes
          </p>
        </div>
      </footer>

      {/* Mobile Ergonomic Bottom Navigation Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        unreadCount={state.smsOutbox?.length || 0}
      />

      {/* Real-Phone SMS Configuration Modal */}
      <LiveSmsModal
        isOpen={liveSmsModalOpen}
        onClose={() => setLiveSmsModalOpen(false)}
      />

      {/* Real-time Multiplayer & Live Demo Modal */}
      <MultiplayerModal
        isOpen={multiplayerModalOpen}
        onClose={() => setMultiplayerModalOpen(false)}
        clientCount={state.activeClientsCount}
        connected={connected}
      />

      {/* Alert History & High-Risk Event Log Drawer / Modal */}
      <AlertHistoryLog
        isOpen={alertHistoryOpen}
        onClose={() => setAlertHistoryOpen(false)}
        history={state.alertHistory || []}
      />
    </div>
  );
}
