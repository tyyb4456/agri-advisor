// farmer-portal/src/pages/DiseaseScanPage.jsx
import { useState, useRef, useCallback } from 'react'
import { scanCropImage, pollScanResult } from '../api/scan'

const URDU_STATUS = {
  pending:    'تجزیہ جاری ہے...',
  processing: 'AI تصویر دیکھ رہا ہے...',
  completed:  'نتیجہ تیار ہے ✓',
  failed:     'خرابی آئی، دوبارہ کوشش کریں',
}

export default function DiseaseScanPage({ farmerPhone }) {
  const [phase, setPhase] = useState('idle')   // idle | preview | scanning | result | error
  const [image, setImage] = useState(null)      // { file, previewUrl }
  const [queryText, setQueryText] = useState('')
  const [scanId, setScanId] = useState(null)
  const [result, setResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [dots, setDots] = useState(1)
  const fileRef = useRef()
  const pollRef = useRef(null)

  // ── Image selection ───────────────────────────────────────
  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) return
    const url = URL.createObjectURL(file)
    setImage({ file, previewUrl: url })
    setPhase('preview')
    setResult(null)
    setErrorMsg('')
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    handleFile(file)
  }

  function handleReset() {
    if (image?.previewUrl) URL.revokeObjectURL(image.previewUrl)
    setImage(null)
    setPhase('idle')
    setResult(null)
    setErrorMsg('')
    setScanId(null)
    clearInterval(pollRef.current)
  }

  // ── Submit scan ───────────────────────────────────────────
  async function handleScan() {
    if (!image?.file) return
    setPhase('scanning')
    setErrorMsg('')

    // Animate dots
    let d = 1
    const dotTimer = setInterval(() => {
      d = d >= 3 ? 1 : d + 1
      setDots(d)
    }, 600)

    try {
      const { id } = await scanCropImage({
        farmerPhone,
        imageFile: image.file,
        queryText,
      })
      setScanId(id)

      // Poll every 3 seconds
      let attempts = 0
      pollRef.current = setInterval(async () => {
        attempts++
        try {
          const data = await pollScanResult(id)
          if (data.status === 'completed') {
            clearInterval(pollRef.current)
            clearInterval(dotTimer)
            setResult(data)
            setPhase('result')
          } else if (data.status === 'failed') {
            clearInterval(pollRef.current)
            clearInterval(dotTimer)
            setErrorMsg('Analysis failed. Please try again.')
            setPhase('error')
          }
        } catch {
          // network hiccup — keep polling
        }
        if (attempts > 30) {   // 90 second timeout
          clearInterval(pollRef.current)
          clearInterval(dotTimer)
          setErrorMsg('Timed out. Please try again.')
          setPhase('error')
        }
      }, 3000)
    } catch (err) {
      clearInterval(dotTimer)
      setErrorMsg('Upload failed. Check your connection.')
      setPhase('error')
    }
  }

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-linear-to-b from-green-50 to-white px-4 py-8">
      <div className="max-w-md mx-auto">

        {/* Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-14 h-14
                          bg-green-600 rounded-2xl mb-3 shadow-lg shadow-green-200">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor"
                 strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-800">فصل کی بیماری اسکین</h1>
          <p className="text-sm text-gray-500 mt-0.5">Crop Disease Scanner — AI Vision</p>
        </div>

        {/* ── IDLE: drop zone ── */}
        {phase === 'idle' && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`relative border-2 border-dashed rounded-2xl p-10 text-center
                        cursor-pointer transition-all duration-200 select-none
                        ${dragOver
                          ? 'border-green-500 bg-green-50 scale-[1.01]'
                          : 'border-gray-300 bg-white hover:border-green-400 hover:bg-green-50/50'}`}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <div className="flex flex-col items-center gap-3">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center
                              transition-colors ${dragOver ? 'bg-green-100' : 'bg-gray-100'}`}>
                <svg className={`w-8 h-8 transition-colors ${dragOver ? 'text-green-500' : 'text-gray-400'}`}
                     fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 20.25h18M19.5 14.25V5.25a1.5 1.5 0 00-1.5-1.5h-15a1.5 1.5 0 00-1.5 1.5v9" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700">
                  تصویر یہاں ڈالیں یا کلک کریں
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Tap to take a photo or upload from gallery
                </p>
              </div>
              <div className="flex gap-2 mt-1">
                {['JPEG', 'PNG', 'WebP'].map((t) => (
                  <span key={t} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── PREVIEW ── */}
        {(phase === 'preview' || phase === 'error') && image && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">

            {/* Image */}
            <div className="relative">
              <img
                src={image.previewUrl}
                alt="Crop to scan"
                className="w-full object-cover"
                style={{ maxHeight: '280px', objectPosition: 'center' }}
              />
              <button
                onClick={handleReset}
                className="absolute top-3 right-3 w-8 h-8 bg-black/40 hover:bg-black/60
                           text-white rounded-full flex items-center justify-center
                           backdrop-blur-sm transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor"
                     strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Controls */}
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  اضافی معلومات / Additional Info <span className="text-gray-400">(اختیاری)</span>
                </label>
                <input
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder='e.g. "پتے پیلے ہو رہے ہیں" / "leaves turning yellow"'
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm
                             focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-600
                                rounded-xl px-4 py-3 text-xs">
                  {errorMsg}
                </div>
              )}

              <button
                onClick={handleScan}
                className="w-full py-3.5 bg-green-600 hover:bg-green-700 text-white
                           font-bold rounded-xl transition-colors text-sm
                           flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor"
                     strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
                </svg>
                تجزیہ کریں — Analyze Crop
              </button>
            </div>
          </div>
        )}

        {/* ── SCANNING ── */}
        {phase === 'scanning' && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Blurred image preview */}
            {image && (
              <div className="relative overflow-hidden" style={{ height: '180px' }}>
                <img
                  src={image.previewUrl}
                  alt=""
                  className="w-full h-full object-cover blur-sm scale-105 opacity-60"
                />
                {/* Scanning animation overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-2">
                      <div className="absolute inset-0 border-4 border-green-500/30 rounded-full" />
                      <div className="absolute inset-0 border-4 border-green-500 border-t-transparent
                                      rounded-full animate-spin" />
                      <div className="absolute inset-2 border-2 border-green-300/40 rounded-full" />
                      <svg className="absolute inset-3 w-10 h-10 text-green-400"
                           fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round"
                          d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
                      </svg>
                    </div>
                  </div>
                </div>
                {/* Scan line animation */}
                <div className="absolute inset-x-0 h-0.5 bg-green-400/60"
                     style={{ animation: 'scanLine 2s ease-in-out infinite' }} />
              </div>
            )}

            <div className="p-6 text-center">
              <p className="text-base font-bold text-gray-800 mb-1">
                AI تصویر کا تجزیہ کر رہا ہے{'.'.repeat(dots)}
              </p>
              <p className="text-xs text-gray-400">
                Analyzing crop for diseases, deficiencies & pests...
              </p>
              <div className="mt-4 flex justify-center gap-1.5">
                {['Detecting disease', 'Checking severity', 'Preparing advice'].map((s, i) => (
                  <span key={s} className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded-full
                                           border border-green-200 animate-pulse"
                        style={{ animationDelay: `${i * 0.3}s` }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── RESULT ── */}
        {phase === 'result' && result && (
          <div className="space-y-4">

            {/* Image thumbnail + badge */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="relative" style={{ height: '180px' }}>
                <img
                  src={image?.previewUrl}
                  alt="Scanned crop"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm
                                text-white text-xs px-3 py-1 rounded-full">
                  ✓ تجزیہ مکمل / Analysis Complete
                </div>
              </div>
            </div>

            {/* Advisory response */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <div className="w-7 h-7 bg-green-100 rounded-full flex items-center
                                justify-center shrink-0">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor"
                       strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-gray-800">
                  AI زرعی مشورہ / Advisory
                </span>
              </div>
              <div className="px-5 py-4">
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {result.response_text}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm
                           font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                نئی تصویر / New Scan
              </button>
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: 'Crop Advisory',
                      text: result.response_text,
                    })
                  } else {
                    navigator.clipboard.writeText(result.response_text)
                  }
                }}
                className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white
                           font-bold rounded-xl transition-colors text-sm"
              >
                شیئر کریں / Share
              </button>
            </div>
          </div>
        )}

        {/* Tips */}
        {phase === 'idle' && (
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              { icon: '🌿', title: 'پتے', sub: 'Leaves' },
              { icon: '🌾', title: 'فصل', sub: 'Full crop' },
              { icon: '🔍', title: 'قریب سے', sub: 'Close-up' },
            ].map((tip) => (
              <div key={tip.sub} className="bg-white rounded-xl border border-gray-200
                                             p-3 text-center shadow-sm">
                <span className="text-2xl">{tip.icon}</span>
                <p className="text-xs font-medium text-gray-700 mt-1">{tip.title}</p>
                <p className="text-xs text-gray-400">{tip.sub}</p>
              </div>
            ))}
          </div>
        )}

      </div>

      <style>{`
        @keyframes scanLine {
          0%   { top: 0%; opacity: 1; }
          50%  { top: 100%; opacity: 0.5; }
          100% { top: 0%; opacity: 1; }
        }
      `}</style>
    </div>
  )
}