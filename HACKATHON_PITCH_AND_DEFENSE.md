# 🌾 SakaHanda: Hackathon Master Gameplan & Pitch Companion
**Theme:** T.I.P.A. Hackathon 2026 · Agricultural Resilience & Climate Defense  
**Focus Area:** Bayan ng Morong, Rizal (Morong River Basin & NIA Irrigation Systems)  
**Target Solution:** Plot-Level Agricultural Water Stress Advisory via Low-Cost ESP32/Wokwi & Keypad SMS

---

## 🧭 Executive Summary & The "One-Liner"
> *"Sinasabi ng PAGASA sa buong bansa na may El Niño. Pero hindi sinasabi ng PAGASA kay Mang Juan sa Morong, Rizal kung ilang araw na lang ang itatagal ng tubig sa palay niya. Ang **SakaHanda** ang nagbibigay ng sagot na iyon—diretso sa keypad phone niya sa pamamagitan ng libreng text, kahit walang internet."*

---

## 👥 Team Roles & Choreography (Who Speaks When)
* **P1 (Pitch Lead / Storyteller):** Binubuksan ang pitch gamit ang matinding problema at emosyon ng magsasaka sa Rizal; nagko-close ng presentation.
* **D1 (Tech Lead / Architect):** Nagpapaliwanag kung paano nag-uusap ang Wokwi, server, at algorithm nang hindi nagiging masyadong robotic.
* **P3 (Demo Master / Q&A Captain):** Hawak ang Wokwi potentiometer at nagpapakita ng live SMS alert sa telepono.
* **R1 (Agronomy & Policy Defense):** Sumasagot sa mga tanong ukol sa PhilRice, IRRI AWD, LGU Calamity funds, at ROI.

---

## ⏱️ The 7-Minute Winning Pitch Script (Natural & Humanized)

### 1. The Hook: "The Disconnect" (0:00 – 0:45)
**Speaker: P1**
> "Noong Abril pa lang, bago pa man opisyal na magsimula ang tag-init, inilista na ng PAGASA ang lalawigan ng Rizal sa ilalim ng Dry Spell. Ngayon, nagbabala na naman ang ahensya na may paparating na matinding El Niño.
> 
> Pero itanong natin: Ano ang magagawa ng isang pangkaraniwang magsasaka sa Morong kapag narinig niya sa balita ang salitang 'El Niño'? Wala. Kasi hindi sinasabi ng balita kung kailan matutuyo ang sakahan niya sa Sitio Pulong Kumanoy o Sitio Tanza. Ang ending? Hulaan. Magbobomba ng diesel kahit basa pa ang lupa, o mahuhuli sa pagpapatubig hanggang sa mapeste at mamatay ang pananim."

---

### 2. The Problem: "The Cost of Guesswork" (0:45 – 1:30)
**Speaker: P1**
> "Noong nakaraang 2023–2024 El Niño, mahigit ₱57 Bilyon ang nawala sa sektor ng agrikultura sa bansa. Ayon sa Department of Agriculture, nanganganib na mabawasan ng 700,000 metric tons ang ani ng bigas. 
> 
> Bakit? Kasi 60 taong gulang na ang karaniwang magsasakang Pilipino. Walang mamahaling smartphone, walang mobile data sa gitna ng palayan, at hindi sila magda-download ng kumplikadong mobile app. Kailangan nila ng impormasyong **simple, maagap, at abot-kamay**."

---

### 3. The Solution: SakaHanda (1:30 – 2:15)
**Speaker: P1**
> "Ito ang **SakaHanda**. Isang sistema na nag-uugnay sa Municipal Agriculturist Office (MAO) ng Morong at sa mismong mga magsasaka. 
> 
> Sa pamamagitan ng isang reference IoT station at siyentipikong water-balance computation, hindi lang natin binabantayan ang ulan—sinusukat natin ang natitirang tubig sa ugat ng palay. At ang payo? Ipinapadala natin bilang regular na text message sa Tagalog o Ilocano sa pinakasimpleng keypad phone."

---

### 4. How It Works: Simple Tech Architecture (2:15 – 3:00)
**Speaker: D1**
> "Paano natin ito ginawa nang hindi pinagagastos ang magsasaka?
> 
> Una, hindi kailangang bumili ng sensor ang bawat magsasaka. Ang MAO Morong ay naglalagay lamang ng **isang reference station gamit ang ESP32** sa strategic irrigation cluster—tulad ng Barihan-Lagundi Solar Pump o Maybangkal CIS.
> 
> Pangalawa, kinukuha ng ating server ang live 10-day weather forecast mula sa Open-Meteo para sa coordinates ng Morong. 
> 
> Pangatlo, pinatatakbo natin ang **FAO-56 Water Balance model** kasama ang **IRRI Safe AWD (Alternate Wetting and Drying)** guidelines. Dito natin nakukuha ang eksaktong bilang: *'May 4 na araw ka pa bago mag-water stress ang iyong palay.'*"

