import React, { useState, useEffect } from 'react';
import { Barangay, Farmer, WaterSource, FarmerLanguage, TownConfig } from '../types/index.ts';
import { UserCheck, Search, CheckCircle, ShieldAlert } from 'lucide-react';

interface RegisterFarmerViewProps {
  barangays: Barangay[];
  farmers: Farmer[];
  onRegisterFarmer: (farmer: Omit<Farmer, 'id' | 'consentAt'>) => Promise<boolean>;
  onCancel: () => void;
  currentTown?: TownConfig;
}

export const RegisterFarmerView: React.FC<RegisterFarmerViewProps> = ({
  barangays,
  farmers,
  onRegisterFarmer,
  onCancel,
  currentTown,
}) => {
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [selectedBarangayCode, setSelectedBarangayCode] = useState(barangays[0]?.psgcCode || '045809005');
  const [crop, setCrop] = useState('Palay (NSIC Rc-222)');
  const [transplantingDate, setTransplantingDate] = useState('2026-08-24');

  // Sync selected barangay when town/barangays change
  useEffect(() => {
    if (barangays.length > 0 && !barangays.some((b) => b.psgcCode === selectedBarangayCode)) {
      setSelectedBarangayCode(barangays[0].psgcCode);
    }
  }, [barangays, selectedBarangayCode]);
  const [waterSource, setWaterSource] = useState<WaterSource>('own_pump');
  const [language, setLanguage] = useState<FarmerLanguage>('filipino');
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Search & filter for farmers list
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBarangay, setFilterBarangay] = useState('all');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentAgreed || !fullName.trim() || !mobileNumber.trim()) return;

    setIsSubmitting(true);
    const chosenBrgy = barangays.find((b) => b.psgcCode === selectedBarangayCode) || barangays[0];

    // Format mobile number to E.164 (+63)
    let cleanedNumber = mobileNumber.replace(/\D/g, '');
    if (cleanedNumber.startsWith('63')) {
      cleanedNumber = '+' + cleanedNumber;
    } else if (cleanedNumber.startsWith('0')) {
      cleanedNumber = '+63' + cleanedNumber.slice(1);
    } else {
      cleanedNumber = '+63' + cleanedNumber;
    }

    const success = await onRegisterFarmer({
      name: fullName.trim(),
      mobile: cleanedNumber,
      barangayCode: chosenBrgy.psgcCode,
      barangayName: chosenBrgy.name,
      crop,
      transplantingDate,
      waterSource,
      language,
    });

    setIsSubmitting(false);

    if (success) {
      setSuccessToast(`Farmer ${fullName.trim()} registered successfully in Brgy ${chosenBrgy.name}!`);
      setFullName('');
      setMobileNumber('');
      setConsentAgreed(false);
      setTimeout(() => setSuccessToast(null), 4000);
    }
  };

  const filteredFarmers = farmers.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.mobile.includes(searchTerm);
    const matchesBarangay =
      filterBarangay === 'all' ||
      f.barangayCode === filterBarangay ||
      f.barangayName.toLowerCase() === filterBarangay.toLowerCase();
    return matchesSearch && matchesBarangay;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Toast Notification */}
      {successToast && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3 rounded-lg flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="font-medium text-sm">{successToast}</span>
          </div>
          <button
            onClick={() => setSuccessToast(null)}
            className="text-xs text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Registration Card */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 sm:p-8 shadow-xs">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">
            Register a farmer
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            MAO staff fill this in with the farmer present. The farmer needs only a phone that receives texts. No app, no data plan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Row 1: Full name & Mobile number */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Full name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Juan dela Cruz"
                className="w-full bg-white border border-stone-300 rounded-lg px-3.5 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Mobile number
              </label>
              <div className="flex rounded-lg border border-stone-300 overflow-hidden focus-within:ring-2 focus-within:ring-emerald-700">
                <span className="bg-stone-100 text-stone-600 px-3 py-2 text-sm font-semibold border-r border-stone-300 select-none">
                  +63
                </span>
                <input
                  type="tel"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="9XX XXX XXXX"
                  className="w-full bg-white px-3.5 py-2 text-sm text-stone-900 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Row 2: Barangay, Crop & Transplanting date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Barangay
              </label>
              <select
                value={selectedBarangayCode}
                onChange={(e) => setSelectedBarangayCode(e.target.value)}
                className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {barangays.map((b) => (
                  <option key={b.psgcCode} value={b.psgcCode}>
                    {b.name} {b.hasSensor ? '(reference station)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Crop
              </label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="Palay (NSIC Rc-222)">Palay (NSIC Rc-222 / Tubigan 18)</option>
                <option value="Palay (NSIC Rc-160)">Palay (NSIC Rc-160 / Premium)</option>
                <option value="Palay (Upland Rice)">Palay (Upland Rice - San Guillermo)</option>
                <option value="Gulay (sitaw, ampalaya, okra)">Gulay (sitaw, talong, okra - pilot)</option>
                <option value="Mais (corn)">Mais (corn - pilot)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Transplanting date
              </label>
              <input
                type="date"
                value={transplantingDate}
                onChange={(e) => setTransplantingDate(e.target.value)}
                className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>

          {/* Water source cards */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-2">
              Water source
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Own pump */}
              <label
                className={`p-3.5 rounded-lg border cursor-pointer transition-all flex flex-col justify-between ${
                  waterSource === 'own_pump'
                    ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600'
                    : 'border-stone-200 hover:border-stone-300 bg-white'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="waterSource"
                    checked={waterSource === 'own_pump'}
                    onChange={() => setWaterSource('own_pump')}
                    className="accent-emerald-700"
                  />
                  <span className="font-bold text-xs sm:text-sm text-stone-900">Own pump</span>
                </div>
                <p className="text-[11px] text-stone-500 mt-1 pl-6">
                  Advice says when pumping is worth it
                </p>
              </label>

              {/* Irrigation canal */}
              <label
                className={`p-3.5 rounded-lg border cursor-pointer transition-all flex flex-col justify-between ${
                  waterSource === 'irrigation_canal'
                    ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600'
                    : 'border-stone-200 hover:border-stone-300 bg-white'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="waterSource"
                    checked={waterSource === 'irrigation_canal'}
                    onChange={() => setWaterSource('irrigation_canal')}
                    className="accent-emerald-700"
                  />
                  <span className="font-bold text-xs sm:text-sm text-stone-900">Irrigation canal</span>
                </div>
                <p className="text-[11px] text-stone-500 mt-1 pl-6">
                  Treated like rainfed when the canal runs low
                </p>
              </label>

              {/* Rainfed only */}
              <label
                className={`p-3.5 rounded-lg border cursor-pointer transition-all flex flex-col justify-between ${
                  waterSource === 'rainfed_only'
                    ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600'
                    : 'border-stone-200 hover:border-stone-300 bg-white'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="waterSource"
                    checked={waterSource === 'rainfed_only'}
                    onChange={() => setWaterSource('rainfed_only')}
                    className="accent-emerald-700"
                  />
                  <span className="font-bold text-xs sm:text-sm text-stone-900">Rainfed only</span>
                </div>
                <p className="text-[11px] text-stone-500 mt-1 pl-6">
                  Advice is about timing and risk
                </p>
              </label>
            </div>
          </div>

          {/* Language for texts */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-2">
              Language for texts
            </label>
            <div className="flex items-center space-x-6">
              <label className="flex items-center space-x-2 cursor-pointer text-sm text-stone-800">
                <input
                  type="radio"
                  name="language"
                  checked={language === 'filipino'}
                  onChange={() => setLanguage('filipino')}
                  className="accent-emerald-700"
                />
                <span>Filipino</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer text-sm text-stone-800">
                <input
                  type="radio"
                  name="language"
                  checked={language === 'ilocano'}
                  onChange={() => setLanguage('ilocano')}
                  className="accent-emerald-700"
                />
                <span>Ilocano</span>
              </label>
            </div>
          </div>

          {/* Consent Checkbox */}
          <div className="p-4 rounded-lg bg-stone-50 border border-stone-200">
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentAgreed}
                onChange={(e) => setConsentAgreed(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-emerald-700 accent-emerald-700 cursor-pointer"
              />
              <span className="text-xs text-stone-700 leading-relaxed">
                The farmer agrees to receive SakaHanda texts, and to let the MAO keep their name, number and plot details for this service only, under the Data Privacy Act of 2012 (RA 10173). They can opt out at any time.
              </span>
            </label>
          </div>

          {/* Submit & Cancel Buttons */}
          <div className="flex items-center space-x-4 pt-2">
            <button
              type="submit"
              disabled={!consentAgreed || isSubmitting}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all shadow-xs ${
                consentAgreed && !isSubmitting
                  ? 'bg-stone-900 hover:bg-stone-800 cursor-pointer'
                  : 'bg-stone-400 cursor-not-allowed opacity-70'
              }`}
            >
              {isSubmitting ? 'Registering...' : 'Register farmer'}
            </button>

            {!consentAgreed && (
              <span className="text-xs text-stone-500 font-medium">
                Tick the consent box first.
              </span>
            )}

            <button
              type="button"
              onClick={onCancel}
              className="text-sm font-medium text-stone-600 hover:text-stone-900 hover:underline"
            >
              Cancel
            </button>
          </div>
        </form>

        <p className="text-[11px] text-stone-400 mt-6 pt-4 border-t border-stone-100">
          Barangay codes come from PSA's PSGC in the build. Texts go out from the MAO's SMS phone.
        </p>
      </div>

      {/* Registered Farmers Directory Table */}
      <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wide">
              Registered Farmers Directory ({farmers.length})
            </h2>
            <p className="text-xs text-stone-500">
              {currentTown?.fullTitle || 'Morong, Rizal'} database · Updated in real-time
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search name or mobile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-700 w-44"
              />
            </div>
            <select
              value={filterBarangay}
              onChange={(e) => setFilterBarangay(e.target.value)}
              className="py-1.5 px-2 text-xs bg-stone-50 border border-stone-300 rounded-md focus:outline-none"
            >
              <option value="all">All Barangays</option>
              {barangays.map((b) => (
                <option key={b.psgcCode} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-stone-50 border-y border-stone-200 text-stone-600">
                <th className="py-2 px-3 font-semibold">Farmer Name</th>
                <th className="py-2 px-3 font-semibold">Mobile Number</th>
                <th className="py-2 px-3 font-semibold">Barangay</th>
                <th className="py-2 px-3 font-semibold">Water Source</th>
                <th className="py-2 px-3 font-semibold">Language</th>
                <th className="py-2 px-3 font-semibold">Consent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredFarmers.map((f) => (
                <tr key={f.id} className="hover:bg-stone-50/80">
                  <td className="py-2 px-3 font-medium text-stone-900">{f.name}</td>
                  <td className="py-2 px-3 text-stone-600 font-mono">{f.mobile}</td>
                  <td className="py-2 px-3 text-stone-700">{f.barangayName}</td>
                  <td className="py-2 px-3 text-stone-600">
                    {f.waterSource === 'own_pump'
                      ? 'Own pump'
                      : f.waterSource === 'irrigation_canal'
                      ? 'Irrigation canal'
                      : 'Rainfed only'}
                  </td>
                  <td className="py-2 px-3 text-stone-600 capitalize">{f.language}</td>
                  <td className="py-2 px-3">
                    <span className="inline-flex items-center text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-medium">
                      RA 10173 Verified
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
