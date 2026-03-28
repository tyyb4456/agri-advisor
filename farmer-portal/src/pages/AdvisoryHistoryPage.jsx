// farmer-portal/src/pages/AdvisoryHistoryPage.jsx
import { useState, useEffect, useCallback } from 'react'
import { getFarmerAdvisoryHistory, getAdvisoryDetail } from '../api/scan'

const STATUS_CONFIG = {
  completed:  { dot: 'bg-green-500',  label: 'مکمل',      labelEn: 'Completed',  bg: 'bg-green-50 text-green-700 border-green-200' },
  pending:    { dot: 'bg-yellow-400', label: 'جاری ہے',   labelEn: 'Pending',    bg: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  processing: { dot: 'bg-blue-500',   label: 'تجزیہ',     labelEn: 'Processing', bg: 'bg-blue-50 text-blue-700 border-blue-200' },
  failed:     { dot: 'bg-red-400',    label: 'ناکام',     labelEn: 'Failed',     bg: 'bg-red-50 text-red-600 border-red-200' },
}

const CHANNEL_LABEL = {
  whatsapp: { ur: 'واٹس ایپ', en: 'WhatsApp' },
  web:      { ur: 'ویب',      en: 'Web' },
}

function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('ur-PK', {
    day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

// ── Detail modal ──────────────────────────────────────────────
function DetailModal({ farmerPhone, advisory, onClose }) {
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAdvisoryDetail(farmerPhone, advisory.id)
      .then(setDetail)
      .catch(() => setDetail(null))
      .finally(() => setLoading(false))
  }, [farmerPhone, advisory.id])

  const cfg = STATUS_CONFIG[advisory.status] ?? STATUS_CONFIG.pending

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center
                 bg-black/60 backdrop-blur-sm px-0 sm:px-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl
                      shadow-2xl overflow-hidden flex flex-col"
           style={{ maxHeight: '92vh' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4
                        border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
            <div>
              <p className="text-sm font-bold text-gray-800">
                {cfg.label} / {cfg.labelEn}
              </p>
              <p className="text-xs text-gray-400">{formatDate(advisory.created_at)}</p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full
                       bg-gray-100 hover:bg-gray-200 transition-colors">
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor"
                 strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-5">

          {/* Query */}
          {advisory.query_text && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                سوال / Question
              </p>
              <div className="bg-gray-50 rounded-xl px-4 py-3">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {advisory.query_text}
                </p>
              </div>
            </div>
          )}

          {/* Badges row */}
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${cfg.bg}`}>
              {cfg.label} · {cfg.labelEn}
            </span>
            {advisory.has_image && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full border
                               bg-purple-50 text-purple-700 border-purple-200">
                تصویر / Photo
              </span>
            )}
            {advisory.channel && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full border
                               bg-gray-50 text-gray-600 border-gray-200">
                {CHANNEL_LABEL[advisory.channel]?.ur ?? advisory.channel}
                {' · '}
                {CHANNEL_LABEL[advisory.channel]?.en ?? advisory.channel}
              </span>
            )}
          </div>

          {/* AI response */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              AI مشورہ / Advisory
            </p>

            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i}
                    className="h-4 bg-gray-200 rounded animate-pulse"
                    style={{ width: `${75 + Math.random() * 20}%` }} />
                ))}
              </div>
            ) : detail?.response_text ? (
              <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-4">
                <p className="text-sm text-gray-800 leading-loose whitespace-pre-wrap">
                  {detail.response_text}
                </p>
              </div>
            ) : advisory.status === 'pending' || advisory.status === 'processing' ? (
              <div className="bg-yellow-50 border border-yellow-100 rounded-xl px-4 py-3
                              flex items-center gap-3">
                <div className="w-4 h-4 border-2 border-yellow-500 border-t-transparent
                                rounded-full animate-spin shrink-0" />
                <p className="text-sm text-yellow-700">
                  تجزیہ جاری ہے — Analysis in progress...
                </p>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                <p className="text-sm text-red-600">
                  جواب دستیاب نہیں — Response not available
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-5 py-4 border-t border-gray-100 shrink-0 flex gap-3">
          {detail?.response_text && (
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: 'Crop Advisory', text: detail.response_text })
                } else {
                  navigator.clipboard.writeText(detail.response_text)
                }
              }}
              className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white
                         text-sm font-bold rounded-xl transition-colors">
              شیئر کریں / Share
            </button>
          )}
          <button onClick={onClose}
            className="flex-1 py-2.5 border-2 border-gray-200 text-gray-600
                       text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors">
            بند کریں / Close
          </button>
        </div>
      </div>
    </div>
  )
}

// ── History card ──────────────────────────────────────────────
function HistoryCard({ item, onClick }) {
  const cfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.pending

  return (
    <button
      onClick={() => onClick(item)}
      className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm
                 hover:shadow-md hover:border-green-200 active:scale-[0.99]
                 transition-all duration-150 text-left overflow-hidden">
      <div className="px-4 py-4 flex items-start gap-3">

        {/* Status dot + channel icon */}
        <div className="mt-1 shrink-0 flex flex-col items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
          {item.has_image && (
            <svg className="w-3.5 h-3.5 text-purple-400" fill="none"
                 stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400 mb-1">{formatDate(item.created_at)}</p>
          <p className="text-sm text-gray-800 leading-snug line-clamp-2">
            {item.query_text || (item.has_image ? 'تصویر اسکین / Photo scan' : 'Advisory request')}
          </p>
        </div>

        {/* Status pill + chevron */}
        <div className="shrink-0 flex flex-col items-end gap-2">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${cfg.bg}`}>
            {cfg.labelEn}
          </span>
          <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor"
               strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
          </svg>
        </div>
      </div>
    </button>
  )
}

