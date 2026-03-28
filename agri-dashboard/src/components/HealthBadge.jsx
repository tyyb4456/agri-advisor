const styles = {
  good:     'bg-green-100  dark:bg-green-900/30  text-green-700  dark:text-green-400',
  moderate: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  poor:     'bg-red-100    dark:bg-red-900/30    text-red-700    dark:text-red-400',
  unknown:  'bg-gray-100   dark:bg-gray-700      text-gray-500   dark:text-gray-400',
}

const labels = {
  good: '● Good',
  moderate: '● Moderate',
  poor: '● Poor',
  unknown: '● Unknown',
}

export default function HealthBadge({ status }) {
  const s = status ?? 'unknown'
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${styles[s]}`}>
      {labels[s]}
    </span>
  )
}