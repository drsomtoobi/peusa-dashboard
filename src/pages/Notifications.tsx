import { useState } from 'react'
import { AlertTriangle, Clock, CheckCircle, DollarSign, Bell } from 'lucide-react'
import { format } from 'date-fns'

const NOTIFS = [
  { id:'n1', type:'overdue', title:'Report Overdue', message:'James Martinez (CA-2026-001) report is 10 days overdue', case_id:'1', read:false, created_at:'2026-06-24T08:00:00Z' },
  { id:'n2', type:'due_soon', title:'Report Due Soon', message:'Linda Chen (CA-2026-002) QME report due in 6 days', case_id:'2', read:false, created_at:'2026-06-24T08:00:00Z' },
  { id:'n3', type:'payment_overdue', title:'Payment Overdue', message:'Invoice PEUSA-2026-003 for James Martinez is 14 days overdue ($4,200)', case_id:'1', read:true, created_at:'2026-06-22T09:00:00Z' },
  { id:'n4', type:'qa_flagged', title:'QA Review Complete', message:'Linda Chen report passed QA — ready to deliver', case_id:'2', read:true, created_at:'2026-06-21T14:00:00Z' },
]

const iconMap: Record<string, React.ReactNode> = {
  overdue: <AlertTriangle size={16} className="text-red-500" />,
  due_soon: <Clock size={16} className="text-yellow-500" />,
  qa_flagged: <CheckCircle size={16} style={{ color: '#00B48C' }} />,
  payment_overdue: <DollarSign size={16} className="text-orange-500" />,
}

export default function Notifications() {
  const [notifs, setNotifs] = useState(NOTIFS)
  const unread = notifs.filter(n => !n.read).length

  function markRead(id: string) {
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  function markAllRead() {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })))
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 text-sm mt-1">{unread} unread</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="text-sm font-medium" style={{ color: '#00B48C' }}>
            Mark all read
          </button>
        )}
      </div>

      <div className="space-y-3">
        {notifs.map(n => (
          <div
            key={n.id}
            onClick={() => markRead(n.id)}
            className={`flex gap-4 p-4 rounded-xl border cursor-pointer transition-colors ${n.read ? 'bg-white border-gray-100' : 'bg-blue-50 border-blue-100'}`}
          >
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center flex-shrink-0 shadow-sm border border-gray-100">
              {iconMap[n.type] ?? <Bell size={16} className="text-gray-400" />}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <span className={`font-medium text-sm ${n.read ? 'text-gray-700' : 'text-gray-900'}`}>{n.title}</span>
                <span className="text-xs text-gray-400 ml-3 flex-shrink-0">{format(new Date(n.created_at), 'MMM d, h:mm a')}</span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">{n.message}</p>
            </div>
            {!n.read && <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />}
          </div>
        ))}
        {notifs.length === 0 && (
          <div className="text-center py-12 text-gray-400">You're all caught up!</div>
        )}
      </div>
    </div>
  )
}
