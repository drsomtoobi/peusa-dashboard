type AnyStatus = string

const CONFIG: Record<string, { bg: string; text: string; dot: string }> = {
  'Received':   { bg: '#F3F4F6', text: '#374151', dot: '#9CA3AF' },
  'Validated':  { bg: '#EEF2FF', text: '#4338CA', dot: '#818CF8' },
  'Assigned':   { bg: '#EFF6FF', text: '#1D4ED8', dot: '#3B82F6' },
  'In Review':  { bg: '#FFFBEB', text: '#B45309', dot: '#F59E0B' },
  'QA Pending': { bg: '#FFF7ED', text: '#C2410C', dot: '#FB923C' },
  'QA Passed':  { bg: '#F0FDF4', text: '#15803D', dot: '#22C55E' },
  'Delivered':  { bg: '#ECFDF5', text: '#065F46', dot: '#10B981' },
  'Billed':     { bg: '#F5F3FF', text: '#6D28D9', dot: '#A78BFA' },
  'Closed':     { bg: '#F9FAFB', text: '#6B7280', dot: '#9CA3AF' },
  // Billing statuses
  'Unpaid':     { bg: '#FFF7ED', text: '#C2410C', dot: '#FB923C' },
  'Paid':       { bg: '#F0FDF4', text: '#15803D', dot: '#22C55E' },
  'Overdue':    { bg: '#FEF2F2', text: '#B91C1C', dot: '#EF4444' },
  'Disputed':   { bg: '#FDF4FF', text: '#7E22CE', dot: '#C084FC' },
  // Report statuses
  'Pending':    { bg: '#F3F4F6', text: '#374151', dot: '#9CA3AF' },
  'In Progress':{ bg: '#EFF6FF', text: '#1D4ED8', dot: '#3B82F6' },
  'Completed':  { bg: '#ECFDF5', text: '#065F46', dot: '#10B981' },
}

const FALLBACK = { bg: '#F3F4F6', text: '#374151', dot: '#9CA3AF' }

export default function StatusBadge({ status }: { status: AnyStatus }) {
  const c = CONFIG[status] ?? FALLBACK
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: '3px 9px',
      borderRadius: 999,
      fontSize: 11.5,
      fontWeight: 600,
      letterSpacing: '0.01em',
      background: c.bg,
      color: c.text,
      whiteSpace: 'nowrap',
    }}>
      <span style={{
        width: 5, height: 5,
        borderRadius: '50%',
        background: c.dot,
        display: 'inline-block',
        flexShrink: 0,
      }} />
      {status}
    </span>
  )
}
