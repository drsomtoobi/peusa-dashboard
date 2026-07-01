import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Filter, AlertCircle, Clock, CheckCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Case, CaseStatus } from '../types'
import StatusBadge from '../components/StatusBadge'
import { format, isPast, isWithinInterval, addDays } from 'date-fns'

const STATUSES: CaseStatus[] = [
  'Received','Validated','Assigned','In Review','QA Pending','QA Passed','Delivered','Billed','Closed'
]

// Sample seed data for when Supabase isn't connected
const SEED_CASES: Case[] = [
  { id:'1', claimant_name:'James Martinez', claimant_dob:'1978-03-15', claim_number:'CA-2026-001', attorney:'Smith & Associates', insurance_carrier:'State Fund', employer:'Metro Construction', date_received:'2026-06-01', due_date:'2026-07-01', assigned_provider:'Dr. Obi', status:'In Review', notes:'Complex orthopedic case with psychiatric overlay', created_at:'2026-06-01T10:00:00Z', updated_at:'2026-06-15T14:00:00Z' },
  { id:'2', claimant_name:'Linda Chen', claimant_dob:'1985-07-22', claim_number:'CA-2026-002', attorney:'Rodriguez Law', insurance_carrier:'Zenith Insurance', employer:'Bay Area Hospital', date_received:'2026-06-05', due_date:'2026-06-30', assigned_provider:'Dr. Obi', status:'QA Pending', notes:'PTSD following workplace incident', created_at:'2026-06-05T09:00:00Z', updated_at:'2026-06-20T11:00:00Z' },
  { id:'3', claimant_name:'Robert Johnson', claimant_dob:'1965-11-08', claim_number:'NY-2026-015', attorney:'Cohen & Partners', insurance_carrier:'Liberty Mutual', employer:'NYC Transit', date_received:'2026-06-10', due_date:'2026-07-10', assigned_provider:'Dr. Obi', status:'Assigned', notes:'Depression and anxiety following accident', created_at:'2026-06-10T08:00:00Z', updated_at:'2026-06-10T08:00:00Z' },
  { id:'4', claimant_name:'Maria Gonzalez', claimant_dob:'1990-02-14', claim_number:'CA-2026-003', attorney:'Hernandez & Vega', insurance_carrier:'Employers Holdings', employer:'Pacific Foods Inc', date_received:'2026-05-20', due_date:'2026-06-20', assigned_provider:'Dr. Obi', status:'Delivered', notes:'MDD evaluation complete', created_at:'2026-05-20T10:00:00Z', updated_at:'2026-06-18T16:00:00Z' },
  { id:'5', claimant_name:'David Kim', claimant_dob:'1972-09-30', claim_number:'CA-2026-004', attorney:'Park Law Group', insurance_carrier:'Applied Underwriters', employer:'Samsung Electronics', date_received:'2026-06-15', due_date:'2026-07-15', assigned_provider:'Dr. Obi', status:'Received', notes:'New case — records pending', created_at:'2026-06-15T14:00:00Z', updated_at:'2026-06-15T14:00:00Z' },
]

function urgencyClass(dueDate: string | null, status: CaseStatus): string {
  if (!dueDate || status === 'Delivered' || status === 'Closed' || status === 'Billed') return ''
  const due = new Date(dueDate)
  if (isPast(due)) return 'border-l-4 border-red-500'
  if (isWithinInterval(due, { start: new Date(), end: addDays(new Date(), 7) })) return 'border-l-4 border-yellow-400'
  return 'border-l-4 border-green-400'
}

export default function Dashboard() {
  const [cases, setCases] = useState<Case[]>([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<CaseStatus | 'All'>('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const { data, error } = await supabase.from('cases').select('*').order('due_date')
        if (error || !data?.length) {
          setCases(SEED_CASES)
        } else {
          setCases(data as Case[])
        }
      } catch {
        setCases(SEED_CASES)
      }
      setLoading(false)
    }
    load()
  }, [])

  const filtered = cases.filter(c => {
    const matchSearch = c.claimant_name.toLowerCase().includes(search.toLowerCase()) ||
      (c.claim_number ?? '').toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'All' || c.status === filterStatus
    return matchSearch && matchStatus
  })

  // Stats
  const overdue = cases.filter(c => c.due_date && isPast(new Date(c.due_date)) && !['Delivered','Billed','Closed'].includes(c.status)).length
  const dueSoon = cases.filter(c => c.due_date && isWithinInterval(new Date(c.due_date), { start: new Date(), end: addDays(new Date(), 7) }) && !['Delivered','Billed','Closed'].includes(c.status)).length
  const active = cases.filter(c => !['Closed','Delivered','Billed'].includes(c.status)).length

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Case Pipeline</h1>
          <p className="text-gray-500 text-sm mt-1">{cases.length} total cases</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-white rounded-lg text-sm font-medium" style={{ background: '#1B2A4A' }}>
          <Plus size={16} /> New Case
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center">
              <AlertCircle size={18} className="text-red-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{overdue}</div>
              <div className="text-xs text-gray-500">Overdue</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-yellow-50 flex items-center justify-center">
              <Clock size={18} className="text-yellow-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{dueSoon}</div>
              <div className="text-xs text-gray-500">Due This Week</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center">
              <CheckCircle size={18} style={{ color: '#00B48C' }} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{active}</div>
              <div className="text-xs text-gray-500">Active Cases</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search claimant or case #..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
          />
        </div>
        <div className="relative">
          <Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as CaseStatus | 'All')}
            className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none appearance-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Case List */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading cases...</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(c => (
            <Link
              key={c.id}
              to={`/cases/${c.id}`}
              className={`block bg-white rounded-xl p-4 border border-gray-100 hover:shadow-md transition-shadow ${urgencyClass(c.due_date, c.status)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-semibold text-gray-900">{c.claimant_name}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>{c.claim_number ?? '—'}</span>
                    {c.insurance_carrier && <span>{c.insurance_carrier}</span>}
                    {c.assigned_provider && <span>→ {c.assigned_provider}</span>}
                  </div>
                </div>
                <div className="text-right ml-4 flex-shrink-0">
                  {c.due_date && (
                    <div className={`text-sm font-medium ${c.due_date && isPast(new Date(c.due_date)) && !['Delivered','Billed','Closed'].includes(c.status) ? 'text-red-600' : 'text-gray-600'}`}>
                      Due {format(new Date(c.due_date), 'MMM d')}
                    </div>
                  )}
                  <div className="text-xs text-gray-400 mt-0.5">
                    Received {c.date_received ? format(new Date(c.date_received), 'MMM d') : '—'}
                  </div>
                </div>
              </div>
            </Link>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">No cases match your filters</div>
          )}
        </div>
      )}
    </div>
  )
}
