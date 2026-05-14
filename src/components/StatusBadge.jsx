const COLORS = {
  ACTIVE:      'bg-green-100 text-green-700',
  INACTIVE:    'bg-gray-100 text-gray-500',
  PENDING:     'bg-orange-100 text-orange-700',
  DELIVERED:   'bg-green-100 text-green-700',
  CANCELLED:   'bg-gray-100 text-gray-500',
  APPROVED:    'bg-green-100 text-green-700',
  REJECTED:    'bg-red-100 text-red-600',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  COMPLETED:   'bg-green-100 text-green-700',
  UNPAID:      'bg-orange-100 text-orange-700',
  PAID:        'bg-green-100 text-green-700',
  SCHEDULED:   'bg-blue-100 text-blue-700',
}

export default function StatusBadge({ status }) {
  const style = COLORS[status] || 'bg-gray-100 text-gray-500'
  return (
    <span className={`rounded-full text-xs font-medium px-2.5 py-0.5 ${style}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  )
}