---

### 5. Live Wokwi Simulation Demo (3:00 – 4:45)
**Speaker: P3 & D1**
*(P3 shares the screen showing SakaHanda Dashboard & Wokwi Simulator side-by-side)*

> **P3:** *"Ngayon, panoorin natin ang totoong senaryo. Sa screen, makikita ninyo ang ating live command center sa Morong, Rizal. Kasalukuyang LIGTAS ang estado ng sakahan dahil may 70% moisture ang lupa."*
> 
> **P3:** *(Iikot ang potentiometer sa Wokwi pababa patungong 48%)*  
> *"Isipin natin: Hindi umulan sa Morong ng 3 araw. Sa ating Wokwi ESP32, bumababa ang lebel ng tubig sa ilalim ng lupa. Panoorin ninyo ang SakaHanda dashboard—agad nitong binago ang status patungong **BANTAYAN**."*
> 
> **P3:** *(Iikot pa ang Wokwi patungong 28%)*  
> *"Pumasok ang matinding init. Umabot sa 28% ang moisture. Kritikal na ito! Awtomatikong nag-trigger ang ating alert engine: nagbago ang kulay ng mapa ng Morong, at tingnan ninyo ang Outbox—agad na nagpadala ang system ng text message kay Tatay Roger sa Lagundi:  
> **'SakaHanda Morong: KRITIKAL! May 2 araw na lang bago mag-water stress ang palay. Kung may sariling bomba, magpatubig na agad.'**"*
> 
> **D1 (Honesty Line):** *"Sa totoong sakahan, inaabot ng ilang araw bago matuyo ang lupa. Pero dahil sa ating Wokwi IoT bridge, naipapakita natin ang real-time response ng advisory engine sa loob lamang ng ilang segundo."*

---

### 6. Impact, Cost, & Scalability (4:45 – 6:00)
**Speaker: R1**
> "Gaano ito kamura at paano ito tatagal pagkatapos ng hackathon?
> 
> 1. **Gastos:** Ang isang reference sensor tube gamit ang ESP32 ay nagkakahalaga lamang ng humigit-kumulang ₱1,500. Ang SMS advisories ay nagkakahalaga lamang ng **₱5.60 kada magsasaka sa buong anim na buwang taniman**.
> 2. **Sino ang magbabayad?** Hindi ang magsasaka. Ang mga LGU ay may mandato sa ilalim ng batas na maglaan ng 5% ng kanilang pondo para sa Local Disaster Risk Reduction and Management Fund (LDRRMF). Ang SakaHanda ay pasok sa kanilang El Niño Mitigation & Food Security program.
> 3. **Tipid sa Tubig:** Ayon sa pag-aaral ng PhilRice at IRRI, ang pagsunod sa Safe AWD ay nakakabawas ng 15% hanggang 30% sa konsumo ng tubig at diesel sa patubig nang hindi nababawasan ang ani."

---

### 7. The Close (6:00 – 7:00)
**Speaker: P1**
> "Ang tunay na teknolohiya para sa bayan ay hindi yung pinipilit ang magsasaka na mag-adjust sa high-tech na gamit. Ang tunay na inobasyon ay yung kumukuha ng pinaka-abanteng satellite forecast at IoT data, at inihahatid ito sa paraang naiintindihan ng isang 60-anyos na magsasaka sa kanyang 15-taong-gulang na cellphone.
> 
> Sa harap ng El Niño, hindi natin mapipigilan ang paghinto ng ulan. Pero kaya nating pigilan ang pagkagutom.
> 
> Kami ang SakaHanda: Handa ang Lupa, Ligtas ang Ani. Maraming salamat po!"

---

## 🛡️ The 10 Toughest Judge Questions & Proven Answers

### Q1: "Hindi kaya ng magsasaka ang sensor, at walang Wi-Fi sa palayan. Paano ito gagana sa totoong buhay?"
* **Sino ang sasagot:** D1 (Tech Lead)
* **Humanized Answer:**
  > "Maraming salamat po sa tanong. Nais po naming linawin na **hindi po bawat magsasaka ay may sensor**. 
  > Ang Municipal Agriculture Office (MAO) lamang ang naglalagay ng iisang Reference Station kada barangay o irigasyon cluster. Sa produksyon, ang estasyong ito ay solar-powered at gumagamit ng GSM SIM card o LoRa para magbato ng datos. 
  > Ang lahat ng 100 o 200 magsasaka sa barangay na iyon ay nakakatanggap ng payo base sa libreng weather forecast at mathematical water model ng reference station na iyon. Ang tanging kailangan ng magsasaka ay ang kanyang ordinaryong cellphone."

---

