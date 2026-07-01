import { format } from 'date-fns'
import { FileText, Upload, RefreshCw, CheckCircle, Send, DollarSign, Plus } from 'lucide-react'

const EVENTS = [
  { id:'e1', type:'status_changed', case_id:'2', claimant:'Linda Chen', claim:'CA-2026-002', description:'Status changed from In Review → QA Pending', created_at:'2026-06-20T11:00:00Z' },
  { id:'e2', type:'document_uploaded', case_id:'2', claimant:'Linda Chen', claim:'CA-2026-002', description:'Medical records uploaded: IME_Records_Chen.pdf', created_at:'2026-06-19T14:30:00Z' },
  { id:'e3', type:'case_created', case_id:'5', claimant:'David Kim', claim:'CA-2026-004', description:'New case created and assigned to Dr. Obi', created_at:'2026-06-15T14:00:00Z' },
  { id:'e4', type:'report_delivered', case_id:'4', claimant:'Maria Gonzalez', claim:'CA-2026-003', description:'Psychiatric QME report delivered to Rodriguez Law', created_at:'2026-06-18T16:00:00Z' },
  { id:'e5', type:'payment_received', case_id:'4', claimant:'Maria Gonzalez', claim:'CA-2026-003', description:'Payment received: $3,500 via ACH — PEUSA-2026-001', created_at:'2026-06-22T09:15:00Z' },
  { id:'e6', type:'status_changed', case_id:'1', claimant:'James Martinez', claim:'CA-2026-001', description:'Status changed from Assigned → In Review', created_at:'2026-06-15T10:00:00Z' },
  { id:'e7', type:'case_created', case_id:'3', claimant:'Robert Johnson', claim:'NY-2026-015', description:'New case created and assigned to Dr. Obi', created_at:'2026-06-10T08:00:00Z' },
]

const iconMap: Record<string, React.ReactNode> = {
  case_created: <Plus size={14} className="text-blue-600" />,
  document_uploaded: <Upload size={14} className="text-purple-600" />,
  status_changed: <RefreshCw size={14} className="text-yellow-600" />,
  qa_run: <CheckCircle size={14} style={{ color: '#00B48C' }} />,
  report_delivered: <Send size={14} className="text-green-600" />,
  invoice_sent: <FileText size={14} className="text-indigo-600" />,
  payment_received: <DollarSign size={14} className="text-green-700" />,
}

const bgMap: Record<string, string> = {
  case_created: 'bg-blue-50',
  document_uploaded: 'bg-purple-50',
  status_changed: 'bg-yellow-50',
  qa_run: 'bg-teal-50',
  report_delivered: 'bg-green-50',
  invoice_sent: 'bg-indigo-50',
  payment_received: 'bg-green-50',
}

export default function ActivityLog() {
  const sorted = [...EVENTS].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Activity Log</h1>
        <p className="text-gray-500 text-sm mt-1">Chronological feed of all case events</p>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-200" />

        <div className="space-y-4">
          {sorted.map(event => (
            <div key={event.id} className="flex gap-4 relative">
              {/* Icon */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${bgMap[event.type] ?? 'bg-gray-50'} border-2 border-white shadow-sm`}>
                {iconMap[event.type] ?? <FileText size={14} className="text-gray-500" />}
              </div>

              {/* Content */}
              <div className="flex-1 bg-white rounded-xl p-4 border border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-medium text-gray-900">{event.claimant}</span>
                    <span className="text-gray-400 text-sm ml-2">{event.claim}</span>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-3">
                    {format(new Date(event.created_at), 'MMM d, h:mm a')}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{event.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
