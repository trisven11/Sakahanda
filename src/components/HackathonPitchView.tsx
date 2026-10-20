import React, { useState } from 'react';
import { Award, BookOpen, Clock, ShieldCheck, Terminal, HelpCircle, Check, ChevronDown, ChevronUp } from 'lucide-react';

export const HackathonPitchView: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'pitch' | 'qa' | 'cs' | 'script'>('qa');
  const [openQaIndex, setOpenQaIndex] = useState<number | null>(0);

  const judgeQuestions = [
    {
      q: '1. Farmers cannot afford sensors, and rice fields have no Wi-Fi. How does this scale?',
      speaker: 'D1 (Dev Lead)',
      answer:
        'The sensor is not per farm! Every registered farmer gets advice from the free weather forecast and our water-balance model alone. The Municipal Agriculturist Office (MAO) runs one reference station per barangay to correct and ground the model. In production, that station runs on solar and transmits over GSM or LoRa. For the farmer, the cost is only the text messages: about ₱6 a season.',
    },
    {
      q: '2. How do you know the advice is right? Who validated it?',
      speaker: 'R1 (Research & Agronomy)',
      answer:
        'The equations come directly from FAO Irrigation and Drainage Paper 56, the global benchmark for crop water requirements, and the 15 cm threshold is IRRI’s Safe Alternate Wetting and Drying (AWD). Our pilot step with Morong MAO compares the model’s days-until-stress against farmers’ field water tubes along the Morong River basin and communal irrigation networks in Lagundi, Maybancal, and San Guillermo.',
    },
    {
      q: '3. How is this different from PhilRice Text Center, Rice Crop Manager, or PAGASA farm forecasts?',
      speaker: 'P3 (Q&A Captain)',
      answer:
        'PhilRice Text Center requires farmers to text questions first and is staffed weekdays 9-to-5. Rice Crop Manager requires technician interviews; an IRRI study found only 17% of farmers ever received recommendations. PAGASA forecasts are regional. SakaHanda automatically pushes plot-level water numbers. We aim to integrate into PhilRice’s existing gateway rather than compete.',
    },
    {
      q: '4. Why SMS instead of a mobile smartphone app?',
      speaker: 'P3 (Q&A Captain)',
      answer:
        'It works on any basic keypad phone with zero data load. Department of Agriculture surveys indicate the average Filipino farmer age is 60, and rural internet connectivity is notoriously weak. SMS guarantees 100% reach without requiring app downloads or data packages.',
    },
    {
      q: '5. What can a farmer actually do with this warning?',
      speaker: 'R1 (Impact)',
      answer:
        'It depends on their water source recorded at registration. Pump owners learn when pumping is truly needed, saving thousands in diesel. Rainfed farmers learn exactly how many days of soil moisture remain before severe stress. The MAO sees which barangays are turning red to prioritize localized DA emergency assistance.',
    },
    {
      q: '6. Won’t farmers get spammed and start ignoring the texts?',
      speaker: 'D2 (Engine)',
      answer:
        'Texts go out only when the alert level transitions (at most once every 12 hours unless escalated to KRITIKAL). Our mathematical hysteresis state machine prevents noisy or fluctuating sensor readings from triggering duplicate texts.',
    },
    {
      q: '7. What if the sensor is wrong or someone tampers with it?',
      speaker: 'D4 (IoT)',
      answer:
        'Each reading is the median of 15 ADC samples to eliminate noise spikes. Readings of 0 or 4095 represent a disconnected wire and are rejected. If the sensor diverges from the physical model past a tolerance threshold, it flags an MAO inspection instead of alerting farmers.',
    },
    {
      q: '8. What about data privacy and RA 10173?',
      speaker: 'R1 (Research)',
      answer:
        'We store only farmer name, mobile number, barangay, and plot water source. Explicit farmer consent is captured and timestamped during MAO registration complying with the Data Privacy Act of 2012 (RA 10173). Farmers can opt out at any time by texting STOP.',
    },
    {
      q: '9. What in the demo is real, and what is seeded/mocked?',
      speaker: 'D1 (Dev Lead)',
      answer:
        'Live: The sensor input, the Open-Meteo 10-day forecast, the FAO-56 water balance engine, the hysteresis state machine, the real-time WebSocket broadcast, and the SMS delivery queue. Seeded: Morong’s 8 official barangays, the sample farmer registry across active irrigation clusters (Maybangkal CIS, Barihan-Lagundi Solar Pump), and the El Niño advisory banner (because PAGASA has no public API).',
    },
    {
      q: '10. Who pays after the hackathon, and does it scale technically?',
      speaker: 'D1 & R1',
      answer:
        'Cost is ~₱5.60 per farmer per season (10 texts at Semaphore’s ₱0.56 rate) plus one reference station (~₱1,500) per barangay. Local Government Units (LGUs) have mandatory Local Disaster Risk Reduction and Management Funds (LDRRMF, 5% of IRA) that fund El Niño mitigation. Forecasts are batched per barangay rather than per farmer.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Pitch Header Banner */}
      <div className="bg-gradient-to-r from-stone-900 to-emerald-950 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Award className="w-4 h-4" />
          <span>T.I.P.A. Hackathon 2026 Presentation Companion</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
          SakaHanda Pitch & Defense Deck
        </h1>
        <p className="text-stone-300 text-sm sm:text-base mt-2 max-w-3xl leading-relaxed">
          "PAGASA tells the country that El Niño is coming. SakaHanda tells a farmer in Morong, Rizal that his palay has four days of water left, by text, on any phone."
        </p>

        {/* Quick Nav */}
        <div className="flex flex-wrap gap-2 mt-6">
          <button
            onClick={() => setActiveSection('qa')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSection === 'qa'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            10 Toughest Judge Questions
          </button>
          <button
            onClick={() => setActiveSection('cs')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSection === 'cs'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            CS Fundamentals & Formulas
          </button>
          <button
            onClick={() => setActiveSection('script')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSection === 'script'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            7-Minute Timed Script
          </button>
          <button
            onClick={() => setActiveSection('pitch')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSection === 'pitch'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            Scorecard & Strategy
          </button>
        </div>
      </div>

      {/* SECTION 1: 10 TOUGHEST JUDGE QUESTIONS */}
      {activeSection === 'qa' && (
        <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-stone-100 pb-3">
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-emerald-800" />
              The 10 Toughest Judge Questions & Proven Answers
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              From Section 8 of the Game Plan. Click any question to reveal the speaker and structured defense.
            </p>
          </div>

          <div className="space-y-3">
            {judgeQuestions.map((item, idx) => {
              const isOpen = openQaIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-lg border border-stone-200 overflow-hidden transition-all bg-stone-50/50"
                >
                  <button
                    onClick={() => setOpenQaIndex(isOpen ? null : idx)}
                    className="w-full text-left p-4 flex items-center justify-between text-xs sm:text-sm font-semibold text-stone-900 hover:bg-stone-100/70"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-stone-500 shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-stone-500 shrink-0 ml-2" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="p-4 pt-1 bg-white border-t border-stone-200 text-xs text-stone-700 space-y-2">
                      <div className="inline-block bg-emerald-100 text-emerald-900 text-[11px] font-semibold px-2 py-0.5 rounded">
                        Speaker: {item.speaker}
                      </div>
                      <p className="leading-relaxed font-sans text-stone-800">{item.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: CS FUNDAMENTALS */}
      {activeSection === 'cs' && (
        <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs space-y-6">
          <div className="border-b border-stone-100 pb-3">
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <Terminal className="w-5 h-5 text-emerald-800" />
              The 4 Computer Science & Engineering Pillars
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              "What’s the algorithm?" Pitch these four CS foundations. Each is real code in SakaHanda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Pillar 1 */}
            <div className="p-4 rounded-lg border border-stone-200 bg-stone-50 space-y-2">
              <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-800 text-white flex items-center justify-center text-xs">1</span>
                FAO-56 Water Balance Simulation
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Step-by-step daily root-zone soil water depletion simulation forward through the 10-day Open-Meteo forecast without artificial irrigation:
              </p>
              <div className="p-2.5 bg-stone-900 text-emerald-400 font-mono text-[11px] rounded leading-relaxed">
                D_{`{r,i}`} = D_{`{r,i-1}`} - (P_i - RO_i) + K_c · ET_{`{0,i}`}<br />
                TAW = 1000 · (θ_FC - θ_WP) · Z_r<br />
                RAW = p · TAW (stress threshold ~44 mm)
              </div>
              <p className="text-[11px] text-stone-500">
                Linear scan over forecast days computes exact integer "days until water stress".
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="p-4 rounded-lg border border-stone-200 bg-stone-50 space-y-2">
              <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-800 text-white flex items-center justify-center text-xs">2</span>
                Alert State Machine with Hysteresis
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Prevents flapping and spamming farmers with multiple texts when readings hover around threshold:
              </p>
              <ul className="text-xs text-stone-700 list-disc list-inside space-y-1">
                <li>Immediate escalation: ≤ 5 days → BANTAYAN, ≤ 2 days → KRITIKAL.</li>
                <li>De-escalation hysteresis: Requires clearing threshold by +1 day on 2 successive runs.</li>
                <li>Rate limiting: Maximum 1 SMS per plot per 12 hours unless escalating to KRITIKAL.</li>
              </ul>
            </div>

            {/* Pillar 3 */}
            <div className="p-4 rounded-lg border border-stone-200 bg-stone-50 space-y-2">
              <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-800 text-white flex items-center justify-center text-xs">3</span>
                Sensor Signal Processing & Calibration
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Hardware ADC reliability techniques implemented for live IoT hardware:
              </p>
              <ul className="text-xs text-stone-700 list-disc list-inside space-y-1">
                <li>15-sample ADC median filter to eliminate electromagnetic spikes.</li>
                <li>ADC1 pin selection on ESP32 (GPIO 34) because ADC2 shuts off when Wi-Fi activates.</li>
                <li>Loose wire detection: 0 or 4095 raw ADC values immediately rejected.</li>
                <li>Linear calibration from wet/dry calibration points into volumetric soil percentage.</li>
              </ul>
            </div>

            {/* Pillar 4 */}
            <div className="p-4 rounded-lg border border-stone-200 bg-stone-50 space-y-2">
              <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-800 text-white flex items-center justify-center text-xs">4</span>
                Transactional Outbox & Real-time WebSockets
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Guaranteed at-least-once SMS delivery and multi-device state synchronization:
              </p>
              <ul className="text-xs text-stone-700 list-disc list-inside space-y-1">
                <li>State broadcast over low-latency WebSockets connects MAO console, phones, and presenters.</li>
                <li>Transactional queue with unique constraint prevents duplicate advisories.</li>
                <li>Exponential backoff retry queue (5s, 10s, 20s) for SMS gateway worker.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: 7-MINUTE SCRIPT */}
      {activeSection === 'script' && (
        <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-stone-100 pb-3">
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-800" />
              7-Minute Timed Pitch & Live Demo Script
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Step-by-step choreography for the stage presentation (P1, P3, D1, D5, R1).
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                time: '0:00–0:40',
                speaker: 'P1',
                title: 'The Hook',
                desc: "In April, before El Niño had even formed, PAGASA already listed Rizal in a dry spell. Now PAGASA forecasts this El Niño turns very strong by December into mid-2027. Nothing tells a Morong farmer what that means for his plot.",
              },
              {
                time: '0:40–1:30',
                speaker: 'P1',
                title: 'The Problem',
                desc: 'The 2023–24 El Niño cost farmers ₱57.78B. DA warns rice output could drop 700,000 MT. Regional warnings never tell individual farmers when to act.',
              },
              {
                time: '1:30–2:00',
                speaker: 'P1',
                title: 'The Solution',
                desc: 'Read the one-line pitch: "PAGASA tells the country that El Niño is coming. SakaHanda tells a farmer in Morong, Rizal that his palay has four days of water left, by text, on any phone."',
              },
              {
                time: '2:00–2:45',
                speaker: 'D1',
                title: 'System Architecture',
                desc: 'Walk through the 4 components: ESP32 reference sensor, Open-Meteo forecast, water-balance engine, and transactional SMS gateway.',
              },
              {
                time: '2:45–4:15',
                speaker: 'P3 & D5',
                title: 'Live Stage Demo',
                desc: 'Show Santiago in Wet Cup (70%, LIGTAS). Register a farmer live. Move sensor to Dry Cup (50% or Bone Dry 35%). Watch chart drop, days fall to 2, level turn KRITIKAL, and map turn red.',
              },
              {
                time: '4:15–5:30',
                speaker: 'P3',
                title: 'The Text Arrives on Phone',
                desc: 'Farmer’s phone receives the SMS text in Filipino. Toggle English for judges. Honesty line: "Real soil takes days to dry, so we moved the sensor to show it in seconds. The forecast and text were live."',
              },
              {
                time: '5:30–7:00',
                speaker: 'R1 & P1',
                title: 'Impact & Close',
                desc: '₱5.60 per farmer per season funded via LGU calamity funds. Safe AWD cuts irrigation water use by 15–30%. Return to the farmer hook and close.',
              },
            ].map((s, idx) => (
              <div key={idx} className="p-3.5 rounded-lg border border-stone-200 bg-stone-50 flex items-start space-x-3 text-xs">
                <div className="font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-1 rounded shrink-0">
                  {s.time}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900 text-sm">{s.title}</span>
                    <span className="text-[11px] font-semibold text-stone-500">[{s.speaker}]</span>
                  </div>
                  <p className="text-stone-700 mt-1 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: SCORECARD & STRATEGY */}
      {activeSection === 'pitch' && (
        <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-stone-100 pb-3">
            <h2 className="text-lg font-bold text-stone-900">
              Hackathon Scorecard & Strategy
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Estimated 82/100 winning rubric breakdown.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
              <div className="text-xl font-black text-emerald-800">25 / 30</div>
              <div className="text-xs font-semibold text-stone-700 mt-1">SDG Integration</div>
              <p className="text-[10px] text-stone-500 mt-0.5">SDG 2, 13, 6</p>
            </div>
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
              <div className="text-xl font-black text-emerald-800">26 / 30</div>
              <div className="text-xs font-semibold text-stone-700 mt-1">Tech / Demo</div>
              <p className="text-[10px] text-stone-500 mt-0.5">Live loop + CS logic</p>
            </div>
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
              <div className="text-xl font-black text-emerald-800">15 / 20</div>
              <div className="text-xs font-semibold text-stone-700 mt-1">Innovation</div>
              <p className="text-[10px] text-stone-500 mt-0.5">Days-to-stress advice</p>
            </div>
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
              <div className="text-xl font-black text-emerald-800">16 / 20</div>
              <div className="text-xs font-semibold text-stone-700 mt-1">Pitch & Q&A</div>
              <p className="text-[10px] text-stone-500 mt-0.5">Defensible math</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
