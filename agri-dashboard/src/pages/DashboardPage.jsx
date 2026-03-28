import { useEffect, useState, useCallback } from 'react'
import { getStats, getRecentAdvisories } from '../api/dashboard'
import StatCard from '../components/StatCard'
import PageError from '../components/PageError'

const statusStyles = {
  completed:  'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  pending:    'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  processing: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  failed:     'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [advisories, setAdvisories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [s, a] = await Promise.all([getStats(), getRecentAdvisories()])
      setStats(s)
      setAdvisories(a)
    } catch {
      setError('Failed to load dashboard data. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  if (error) return <PageError message={error} onRetry={load} />

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Overview of all farmers and field activity
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Farmers"        value={stats?.total_farmers}        color="green"  loading={loading} />
        <StatCard label="Total Fields"         value={stats?.total_fields}         color="blue"   loading={loading} />
        <StatCard label="Advisories This Week" value={stats?.advisories_this_week} color="green"  loading={loading} />
        <StatCard label="Poor Health Fields"   value={stats?.fields_poor_health}   color="red"    loading={loading} />
      </div>

      {/* Avg NDVI banner */}
      {!loading && stats?.avg_ndvi && (
        <div className="mb-8 bg-green-50 dark:bg-green-900/20 border border-green-200
                        dark:border-green-800 rounded-xl px-5 py-4 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
          <p className="text-sm text-green-800 dark:text-green-300">
            Average field health (NDVI) across all active fields:
            <span className="font-bold ml-1">{stats.avg_ndvi}</span>
          </p>
        </div>
      )}

      {/* Recent advisories */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200
                      dark:border-gray-700 shadow-sm transition-colors">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Recent Advisories</h2>
          {!loading && (
            <span className="text-xs text-gray-400">{advisories.length} shown</span>
          )}
        </div>

        {loading ? (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-28 animate-pulse" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded flex-1 animate-pulse" />
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse" />
              </div>
            ))}
          </div>
        ) : advisories.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-gray-400">No advisories yet.</p>
            <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">
              They will appear here once farmers start sending messages.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {advisories.map((a) => (
              <div key={a.id} className="px-6 py-4 flex items-center gap-4">
                <p className="text-xs text-gray-400 dark:text-gray-500 w-32 shrink-0">
                  {new Date(a.created_at).toLocaleDateString('en-PK', {
                    day: 'numeric', month: 'short',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300 flex-1 truncate">
                  {a.query || <span className="text-gray-400 italic">No query text</span>}
                </p>
                <span className={`text-xs font-medium px-2 py-1 rounded-full shrink-0 ${statusStyles[a.status] ?? ''}`}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}