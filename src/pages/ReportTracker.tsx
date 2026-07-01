import { useState } from 'react'
import { Link } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge'
import { format, isPast, isWithinInterval, addDays } from 'date-fns'
import { AlertTriangle, Clock, Send } from 'lucide-react'

const REPORTS = [
  { id:'r1', case_id:'2', claimant:'Linda Chen', claim:'CA-2026-002', type:'Psychiatric IME', status:'QA Pending', due_date:'2026-06-30', provider:'Dr. Obi' },
  { id:'r2', case_id:'1', claimant:'James Martinez', claim:'CA-2026-001', type:'Psychiatric QME', status:'In Progress', due_date:'2026-07-01', provider:'Dr. Obi' },
  { id:'r3', case_id:'3', claimant:'Robert Johnson', claim:'NY-2026-015', type:'Psychiatric IME', status:'Pending', due_date:'2026-07-10', provider:'Dr. Obi' },
  { id:'r4', case_id:'4', claimant:'Maria Gonzalez', claim:'CA-2026-003', type:'Psychiatric QME', status:'Delivered', due_date:'2026-06-20', provider:'Dr. Obi' },
  { id:'r5', case_id:'5', claimant:'David Kim', claim:'CA-2026-004', type:'Psychiatric IME', status:'Pending', due_date:'2026-07-15', provider:'Dr. Obi' },
]

const TABS = ['All','Overdue','Due This Week','In Progress','Delivered']

export default function ReportTracker() {
  const [activeTab, setActiveTab] = useState('All')

  const filtered = REPORTS.filter(r => {
    if (activeTab === 'All') return true
    if (activeTab === 'Overdue') return r.status !== 'Delivered' && r.due_date && isPast(new Date(r.due_date))
    if (activeTab === 'Due This Week') return r.due_date && isWithinInterval(new Date(r.due_date), { start: new Date(), end: addDays(new Date(), 7) })
    if (activeTab === 'In Progress') return ['In Progress','QA Pending'].includes(r.status)
    if (activeTab === 'Delivered') return r.status === 'Delivered'
    return true
  })

  const tabCounts: Record<string, number> = {
    'All': REPORTS.length,
    'Overdue': REPORTS.filter(r => r.status !== 'Delivered' && r.due_date && isPast(new Date(r.due_date))).length,
    'Due This Week': REPORTS.filter(r => r.due_date && isWithinInterval(new Date(r.due_date), { start: new Date(), end: addDays(new Date(), 7) })).length,
    'In Progress': REPORTS.filter(r => ['In Progress','QA Pending'].includes(r.status)).length,
    'Delivered': REPORTS.filter(r => r.status === 'Delivered').length,
  }

  const tabIcons: Record<string, React.ReactNode> = {
    'Overdue': <AlertTriangle size={13} className="text-red-500" />,
    'Due This Week': <Clock size={13} className="text-yellow-500" />,
    'In Progress': <Clock size={13} className="text-blue-500" />,
    'Delivered': <Send size={13} className="text-green-500" />,
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Report Tracker</h1>
        <p className="text-gray-500 text-sm mt-1">Track all psychiatric evaluation reports and their delivery status</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {tabIcons[tab]}
            {tab}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab ? 'bg-gray-100 text-gray-600' : 'bg-gray-200 text-gray-500'}`}>
              {tabCounts[tab]}
            </span>
          </button>
        ))}
      </div>

      {/* Report list */}
      <div className="space-y-3">
        {filtered.map(r => (
          <Link
            key={r.id}
            to={`/cases/${r.case_id}`}
            className="flex items-center justify-between bg-white rounded-xl p-4 border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <span className="font-semibold text-gray-900">{r.claimant}</span>
                <StatusBadge status={r.status} />
                <span className="text-xs text-gray-400">{r.type}</span>
              </div>
              <div className="text-sm text-gray-500">{r.claim} • {r.provider}</div>
            </div>
            <div className="text-right ml-4">
              <div className={`text-sm font-medium ${r.status !== 'Delivered' && r.due_date && isPast(new Date(r.due_date)) ? 'text-red-600' : 'text-gray-700'}`}>
                {r.due_date ? format(new Date(r.due_date), 'MMM d, yyyy') : '—'}
              </div>
              <div className="text-xs text-gray-400">Due date</div>
            </div>
          </Link>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">No reports in this category</div>
        )}
      </div>
    </div>
  )
}
