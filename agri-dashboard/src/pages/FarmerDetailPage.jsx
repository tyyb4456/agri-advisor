import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getFarmerDetail, deleteFarmer } from '../api/farmers'
import HealthBadge from '../components/HealthBadge'

const statusStyles = {
  completed:  'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  pending:    'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  processing: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  failed:     'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
}

function DeleteConfirmModal({ farmerName, onConfirm, onCancel, loading }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel() }}
    >
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm border border-gray-200 dark:border-gray-700 p-6">

        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>

        <h3 className="text-base font-bold text-gray-800 dark:text-white text-center mb-1">
          Delete Farmer
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">
          Are you sure you want to delete <span className="font-semibold text-gray-700 dark:text-gray-300">{farmerName}</span>? This will deactivate their account and remove them from the dashboard.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600
                       text-sm font-medium text-gray-700 dark:text-gray-300
                       hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-700
                       text-white text-sm font-medium transition-colors disabled:opacity-50"
          >
            {loading ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>

      </div>
    </div>
  )
}

export default function FarmerDetailPage() {
  const { phone } = useParams()
  const navigate = useNavigate()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    getFarmerDetail(decodeURIComponent(phone))
      .then(setData)
      .catch(() => setError('Failed to load farmer details.'))
      .finally(() => setLoading(false))
  }, [phone])

  async function handleDelete() {
    setDeleteLoading(true)
    try {
      await deleteFarmer(decodeURIComponent(phone))
      navigate('/farmers')
    } catch {
      setDeleteLoading(false)
      setShowDeleteModal(false)
      setError('Failed to delete farmer. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="p-8">
        <p className="text-red-500">{error}</p>
      </div>
    )
  }

  const { farmer, fields, recent_advisories } = data

  return (
    <div className="p-8 max-w-5xl mx-auto">

      {/* Back + Delete row */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/farmers')}
          className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400
                     hover:text-gray-800 dark:hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Farmers
        </button>

        <button
          onClick={() => setShowDeleteModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 dark:border-red-800
                     text-red-600 dark:text-red-400 text-sm font-medium
                     hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Delete Farmer
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800
                        text-red-700 dark:text-red-400 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Farmer profile card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center shrink-0">
            <span className="text-lg font-bold text-green-700 dark:text-green-400">
              {farmer.name?.[0]?.toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">{farmer.name}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-mono mt-0.5">{farmer.phone_number}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Village',  value: farmer.village  ?? '—' },
            { label: 'District', value: farmer.district ?? '—' },
            { label: 'Language', value: farmer.preferred_language === 'ur' ? 'Urdu' : farmer.preferred_language },
            { label: 'Joined',   value: new Date(farmer.joined).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-xs text-gray-400 dark:text-gray-500">{item.label}</p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Fields */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm mb-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Fields ({fields.length})
          </h2>
        </div>

        {fields.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-gray-400">No fields registered.</p>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {fields.map((field) => (
              <div key={field.id} className="px-6 py-4 flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800 dark:text-white">{field.name}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    {field.crop_type}
                    {field.area_ha ? ` · ${field.area_ha} ha` : ''}
                    {field.soil_type ? ` · ${field.soil_type}` : ''}
                    {field.irrigation_method ? ` · ${field.irrigation_method}` : ''}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <HealthBadge status={field.health_status} />
                  {field.ndvi_score && (
                    <p className="text-xs text-gray-400 mt-1">NDVI {field.ndvi_score}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent advisories */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Recent Advisories ({recent_advisories.length})
          </h2>
        </div>

        {recent_advisories.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-gray-400">No advisories yet.</p>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {recent_advisories.map((a) => (
              <div key={a.id} className="px-6 py-4">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusStyles[a.status] ?? ''}`}>
                    {a.status}
                  </span>
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    {new Date(a.created_at).toLocaleDateString('en-PK', {
                      day: 'numeric', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </span>
                </div>
                {a.query && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    <span className="font-medium text-gray-700 dark:text-gray-300">Q: </span>{a.query}
                  </p>
                )}
                {a.response && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap line-clamp-3">
                    <span className="font-medium text-gray-700 dark:text-gray-300">A: </span>{a.response}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <DeleteConfirmModal
          farmerName={farmer.name}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
          loading={deleteLoading}
        />
      )}

    </div>
  )
}