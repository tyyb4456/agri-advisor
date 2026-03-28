// farmer-portal/src/pages/SuccessPage.jsx
export default function SuccessPage({
  farmer,
  onRegisterAnother,
  onGoToScan,
  onGoToHistory,
}) {
  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm text-center">

        {/* Icon */}
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center
                        justify-center mx-auto mb-5">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor"
               strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
          </svg>
        </div>

        {/* Urdu heading */}
        <h1 className="text-2xl font-bold text-gray-800 mb-1">مبارک ہو!</h1>
        <p className="text-gray-500 text-sm mb-4">آپ کامیابی سے رجسٹر ہو گئے ہیں</p>

        {/* Farmer card */}
        <div className="bg-gray-50 rounded-xl p-4 mb-5 text-left">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-green-600 flex items-center
                            justify-center shrink-0">
              <span className="text-white font-bold text-sm">
                {farmer.name?.[0]?.toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-semibold text-gray-800">{farmer.name}</p>
              <p className="text-xs text-gray-400 font-mono">{farmer.phone_number}</p>
            </div>
          </div>
          {farmer.district && (
            <p className="text-xs text-gray-500">
              {farmer.village ? `${farmer.village}, ` : ''}{farmer.district}
            </p>
          )}
        </div>

        <p className="text-xs text-gray-400 mb-6">
          اب آپ فصل کی تصویر بھیج کر بیماری معلوم کریں، یا اپنے پرانے مشوروں کی
          تاریخ دیکھیں۔
        </p>

        {/* Primary CTA — scan */}
        {onGoToScan && (
          <button
            onClick={onGoToScan}
            className="w-full py-3.5 bg-green-600 hover:bg-green-700 text-white
                       font-bold rounded-xl transition-colors text-sm mb-3
                       flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor"
                 strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07
                   4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012
                   2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            فصل اسکین کریں / Scan My Crop
          </button>
        )}

        {/* Secondary CTA — history */}
        {onGoToHistory && (
          <button
            onClick={onGoToHistory}
            className="w-full py-3 rounded-xl border-2 border-green-200 text-green-700
                       text-sm font-medium hover:bg-green-50 transition-colors mb-3
                       flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor"
                 strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0
                   00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2
                   2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/>
            </svg>
            مشوروں کی تاریخ / View History
          </button>
        )}

        <button
          onClick={onRegisterAnother}
          className="w-full py-3 rounded-xl border-2 border-gray-200 text-gray-500
                     text-sm font-medium hover:bg-gray-50 transition-colors">
          + Register Another Farmer
        </button>

      </div>
    </div>
  )
}