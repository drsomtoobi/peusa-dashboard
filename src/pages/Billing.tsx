import StatusBadge from '../components/StatusBadge'
import { format } from 'date-fns'
import { DollarSign, TrendingUp, AlertCircle } from 'lucide-react'

const INVOICES = [
  { id:'inv1', case_id:'4', claimant:'Maria Gonzalez', claim:'CA-2026-003', invoice_number:'PEUSA-2026-001', invoice_date:'2026-06-18', amount:3500, status:'Paid' as const, paid_at:'2026-06-22', payment_method:'ACH' },
  { id:'inv2', case_id:'2', claimant:'Linda Chen', claim:'CA-2026-002', invoice_number:'PEUSA-2026-002', invoice_date:'2026-06-20', amount:3500, status:'Unpaid' as const, paid_at:null, payment_method:null },
  { id:'inv3', case_id:'1', claimant:'James Martinez', claim:'CA-2026-001', invoice_number:'PEUSA-2026-003', invoice_date:'2026-06-10', amount:4200, status:'Overdue' as const, paid_at:null, payment_method:null },
  { id:'inv4', case_id:'3', claimant:'Robert Johnson', claim:'NY-2026-015', invoice_number:'PEUSA-2026-004', invoice_date:null, amount:3500, status:'Unpaid' as const, paid_at:null, payment_method:null },
]

function agingClass(invoiceDate: string | null, status: string): string {
  if (status === 'Paid') return ''
  if (!invoiceDate) return ''
  const days = Math.floor((Date.now() - new Date(invoiceDate).getTime()) / (1000 * 60 * 60 * 24))
  if (days > 90) return 'bg-red-50'
  if (days > 60) return 'bg-orange-50'
  if (days > 30) return 'bg-yellow-50'
  return ''
}

export default function Billing() {
  const totalBilled = INVOICES.reduce((s, i) => s + i.amount, 0)
  const totalPaid = INVOICES.filter(i => i.status === 'Paid').reduce((s, i) => s + i.amount, 0)
  const outstanding = totalBilled - totalPaid

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Billing & Collections</h1>
        <p className="text-gray-500 text-sm mt-1">Track invoices and payments across all cases</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
              <TrendingUp size={18} className="text-blue-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">${totalBilled.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Total Billed</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center">
              <DollarSign size={18} className="text-green-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">${totalPaid.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Collected</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center">
              <AlertCircle size={18} className="text-orange-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">${outstanding.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Outstanding</div>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Invoice #</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Claimant</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Case #</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Paid Date</th>
            </tr>
          </thead>
          <tbody>
            {INVOICES.map(inv => (
              <tr key={inv.id} className={`border-b border-gray-50 hover:bg-gray-50 ${agingClass(inv.invoice_date, inv.status)}`}>
                <td className="px-4 py-3 font-mono text-xs text-gray-600">{inv.invoice_number}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{inv.claimant}</td>
                <td className="px-4 py-3 text-gray-500">{inv.claim}</td>
                <td className="px-4 py-3 text-gray-500">{inv.invoice_date ? format(new Date(inv.invoice_date), 'MMM d, yyyy') : '—'}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-900">${inv.amount.toLocaleString()}</td>
                <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                <td className="px-4 py-3 text-gray-500">{inv.paid_at ? format(new Date(inv.paid_at), 'MMM d, yyyy') : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
