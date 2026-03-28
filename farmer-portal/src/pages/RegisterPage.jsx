import { useState } from 'react'
import { registerFarmer, registerField, checkFarmerExists } from '../api/register'
import MapPicker from '../components/MapPicker'

const CROPS = ['wheat', 'cotton', 'rice', 'sugarcane', 'maize', 'other']
const SOIL_TYPES = ['clay', 'loam', 'sandy', 'silt', 'other']
const IRRIGATION = ['drip', 'flood', 'rain-fed', 'sprinkler', 'other']

const empty = {
  name: '',
  phone_number: '',
  district: '',
  village: '',
  preferred_language: 'ur',
  field_name: '',
  crop_type: 'wheat',
  area_ha: '',
  soil_type: '',
  irrigation_method: '',
  latitude: null,
  longitude: null,
}

export default function RegisterPage({ onSuccess }) {
  const [step, setStep] = useState(1)   // 1 = farmer info, 2 = field info
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleChange(e) {
    set(e.target.name, e.target.value)
  }

  // Step 1 → Step 2
  async function handleNextStep(e) {
    e.preventDefault()
    setError('')

    if (!form.phone_number.startsWith('+')) {
      setError('Phone number must start with + e.g. +923001234567')
      return
    }

    setLoading(true)
    try {
      const existing = await checkFarmerExists(form.phone_number)
      if (existing) {
        setError('یہ نمبر پہلے سے رجسٹر ہے۔ This number is already registered.')
        setLoading(false)
        return
      }
    } catch {
      setError('Connection error. Please try again.')
      setLoading(false)
      return
    }
    setLoading(false)
    setStep(2)
  }

  // Step 2 → Submit
  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const farmer = await registerFarmer({
        name:               form.name,
        phone_number:       form.phone_number,
        district:           form.district  || null,
        village:            form.village   || null,
        preferred_language: form.preferred_language,
        crop_profile: {
          crops:   [form.crop_type],
          area_ha: form.area_ha ? parseFloat(form.area_ha) : null,
        },
      })

      await registerField({
        farmer_phone:      form.phone_number,
        name:              form.field_name || 'Main Field',
        crop_type:         form.crop_type,
        area_ha:           form.area_ha ? parseFloat(form.area_ha) : null,
        latitude:          form.latitude,
        longitude:         form.longitude,
        soil_type:         form.soil_type         || null,
        irrigation_method: form.irrigation_method || null,
      })

      onSuccess(farmer)
    } catch (err) {
      setError('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-green-50 px-4 py-8">
      <div className="max-w-md mx-auto">

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-green-600 rounded-2xl mx-auto mb-3" />
          <h1 className="text-xl font-bold text-gray-800">زرعی ایڈوائزری سسٹم</h1>
          <p className="text-sm text-gray-500">Agri Advisory System — Punjab</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center
                              text-xs font-bold shrink-0 transition-colors ${
                step >= s
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-200 text-gray-400'
              }`}>
                {step > s ? '✓' : s}
              </div>
              <span className={`text-xs font-medium ${
                step >= s ? 'text-green-700' : 'text-gray-400'
              }`}>
                {s === 1 ? 'Farmer Info' : 'Field Info'}
              </span>
              {s < 2 && (
                <div className={`flex-1 h-0.5 ${step > s ? 'bg-green-400' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-md p-6">

          {/* ── STEP 1 ── */}
          {step === 1 && (
            <form onSubmit={handleNextStep} className="space-y-4">
              <div>
                <p className="text-base font-bold text-gray-800 mb-0.5">کسان کی معلومات</p>
                <p className="text-xs text-gray-400">Farmer Details</p>
              </div>

              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  نام / Name <span className="text-red-500">*</span>
                </label>
                <input name="name" value={form.name} onChange={handleChange} required
                  placeholder="Muhammad Akram / محمد اکرم"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm
                             focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  WhatsApp نمبر / Number <span className="text-red-500">*</span>
                </label>
                <input name="phone_number" value={form.phone_number} onChange={handleChange}
                  required placeholder="+923001234567"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm
                             font-mono focus:outline-none focus:ring-2 focus:ring-green-500" />
                <p className="text-xs text-gray-400 mt-1">
                  +92 سے شروع کریں — Must start with +92
                </p>
              </div>

              {/* District + Village */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    ضلع / District
                  </label>
                  <input name="district" value={form.district} onChange={handleChange}
                    placeholder="Faisalabad"
                    className="w-full border border-gray-300 rounded-xl px-3 py-3 text-sm
                               focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    گاؤں / Village
                  </label>
                  <input name="village" value={form.village} onChange={handleChange}
                    placeholder="Chak 45"
                    className="w-full border border-gray-300 rounded-xl px-3 py-3 text-sm
                               focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
              </div>

              {/* Language */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">
                  زبان / Language
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'ur', label: 'اردو', sub: 'Urdu' },
                    { value: 'pa', label: 'پنجابی', sub: 'Punjabi' },
                    { value: 'en', label: 'English', sub: 'انگریزی' },
                  ].map((lang) => (
                    <button key={lang.value} type="button"
                      onClick={() => set('preferred_language', lang.value)}
                      className={`py-2.5 rounded-xl text-xs font-medium border-2 transition-colors ${
                        form.preferred_language === lang.value
                          ? 'bg-green-600 border-green-600 text-white'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-green-300'
                      }`}>
                      <div>{lang.label}</div>
                      <div className="opacity-70">{lang.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600
                                rounded-xl px-4 py-3 text-xs">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full py-3.5 bg-green-600 hover:bg-green-700 disabled:opacity-50
                           text-white font-bold rounded-xl transition-colors text-sm">
                {loading ? 'Checking...' : 'اگلا مرحلہ — Next Step →'}
              </button>
            </form>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-base font-bold text-gray-800 mb-0.5">کھیت کی معلومات</p>
                <p className="text-xs text-gray-400">Field Details</p>
              </div>

              {/* Field name */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  کھیت کا نام / Field Name
                </label>
                <input name="field_name" value={form.field_name} onChange={handleChange}
                  placeholder='e.g. "North Field" — خالی چھوڑیں تو "Main Field" ہوگا'
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm
                             focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>

              {/* Crop + Area */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    فصل / Crop <span className="text-red-500">*</span>
                  </label>
                  <select name="crop_type" value={form.crop_type} onChange={handleChange}
                    className="w-full border border-gray-300 rounded-xl px-3 py-3 text-sm
                               focus:outline-none focus:ring-2 focus:ring-green-500">
                    {CROPS.map((c) => (
                      <option key={c} value={c} className="capitalize">{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    رقبہ (ہیکٹر) / Area (ha)
                  </label>
                  <input name="area_ha" value={form.area_ha} onChange={handleChange}
                    type="number" min="0" step="0.1" placeholder="2.5"
                    className="w-full border border-gray-300 rounded-xl px-3 py-3 text-sm
                               focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
              </div>

              {/* Soil + Irrigation */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    مٹی / Soil Type
                  </label>
                  <select name="soil_type" value={form.soil_type} onChange={handleChange}
                    className="w-full border border-gray-300 rounded-xl px-3 py-3 text-sm
                               focus:outline-none focus:ring-2 focus:ring-green-500">
                    <option value="">— منتخب کریں —</option>
                    {SOIL_TYPES.map((s) => (
                      <option key={s} value={s} className="capitalize">{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    آبپاشی / Irrigation
                  </label>
                  <select name="irrigation_method" value={form.irrigation_method}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-xl px-3 py-3 text-sm
                               focus:outline-none focus:ring-2 focus:ring-green-500">
                    <option value="">— منتخب کریں —</option>
                    {IRRIGATION.map((m) => (
                      <option key={m} value={m} className="capitalize">{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Map picker */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">
                  کھیت کی جگہ / Field Location
                </label>
                <MapPicker
                  lat={form.latitude}
                  lng={form.longitude}
                  onChange={(lat, lng) => setForm((prev) => ({
                    ...prev, latitude: lat, longitude: lng
                  }))}
                />
                <p className="text-xs text-gray-400 mt-1">
                  اختیاری — Optional. Helps track field health on map.
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600
                                rounded-xl px-4 py-3 text-xs">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button type="button" onClick={() => { setStep(1); setError('') }}
                  className="flex-1 py-3 rounded-xl border-2 border-gray-200
                             text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                  ← واپس / Back
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 py-3 bg-green-600 hover:bg-green-700
                             disabled:opacity-50 text-white font-bold rounded-xl
                             transition-colors text-sm">
                  {loading ? 'Registering...' : '✓ رجسٹر کریں / Register'}
                </button>
              </div>
            </form>
          )}

        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          Agri Advisory System — Punjab, Pakistan
        </p>

      </div>
    </div>
  )
}