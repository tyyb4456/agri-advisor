export default function StatCard({ label, value, color = 'green', loading = false }) {
  const colors = {
    green:  'bg-green-50  dark:bg-green-900/20  text-green-600  dark:text-green-400',
    yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400',
    red:    'bg-red-50    dark:bg-red-900/20    text-red-600    dark:text-red-400',
    blue:   'bg-blue-50   dark:bg-blue-900/20   text-blue-600   dark:text-blue-400',
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      {loading ? (
        <div className="mt-2 h-9 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      ) : (
        <p className={`mt-1 text-3xl font-bold ${colors[color]}`}>
          {value ?? '—'}
        </p>
      )}
    </div>
  )
}