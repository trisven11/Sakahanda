# SakaHanda: Plot-Level Water Stress Early Warning System
> **"Handa ang Lupa, Ligtas ang Ani"**  
> Municipal Agriculture Office (MAO) | Municipality of Morong, Province of Rizal

---

## 🌾 System Overview

**SakaHanda** is an IoT-assisted, plot-level water stress early warning system designed specifically for smallholder rice farmers in **Morong, Rizal**. 

While regional meteorological bulletins from PAGASA issue broad provincial advisories (e.g., *"CALABARZON Dry Spell"*), they lack the spatial and soil granularity needed by individual farmers. A farmer in **Sitio Pulong Kumanoy** or the **Barihan-Lagundi Solar Pump** cluster cannot determine from macro-news when their specific paddy will run out of rootzone moisture. Driven by anxiety and the appearance of cracked surface soil, farmers often burn ₱300–₱500 per panic-pumping session on diesel fuel—even when rootwater is still fully adequate.

Furthermore, the average Filipino farmer is **60 years old** and carries a basic 2G/3G keypad phone with zero mobile data load in remote rice paddies. High-tech smartphone apps with complex interfaces fail to reach them.

SakaHanda bridges this critical gap:
1. **Captures local hydrological conditions** via solar-powered ESP32 reference stations installed at communal irrigation clusters.
2. **Computes rootzone depletion** using Open-Meteo 10-day meteorological forecasts and the scientific **FAO-56 Penman-Monteith / IRRI Safe Alternate Wetting & Drying (AWD)** water balance engine.
3. **Pushes precise, actionable countdowns** (e.g., *"May 4 na araw ka pa bago mag-water stress ang palay."*) in plain Tagalog directly to farmers' basic keypad phones via free SMS.

---

## 🚀 Key Features

* **Plot-Level Countdown Intelligence:** Translates satellite weather and local telemetry into definite days remaining before crop stress instead of vague probability percentages.
* **100% Free SMS on Basic Keypad Phones:** Zero smartphone, zero mobile app download, and zero data balance required for the farmer.
* **Morong MAO Command Console:** Live GIS risk dashboard monitoring all 8 official barangays (*San Jose, San Pedro, San Juan, Maybancal, Bombongan, Lagundi, CCL, San Guillermo*).
* **3-Tier Risk Escalation:**
  * 🟢 **LIGTAS** (`> 5 days` remaining): Moisture adequate; no pumping needed.
  * 🟡 **BANTAYAN** (`3 – 5 days` remaining): Monitor canals; prepare irrigation schedule.
  * 🔴 **KRITIKAL** (`≤ 2 days` remaining): Immediate water stress threshold reached; dispatch irrigation / pump activation.
* **Mathematical Hysteresis Debouncing:** Prevents noisy sensor readings or fluctuating boundary moisture from triggering duplicate text spam.
* **Frugal & Sustainable Public Model:** ₱1,500 reference station hardware Capex (covers 100+ surrounding farmers) and ₱5.60 SMS cost per farmer per crop season, funded sustainably through Morong LGU's 5% LDRRMF Calamity Budget.

---

## 🛠 System Architecture & Tech Stack

```
[ ESP32 IoT Field Tube ] (Barihan-Lagundi Solar Cluster)
         │  MQTT Telemetry (HiveMQ QoS 1)
         ▼
[ Node.js Agronomic Engine ] ◄─── [ Open-Meteo 10-Day Forecast API ]
         │  FAO-56 Penman-Monteith + IRRI Safe AWD Math
         │  Hysteresis State Machine (LIGTAS / BANTAYAN / KRITIKAL)
         ├───────────────────────────────────────────┐
         ▼ WebSocket                                 ▼ HTTPS Payload
[ Morong MAO Command Console ]             [ SMS Dispatch Pipeline ]
  React 18 + TypeScript + Tailwind             (Semaphore Gateway API target)
  Live 8-Barangay Risk Map                   Standard GSM 2G/3G Cellular Push
                                                     │
                                                     ▼
                                          [ Farmer's Keypad Phone ]
                                            "May 4 na araw ka pa..."
```

| Layer | Technology | Role & Implementation |
| :--- | :--- | :--- |
| **IoT & Field Hardware** | **ESP32 MCU** (C++/Arduino) | 32-bit controller, solar-powered (TP4056 + LiFePO4), 15-sample median filter on ADC1 GPIO 34, loose-wire detection (0/4095). |
| **Ground Sensors** | **Capacitive Soil Probe v1.2** | Corrosion-resistant sensor inside an IRRI perforated field water tube at $-15\text{ cm}$ root depth. |
| **Cloud Telemetry** | **HiveMQ MQTT & WebSockets** | Lightweight pub/sub messaging (QoS 1) and sub-second live state synchronization to the command dashboard. |
| **Agronomic Engine** | **Node.js / TypeScript** | Solves daily water balance: $D_i = D_{i-1} + ET_c - P_{\text{eff}} - I$ with IRRI Safe AWD depletion threshold ($p = 0.20$). |
| **Weather Forecasts** | **Open-Meteo API** | 10-day hourly meteorological forecast (solar radiation, temperature, relative humidity, wind speed, precipitation). |
| **SMS Delivery Pipeline** | **Semaphore SMS Gateway** | Automated queue with exponential backoff retry; dispatches localized Tagalog alerts to Globe, Smart, and DITO networks. |
| **Municipal Console** | **React 18, Vite, Tailwind CSS** | Real-time command dashboard, interactive vector SVG cartography, and farmer alert audit trail for Morong MAO. |

---

## 🔬 Scientific Validation & Agronomic Return

* **FAO-56 Penman-Monteith Benchmark:** The international standard for calculating reference crop evapotranspiration ($ET_0$).
* **IRRI / PhilRice Safe Alternate Wetting & Drying (AWD):** Validated threshold confirming that allowing ponded water to drop to $-15\text{ cm}$ below soil surface maintains full grain yield while reducing irrigation water and pumping fuel by **15% to 30%**.
* **Environmental Impact:** Decreases field methane emissions by **30% to 50%** compared to continuous flooding.

---

## 🏛 Institutional Governance & Data Privacy

* **LGU Calamity Funding (RA 10121):** Funded under the mandatory 5% Local Disaster Risk Reduction and Management Fund (LDRRMF) for El Niño agricultural mitigation.
* **Data Privacy Act of 2012 (RA 10173):** Only stores farmer name, contact number, barangay, and plot water source. Explicit farmer consent is timestamped during MAO registration. Farmers can opt out at any time by texting `STOP`.

---

## 💻 Running the Dashboard Locally

### Prerequisites
* **Node.js** (v18 or higher recommended)
* **npm**

### Quick Start
```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build
```

---

## 📄 Presentation Resources
* **Interactive Pitch Deck (Web):** [sakahanda_pitch_deck.html](./sakahanda_pitch_deck.html) *(Includes presenter cues and print-to-PDF export)*
* **PowerPoint Deck (.pptx):** [SakaHanda_Pitch_Deck.pptx](./SakaHanda_Pitch_Deck.pptx) *(Native 16:9 widescreen presentation with embedded presenter notes)*

---

*Developed for the Morong Municipal Agriculture Office | T.I.P.A. Hackathon 2026*
