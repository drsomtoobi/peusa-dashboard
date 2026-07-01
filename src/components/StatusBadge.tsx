import type { CaseStatus } from '../types'

type AnyStatus = CaseStatus | 'Unpaid' | 'Paid' | 'Overdue' | 'Disputed' | 'Pending' | 'In Progress' | 'Completed' | string

const CONFIG: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  'Received':   { bg: 'rgba(148,163,184,0.12)', text: '#64748B', dot: '#94A3B8', label: 'Received' },
  'Validated':  { bg: 'rgba(99,102,241,0.1)',   text: '#6366F1', dot: '#818CF8', label: 'Validated' },
  'Assigned':   { bg: 'rgba(59,130,246,0.1)',   text: '#3B82F6', dot: '#60A5FA', label: 'Assigned' },
  'In Review':  { bg: 'rgba(245,158,11,0.1)',   text: '#D97706', dot: '#F59E0B', label: 'In Review' },
  'QA Pending': { bg: 'rgba(249,115,22,0.1)',   text: '#EA580C', dot: '#FB923C', label: 'QA Pending' },
  'QA Passed':  { bg: 'rgba(16,185,129,0.1)',   text: '#059669', dot: '#34D399', label: 'QA Passed' },
  'Delivered':  { bg: 'rgba(0,180,140,0.1)',    text: '#00907A', dot: '#00B48C', label: 'Delivered' },
  'Billed':     { bg: 'rgba(139,92,246,0.1)',   text: '#7C3AED', dot: '#A78BFA', label: 'Billed' },
  'Closed':     { bg: 'rgba(15,23,42,0.07)',    text: '#475569', dot: '#64748B', label: 'Closed' },
}

const FALLBACK = { bg: 'rgba(148,163,184,0.12)', text: '#64748B', dot: '#94A3B8' }

export default function StatusBadge({ status }: { status: AnyStatus }) {
  const c = CONFIG[status] ?? { ...FALLBACK, label: status }
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      padding: '3px 9px',
      borderRadius: '999px',
      fontSize: '11px',
      fontWeight: 600,
      letterSpacing: '0.02em',
      background: c.bg,
      color: c.text,
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: c.dot, display: 'inline-block', flexShrink: 0 }} />
      {c.label}
    </span>
  )
}
