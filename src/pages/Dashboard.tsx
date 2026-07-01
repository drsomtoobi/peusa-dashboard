import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, SlidersHorizontal, AlertCircle, Clock, CheckCircle, ChevronRight, TrendingUp } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Case, CaseStatus } from '../types'
import StatusBadge from '../components/StatusBadge'
import { format, isPast, isWithinInterval, addDays } from 'date-fns'

const NAVY = '#1E3A5F'

const STATUSES: CaseStatus[] = [
  'Received','Validated','Assigned','In Review','QA Pending','QA Passed','Delivered','Billed','Closed'
]

const SEED_CASES: Case[] = [
  { id:'1', claimant_name:'James Martinez', claimant_dob:'1978-03-15', claim_number:'CA-2026-001', attorney:'Smith & Associates', insurance_carrier:'State Fund', employer:'Metro Construction', date_received:'2026-06-01', due_date:'2026-07-01', assigned_provider:'Dr. Obi', status:'In Review', notes:'Complex orthopedic case with psychiatric overlay', created_at:'2026-06-01T10:00:00Z', updated_at:'2026-06-15T14:00:00Z' },
  { id:'2', claimant_name:'Linda Chen', claimant_dob:'1985-07-22', claim_number:'CA-2026-002', attorney:'Rodriguez Law', insurance_carrier:'Zenith Insurance', employer:'Bay Area Hospital', date_received:'2026-06-05', due_date:'2026-06-30', assigned_provider:'Dr. Obi', status:'QA Pending', notes:'PTSD following workplace incident', created_at:'2026-06-05T09:00:00Z', updated_at:'2026-06-20T11:00:00Z' },
  { id:'3', claimant_name:'Robert Johnson', claimant_dob:'1965-11-08', claim_number:'NY-2026-015', attorney:'Cohen & Partners', insurance_carrier:'Liberty Mutual', employer:'NYC Transit', date_received:'2026-06-10', due_date:'2026-07-10', assigned_provider:'Dr. Obi', status:'Assigned', notes:'Depression and anxiety following accident', created_at:'2026-06-10T08:00:00Z', updated_at:'2026-06-10T08:00:00Z' },
  { id:'4', claimant_name:'Maria Gonzalez', claimant_dob:'1990-02-14', claim_number:'CA-2026-003', attorney:'Hernandez & Vega', insurance_carrier:'Employers Holdings', employer:'Pacific Foods Inc', date_received:'2026-05-20', due_date:'2026-06-20', assigned_provider:'Dr. Obi', status:'Delivered', notes:'MDD evaluation complete', created_at:'2026-05-20T10:00:00Z', updated_at:'2026-06-18T16:00:00Z' },
  { id:'5', claimant_name:'David Kim', claimant_dob:'1972-09-30', claim_number:'CA-2026-004', attorney:'Park Law Group', insurance_carrier:'Applied Underwriters', employer:'Samsung Electronics', date_received:'2026-06-15', due_date:'2026-07-15', assigned_provider:'Dr. Obi', status:'Received', notes:'New case — records pending', created_at:'2026-06-15T14:00:00Z', updated_at:'2026-06-15T14:00:00Z' },
]