### Q2: "Pano niyo nalaman na tama ang payo ninyo? Sinong nag-validate ng formula ninyo?"
* **Sino ang sasagot:** R1 (Agronomy & Research)
* **Humanized Answer:**
  > "Hindi po kami gumawa ng sarili naming hula. Ang ginagamit naming formula ay ang **FAO Irrigation and Drainage Paper 56**, na siyang pandaigdigang pamantayan sa crop water requirements at evapotranspiration. 
  > Ang batayan naman ng 15 sentimetrong lalim bago mag-stress ang palay ay mula sa napatunayang **Safe AWD (Alternate Wetting and Drying)** technology ng **IRRI (International Rice Research Institute)** at **PhilRice**. Ang layunin po ng aming pilot sa Morong MAO ay i-calibrate ang model na ito laban sa mga tradisyunal na observation tubes ng mga magsasaka sa Lagundi at Maybancal."

---

### Q3: "Bakit hindi na lang mobile app? Bakit SMS pa?"
* **Sino ang sasagot:** P1 o P3
* **Humanized Answer:**
  > "Simple lang po: Dahil kung mobile app po ito, 80% ng mga magsasaka sa Morong ay hindi ito magagamit. 
  > Ayon po sa Department of Agriculture, nasa 58 hanggang 60 taong gulang ang karaniwang magsasakang Pilipino. Marami sa kanila ay keypad phone pa rin ang gamit, at kapag nasa gitna sila ng linang, mahina o walang 4G signal. 
  > Ang SMS ay may 100% device compatibility, hindi nangangailangan ng data load, at siguradong mababasa ng magsasaka saan man siya naroroon."

---

### Q4: "Paano ito naiiba sa PhilRice Text Center o mga existing government SMS hotlines?"
* **Sino ang sasagot:** P3 (Q&A Captain)
* **Humanized Answer:**
  > "Ang PhilRice Text Center po ay isang **reactive hotline**—ibig sabihin, kailangang mag-isip at mag-text muna ang magsasaka para magtanong, at karaniwang may pasok lang tuwing office hours (9 AM to 5 PM). 
  > Ang SakaHanda naman po ay **proactive and automated**. Hindi na kailangang manghula ng magsasaka. Ang system mismo ang magpapadala ng babala kapag nakita sa sensor at forecast na 3 araw na lang ang tubig niya. Hindi kami kalaban ng PhilRice; sa katunayan, ang SakaHanda ay dinisenyo para madaling maikabit sa existing SMS infrastructure ng DA at PhilRice."

---

### Q5: "Ano naman ang magagawa ng magsasaka kapag natanggap niya ang babalang KRITIKAL?"
* **Sino ang sasagot:** R1 (Impact)
* **Humanized Answer:**
  > "Depende po sa kanyang water source na itinala natin noong nagpatala siya:
  > 1. Para sa mga may **sariling water pump**, alam nila kung kailan lang dapat magbomba. Hindi sila magsasayang ng ₱300 hanggang ₱500 na krudo kung sapat pa ang tubig sa ilalim ng lupa.
  > 2. Para sa mga **rainfed plots**, nabibigyan sila ng lead time para maghanda o mag-request ng emergency irrigation sa kanilang Irrigators Association.
  > 3. Sa panig naman ng **MAO Morong**, nakikita nila sa dashboard kung aling barangay ang unang namumula, kaya alam nila kung saan unang ipapadala ang solar pumps o water rations ng munisipyo."

---

### Q6: "Hindi ba ma-i-spam ang magsasaka at balewalain lang ang mga text kung paulit-ulit?"
* **Sino ang sasagot:** D1 (Engine & Algorithms)
* **Humanized Answer:**
  > "Inisip po namin yan kaya nilagyan namin ito ng **Hysteresis State Machine** at **Rate Limiting**. 
  > Hindi nagpapadala ng text ang system tuwing gagalaw ang sensor. Nagte-text lamang ito kapag nagbago ang antas (halimbawa, mula LIGTAS patungong BANTAYAN o KRITIKAL), at nililimitahan natin ito sa maximum na isang advisory kada 12 oras. 
  > May tolerance din ang formula para kung bahagyang mag-fluctuate ang reading, hindi magkakaroon ng paulit-ulit na notification."

---

### Q7: "Pano kung may magnakaw o masira ang sensor sa gitna ng bukid?"
* **Sino ang sasagot:** D1 (IoT Architecture)
* **Humanized Answer:**
  > "Ang sensor po ay nakabaon sa loob ng isang locked observation tube sa lupa, at ang electronics ay nasa isang weatherproof casing na may tamper sensor. 
  > Sa software side naman po, may **Signal Validation**: kung may loose wire o tinanggal ang sensor, ang reading ay magiging 0 o 4095. Agad itong itatapon ng system at magpapadala ng alert sa dashboard ng MAO na 'Sensor Disconnected' sa halip na magpadala ng maling babala sa magsasaka. Bukod dito, patuloy pa ring gagana ang forecast model kahit pansamantalang offline ang sensor."

