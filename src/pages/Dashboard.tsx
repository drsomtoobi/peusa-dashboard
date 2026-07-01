import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, SlidersHorizontal, AlertCircle, Clock, CheckCircle, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Case, CaseStatus } from '../types'
import StatusBadge from '../components/StatusBadge'
import { format, isPast, isWithinInterval, addDays } from 'date-fns'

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

  return (
    <div style={{ padding: '24px 28px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0F1E3C', margin: 0, letterSpacing: '-0.3px' }}>
            Case Pipeline
          </h1>
          <p style={{ fontSize: 13, color: '#94A3B8', margin: '3px 0 0', fontWeight: 400 }}>
            {cases.length} total · {active} active
          </p>
        </div>
        <button className="btn-primary">
          <Plus size={14} /> New Case
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Overdue', value: overdue, icon: AlertCircle, color: '#EF4444', bg: 'rgba(239,68,68,0.08)', bar: '#EF4444' },
          { label: 'Due This Week', value: dueSoon, icon: Clock, color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', bar: '#F59E0B' },
          { label: 'Active Cases', value: active, icon: CheckCircle, color: '#00B48C', bg: 'rgba(0,180,140,0.08)', bar: '#00B48C' },
        ].map(({ label, value, icon: Icon, color, bg, bar }) => (
          <div key={label} style={{
            background: 'white',
            borderRadius: 16,
            border: '1px solid rgba(0,0,0,0.06)',
            padding: '16px 20px',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: bar, opacity: 0.7 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#0F1E3C', lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 3, fontWeight: 500 }}>{label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input
            type="text"
            placeholder="Search claimant or case #..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-base"
            style={{ paddingLeft: 36, width: '100%' }}
          />
        </div>
        <div style={{ position: 'relative' }}>
          <SlidersHorizontal size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as CaseStatus | 'All')}
            className="input-base"
            style={{ paddingLeft: 32, paddingRight: 12, appearance: 'none', cursor: 'pointer', minWidth: 160 }}
          >
            <option value="All">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Section label */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {filtered.length} {filtered.length === 1 ? 'Case' : 'Cases'}
        </span>
      </div>

      {/* Case List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[1,2,3].map(i => (
            <div key={i} style={{ height: 76, borderRadius: 16, background: 'white', border: '1px solid rgba(0,0,0,0.06)', animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map(c => {
            const urgency = getUrgency(c.due_date, c.status)
            const urgencyColor = urgency === 'red' ? '#EF4444' : urgency === 'yellow' ? '#F59E0B' : '#10B981'
            return (
              <Link
                key={c.id}
                to={`/cases/${c.id}`}
                style={{
                  display: 'block',
                  background: 'white',
                  borderRadius: 14,
                  border: '1px solid rgba(0,0,0,0.06)',
                  padding: '14px 18px',
                  textDecoration: 'none',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  transition: 'box-shadow 0.2s ease, transform 0.2s ease',
                  borderLeft: urgency ? `3px solid ${urgencyColor}` : '3px solid transparent',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'
                  ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'
                  ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5 }}>
                      {/* Avatar */}
                      <div style={{
                        width: 32, height: 32, borderRadius: 10, flexShrink: 0,
                        background: 'linear-gradient(135deg, #0F1E3C, #1B2A4A)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 11, fontWeight: 700, color: 'white', letterSpacing: '0.5px'
                      }}>
                        {c.claimant_name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, fontSize: 14, color: '#0F1E3C' }}>{c.claimant_name}</span>
                      <StatusBadge status={c.status} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 42 }}>
                      <span style={{ fontSize: 12, color: '#64748B', fontFamily: 'monospace', fontWeight: 500 }}>{c.claim_number ?? '—'}</span>
                      {c.insurance_carrier && <span style={{ fontSize: 12, color: '#94A3B8' }}>{c.insurance_carrier}</span>}
                      {c.attorney && <span style={{ fontSize: 12, color: '#94A3B8' }}>{c.attorney}</span>}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
                    {c.due_date && (
                      <div>
                        <div style={{
                          fontSize: 12, fontWeight: 600,
                          color: urgency === 'red' ? '#EF4444' : '#475569'
                        }}>
                          Due {format(new Date(c.due_date), 'MMM d')}
                        </div>
                        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
                          Rcvd {c.date_received ? format(new Date(c.date_received), 'MMM d') : '—'}
                        </div>
                      </div>
                    )}
                    <ChevronRight size={15} style={{ color: '#CBD5E1' }} />
                  </div>
                </div>
              </Link>
            )
          })}
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#94A3B8', fontSize: 14 }}>
              No cases match your filters
            </div>
          )}
        </div>
      )}
    </div>
  )
}