// ── Empty state ───────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
      <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center
                      justify-center mb-4">
        <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor"
             strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863
               9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574
               3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
        </svg>
      </div>
      <p className="text-base font-bold text-gray-700 mb-1">
        ابھی تک کوئی مشورہ نہیں
      </p>
      <p className="text-sm text-gray-400">
        No advisories yet. Send a crop photo or question to get started.
      </p>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────
export default function AdvisoryHistoryPage({ farmerPhone }) {
  const [items, setItems]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [selected, setSelected]     = useState(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore]       = useState(true)
  const PAGE = 20

  const load = useCallback(async (offset = 0, append = false) => {
    if (!farmerPhone) {
      setLoading(false)
      return
    }
    try {
      const data = await getFarmerAdvisoryHistory(farmerPhone, {
        limit: PAGE, offset,
      })
      setItems(prev => append ? [...prev, ...data] : data)
      setHasMore(data.length === PAGE)
      setError('')
    } catch {
      setError('مشورے لوڈ نہیں ہو سکے۔ / Could not load advisories.')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [farmerPhone])

  useEffect(() => { load(0) }, [load])

  function loadMore() {
    setLoadingMore(true)
    load(items.length, true)
  }

  // No phone registered yet
  if (!farmerPhone) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-base font-bold text-gray-700 mb-1">
            پہلے رجسٹر کریں
          </p>
          <p className="text-sm text-gray-400">
            Please register first to view your advisory history.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-green-50">
      <div className="max-w-md mx-auto px-4 py-6">

        {/* Header */}
        <div className="mb-5">
          <h1 className="text-xl font-bold text-gray-800">مشورے کی تاریخ</h1>
          <p className="text-sm text-gray-500 mt-0.5">Advisory History</p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-xl
                          px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Loading skeletons */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i}
                className="bg-white rounded-2xl border border-gray-100 px-4 py-4
                           flex gap-3 animate-pulse">
                <div className="w-2.5 h-2.5 rounded-full bg-gray-200 mt-1 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-32" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {/* Stats strip */}
            <div className="grid grid-cols-3 gap-2 mb-5">
              {[
                {
                  label: 'کل / Total',
                  value: items.length + (hasMore ? '+' : ''),
                  color: 'text-gray-800',
                },
                {
                  label: 'مکمل / Done',
                  value: items.filter(i => i.status === 'completed').length,
                  color: 'text-green-600',
                },
                {
                  label: 'تصویر / Photo',
                  value: items.filter(i => i.has_image).length,
                  color: 'text-purple-600',
                },
              ].map(s => (
                <div key={s.label}
                  className="bg-white rounded-xl border border-gray-100
                             px-3 py-3 text-center">
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-gray-400 mt-0.5 leading-tight">{s.label}</p>
                </div>
              ))}
            </div>

            {/* List */}
            <div className="space-y-3">
              {items.map(item => (
                <HistoryCard
                  key={item.id}
                  item={item}
                  onClick={setSelected}
                />
              ))}
            </div>

            {/* Load more */}
            {hasMore && (
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="w-full mt-4 py-3 rounded-xl border-2 border-gray-200
                           text-sm font-medium text-gray-600
                           hover:bg-white hover:border-green-300
                           disabled:opacity-50 transition-colors">
                {loadingMore
                  ? 'لوڈ ہو رہا ہے... / Loading...'
                  : 'مزید دیکھیں / Load more'}
              </button>
            )}
          </>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <DetailModal
          farmerPhone={farmerPhone}
          advisory={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}