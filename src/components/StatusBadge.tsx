const colors: Record<string, string> = {
  Received:   'bg-slate-100 text-slate-700',
  Validated:  'bg-blue-100 text-blue-700',
  Assigned:   'bg-purple-100 text-purple-700',
  'In Review':'bg-yellow-100 text-yellow-700',
  'QA Pending':'bg-orange-100 text-orange-700',
  'QA Passed':'bg-teal-100 text-teal-700',
  Delivered:  'bg-green-100 text-green-700',
  Billed:     'bg-indigo-100 text-indigo-700',
  Closed:     'bg-gray-100 text-gray-500',
  Unpaid:     'bg-red-100 text-red-700',
  Paid:       'bg-green-100 text-green-700',
  Overdue:    'bg-red-200 text-red-800',
  Pending:    'bg-yellow-100 text-yellow-700',
}

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  )
}