function getUrgency(dueDate: string | null, status: CaseStatus) {
  if (!dueDate || ['Delivered','Closed','Billed'].includes(status)) return null
  const due = new Date(dueDate)
  if (isPast(due)) return 'red'
  if (isWithinInterval(due, { start: new Date(), end: addDays(new Date(), 7) })) return 'yellow'
  return 'green'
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
        if (error || !data?.length) setCases(SEED_CASES)
        else setCases(data as Case[])
      } catch { setCases(SEED_CASES) }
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

  const overdue = cases.filter(c => c.due_date && isPast(new Date(c.due_date)) && !['Delivered','Billed','Closed'].includes(c.status)).length
  const dueSoon = cases.filter(c => c.due_date && isWithinInterval(new Date(c.due_date), { start: new Date(), end: addDays(new Date(), 7) }) && !['Delivered','Billed','Closed'].includes(c.status)).length
  const active = cases.filter(c => !['Closed','Delivered','Billed'].includes(c.status)).length
  const delivered = cases.filter(c => ['Delivered','Billed','Closed'].includes(c.status)).length

  return (
    <div style={{ padding: '24px 28px', maxWidth: 1100 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: NAVY, margin: 0, letterSpacing: '-0.2px' }}>
            Case Pipeline
          </h1>
          <p style={{ fontSize: 13, color: '#6B7280', margin: '4px 0 0', fontWeight: 400 }}>
            Psychiatric IME & File Review Cases
          </p>
        </div>
        <button className="btn-primary">
          <Plus size={14} /> New Case
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Overdue', value: overdue, icon: AlertCircle, iconColor: '#DC2626', bg: '#FEF2F2', borderTop: '#DC2626' },
          { label: 'Due This Week', value: dueSoon, icon: Clock, iconColor: '#D97706', bg: '#FFFBEB', borderTop: '#F59E0B' },
          { label: 'Active Cases', value: active, icon: TrendingUp, iconColor: NAVY, bg: '#EFF6FF', borderTop: NAVY },
          { label: 'Completed', value: delivered, icon: CheckCircle, iconColor: '#059669', bg: '#ECFDF5', borderTop: '#10B981' },
        ].map(({ label, value, icon: Icon, iconColor, bg, borderTop }) => (
          <div key={label} style={{
            background: 'white',
            borderRadius: 10,
            border: '1px solid #E5E7EB',
            padding: '16px 18px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: borderTop }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
              <div style={{ width: 30, height: 30, borderRadius: 7, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={15} style={{ color: iconColor }} />
              </div>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
          <Search size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
          <input
            type="text"
            placeholder="Search claimant or case #..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-base"
            style={{ paddingLeft: 33, width: '100%' }}
          />
        </div>
        <div style={{ position: 'relative' }}>
          <SlidersHorizontal size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as CaseStatus | 'All')}
            className="input-base"
            style={{ paddingLeft: 30, paddingRight: 12, appearance: 'none', cursor: 'pointer', minWidth: 155 }}
          >
            <option value="All">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <span style={{ fontSize: 12, color: '#9CA3AF', marginLeft: 4 }}>
          {filtered.length} {filtered.length === 1 ? 'case' : 'cases'}
        </span>
      </div>

      {/* Column headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 120px 150px 100px 80px',
        padding: '6px 16px',
        marginBottom: 4,
        fontSize: 11,
        fontWeight: 700,
        color: '#9CA3AF',
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
      }}>
        <span>Claimant</span>
        <span>Claim #</span>
        <span>Insurance</span>
        <span>Status</span>
        <span style={{ textAlign: 'right' }}>Due</span>
      </div>

      {/* Cases */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[1,2,3,4].map(i => (
            <div key={i} className="skeleton" style={{ height: 64, borderRadius: 10 }} />
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {filtered.map(c => {
            const urgency = getUrgency(c.due_date, c.status)
            const leftColor = urgency === 'red' ? '#DC2626' : urgency === 'yellow' ? '#F59E0B' : urgency === 'green' ? '#10B981' : '#E5E7EB'
            return (
              <Link
                key={c.id}
                to={`/cases/${c.id}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 120px 150px 100px 80px',
                  alignItems: 'center',
                  background: 'white',
                  borderRadius: 10,
                  border: '1px solid #E5E7EB',
                  borderLeft: `3px solid ${leftColor}`,
                  padding: '13px 16px',
                  textDecoration: 'none',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                  transition: 'box-shadow 0.15s, transform 0.15s',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.boxShadow = '0 4px 12px rgba(30,58,95,0.1)'
                  el.style.transform = 'translateY(-1px)'
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.boxShadow = '0 1px 2px rgba(0,0,0,0.04)'
                  el.style.transform = 'translateY(0)'
                }}
              >
                {/* Claimant */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: 7, flexShrink: 0,
                    background: NAVY,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10.5, fontWeight: 700, color: 'white', letterSpacing: '0.5px',
                  }}>
                    {c.claimant_name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0A0A0A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.claimant_name}
                    </div>
                    {c.attorney && (
                      <div style={{ fontSize: 11.5, color: '#9CA3AF', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {c.attorney}
                      </div>
                    )}
                  </div>
                </div>

                {/* Claim # */}
                <div style={{ fontSize: 12, color: '#374151', fontFamily: 'monospace', fontWeight: 500 }}>
                  {c.claim_number ?? '—'}
                </div>

                {/* Insurance */}
                <div style={{ fontSize: 12.5, color: '#4B5563', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.insurance_carrier ?? '—'}
                </div>

                {/* Status */}
                <div>
                  <StatusBadge status={c.status} />
                </div>

                {/* Due date */}
                <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                  {c.due_date && (
                    <span style={{
                      fontSize: 12, fontWeight: 600,
                      color: urgency === 'red' ? '#DC2626' : '#374151',
                    }}>
                      {format(new Date(c.due_date), 'MMM d')}
                    </span>
                  )}
                  <ChevronRight size={13} style={{ color: '#D1D5DB', flexShrink: 0 }} />
                </div>
              </Link>
            )
          })}
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '56px 0', color: '#9CA3AF', fontSize: 14 }}>
              No cases match your filters
            </div>
          )}
        </div>
      )}
    </div>
  )
}