---

### Q8: "Paano ang Data Privacy ng mga magsasaka (RA 10173)?"
* **Sino ang sasagot:** R1 (Policy)
* **Humanized Answer:**
  > "Sumusunod po kami sa Data Privacy Act ng 2012. 
  > Apat na datos lamang ang iniipon ng system: Pangalan, Mobile Number, Barangay, at Uri ng Patubig. Mayroon po itong malinaw na timestamped digital consent sa dashboard sa oras ng pagpapatala. At kung ayaw na pong makatanggap ng advisory ng magsasaka, kailangan lang niyang mag-reply ng salitang **STOP** upang awtomatikong ma-opt out ang kanyang numero."

---

### Q9: "Ano sa ipinakita ninyo ang totoong gumagana at ano ang mocked o demo lang?"
* **Sino ang sasagot:** D1 (Dev Lead)
* **Humanized Answer:**
  > "Gusto po naming maging 100% tapat sa mga hurado:
  > - **100% Live:** Ang ESP32 Wokwi MQTT telemetry, ang live 10-day Open-Meteo weather API ng Morong, ang mathematical FAO-56 soil depletion computation, ang WebSocket real-time sync, at ang automated SMS outbox queue.
  > - **Mocked/Seeded:** Ang listahan ng mga magsasaka sa 8 barangay ng Morong (para sa privacy ng mga tunay na residente), at ang PAGASA advisory banner dahil wala pong bukas na public JSON API ang PAGASA sa kasalukuyan."

---

### Q10: "Sino ang magpopondo nito kapag natapos na ang hackathon?"
* **Sino ang sasagot:** R1 o P1
* **Humanized Answer:**
  > "Napakaliit po ng operating cost nito. Ang pagpapadala ng SMS ay nagkakahalaga lamang ng humigit-kumulang ₱0.50 kada text sa pamamagitan ng local bulk SMS gateways (tulad ng Semaphore). Sa isang season ng palay, humigit-kumulang ₱5 hanggang ₱6 lang ang magagastos kada magsasaka. 
  > Ang bawat munisipyo sa Pilipinas, kabilang ang Bayan ng Morong, ay mayroong nakalaang **Quick Response Fund at Local Disaster Risk Reduction Fund (LDRRMF)** na 5% ng kanilang taunang pondo. Dito po direktang maipapasok ang operating budget ng SakaHanda bilang bahagi ng kanilang El Niño Action Plan."

---

## 💻 The 4 Computer Science Pillars (For Technical Judges)

Kung may technical judge na magtanong: *"What is the actual computer science here?"*, ito ang apat na sandata ninyo:

1. **FAO-56 Soil Water Balance Simulation Engine:**
   - Real-time numerical discretization ng daily root-zone soil water balance:
     $$D_{r,i} = D_{r,i-1} - (P_i - RO_i) + K_c \cdot ET_{0,i}$$
   - Nagpapatakbo ng forward projection sa 10-araw na Open-Meteo forecast upang matukoy ang eksaktong araw kung kailan aabot ang lupa sa Readily Available Water (RAW) stress threshold.
2. **Hysteresis Finite State Machine (FSM):**
   - Pagpapatupad ng transition logic upang maiwasan ang sensor signal fluttering:
     - *Escalation:* Agad-agad kapag $\le 2$ days (KRITIKAL).
     - *De-escalation:* Nangangailangan ng 2 magkasunod na confirmation runs na lampas sa threshold bago magbaba ng alert level.
3. **IoT Signal Processing & Telemetry Pipeline:**
   - 15-sample median filter sa ADC readings para sa elimination ng electromagnetic noise mula sa pump motors.
   - Fault-tolerant loose wire detection (0 ADC o 4095 ADC filtering).
   - Asynchronous MQTT Pub/Sub bridge gamit ang HiveMQ broker.
4. **Transactional Outbox & Resilient Delivery Pattern:**
   - Paggamit ng transactional queue pattern para sa SMS dispatcher na may exponential backoff retries para masigurong walang mensaheng mawawala kahit pansamantalang mawalan ng signal ang SMS gateway.

---

## 🎯 Final Tips para sa Team Practice
1. **Huwag magbasa ng slides:** Ikwento ninyo ito tulad ng pakikipag-usap sa isang kaibigan o opisyal ng barangay.
2. **Focus sa timing:** Sanayin ang 7-minute limit. Dapat sa ika-3 minuto ay nasa live demo na kayo gamit ang Wokwi potentiometer.
3. **Panoorin ang reaction ng judges:** Kapag nakita ninyong tumango ang hurado sa *One-Liner Hook*, nasa inyo na ang momentum ng laban!
