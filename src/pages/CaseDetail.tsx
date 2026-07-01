import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { ArrowLeft, FileText, User, Calendar } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Case } from '../types'
import StatusBadge from '../components/StatusBadge'
import { format } from 'date-fns'

const SEED: Record<string, Case> = {
  '1': { id:'1', claimant_name:'James Martinez', claimant_dob:'1978-03-15', claim_number:'CA-2026-001', attorney:'Smith & Associates', insurance_carrier:'State Fund', employer:'Metro Construction', date_received:'2026-06-01', due_date:'2026-07-01', assigned_provider:'Dr. Obi', status:'In Review', notes:'Complex orthopedic case with psychiatric overlay. Claimant reports significant depression and anxiety following workplace injury. Prior treatment with Dr. Williams (therapist) for 6 months.', created_at:'2026-06-01T10:00:00Z', updated_at:'2026-06-15T14:00:00Z' },
  '2': { id:'2', claimant_name:'Linda Chen', claimant_dob:'1985-07-22', claim_number:'CA-2026-002', attorney:'Rodriguez Law', insurance_carrier:'Zenith Insurance', employer:'Bay Area Hospital', date_received:'2026-06-05', due_date:'2026-06-30', assigned_provider:'Dr. Obi', status:'QA Pending', notes:'PTSD following workplace incident. Report draft complete, awaiting QA review.', created_at:'2026-06-05T09:00:00Z', updated_at:'2026-06-20T11:00:00Z' },
  '3': { id:'3', claimant_name:'Robert Johnson', claimant_dob:'1965-11-08', claim_number:'NY-2026-015', attorney:'Cohen & Partners', insurance_carrier:'Liberty Mutual', employer:'NYC Transit', date_received:'2026-06-10', due_date:'2026-07-10', assigned_provider:'Dr. Obi', status:'Assigned', notes:'Depression and anxiety following accident. Evaluation scheduled for next week.', created_at:'2026-06-10T08:00:00Z', updated_at:'2026-06-10T08:00:00Z' },
  '4': { id:'4', claimant_name:'Maria Gonzalez', claimant_dob:'1990-02-14', claim_number:'CA-2026-003', attorney:'Hernandez & Vega', insurance_carrier:'Employers Holdings', employer:'Pacific Foods Inc', date_received:'2026-05-20', due_date:'2026-06-20', assigned_provider:'Dr. Obi', status:'Delivered', notes:'MDD evaluation complete. Report delivered June 18.', created_at:'2026-05-20T10:00:00Z', updated_at:'2026-06-18T16:00:00Z' },
  '5': { id:'5', claimant_name:'David Kim', claimant_dob:'1972-09-30', claim_number:'CA-2026-004', attorney:'Park Law Group', insurance_carrier:'Applied Underwriters', employer:'Samsung Electronics', date_received:'2026-06-15', due_date:'2026-07-15', assigned_provider:'Dr. Obi', status:'Received', notes:'New case — records pending from attorney.', created_at:'2026-06-15T14:00:00Z', updated_at:'2026-06-15T14:00:00Z' },
}

const STATUS_FLOW = ['Received','Validated','Assigned','In Review','QA Pending','QA Passed','Delivered','Billed','Closed']

export default function CaseDetail() {
  const { id } = useParams<{ id: string }>()
  const [caseData, setCaseData] = useState<Case | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    async function load() {
      try {
        const { data, error } = await supabase.from('cases').select('*').eq('id', id).single()
        if (error || !data) {
          setCaseData(SEED[id ?? ''] ?? null)
        } else {
          setCaseData(data as Case)
        }
      } catch {
        setCaseData(SEED[id ?? ''] ?? null)
      }
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <div className="p-6 text-gray-400">Loading...</div>
  if (!caseData) return <div className="p-6 text-gray-400">Case not found.</div>

  const statusIdx = STATUS_FLOW.indexOf(caseData.status)

  return (
    <div className="p-6 max-w-5xl">
      {/* Back */}
      <Link to="/" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={15} /> Back to Pipeline
      </Link>

      {/* Header */}
      <div className="bg-white rounded-xl p-6 border border-gray-100 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{caseData.claimant_name}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-gray-500 text-sm">{caseData.claim_number}</span>
              <StatusBadge status={caseData.status} />
            </div>
          </div>
          {caseData.due_date && (
            <div className="text-right">
              <div className="text-sm text-gray-500">Due Date</div>
              <div className="text-lg font-semibold text-gray-900">{format(new Date(caseData.due_date), 'MMM d, yyyy')}</div>
            </div>
          )}
        </div>

        {/* Status timeline */}
        <div className="flex items-center gap-1 mt-4">
          {STATUS_FLOW.map((s, i) => (
            <div key={s} className="flex items-center">
              <div className={`w-2 h-2 rounded-full ${i <= statusIdx ? 'bg-teal-500' : 'bg-gray-200'}`} />
              {i < STATUS_FLOW.length - 1 && (
                <div className={`h-0.5 w-8 ${i < statusIdx ? 'bg-teal-500' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>Received</span>
          <span>Closed</span>
        </div>
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-gray-700">
            <User size={14} style={{ color: '#00B48C' }} /> Claimant Info
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">DOB</span><span>{caseData.claimant_dob ? format(new Date(caseData.claimant_dob), 'MMM d, yyyy') : '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Attorney</span><span>{caseData.attorney ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Carrier</span><span>{caseData.insurance_carrier ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Employer</span><span>{caseData.employer ?? '—'}</span></div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-gray-700">
            <Calendar size={14} style={{ color: '#00B48C' }} /> Case Metadata
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Received</span><span>{caseData.date_received ? format(new Date(caseData.date_received), 'MMM d, yyyy') : '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Due Date</span><span>{caseData.due_date ? format(new Date(caseData.due_date), 'MMM d, yyyy') : '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Provider</span><span>{caseData.assigned_provider ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Updated</span><span>{format(new Date(caseData.updated_at), 'MMM d, yyyy')}</span></div>
          </div>
        </div>
      </div>

      {/* Notes */}
      {caseData.notes && (
        <div className="bg-white rounded-xl p-4 border border-gray-100 mb-6">
          <div className="text-sm font-semibold text-gray-700 mb-2">Notes</div>
          <p className="text-sm text-gray-600 leading-relaxed">{caseData.notes}</p>
        </div>
      )}

      {/* QA Panel placeholder */}
      <div className="bg-white rounded-xl p-6 border border-gray-100">
        <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-700">
          <FileText size={14} style={{ color: '#00B48C' }} /> QA Agent
        </div>
        <p className="text-sm text-gray-500 mb-4">Paste the report text below to run a QA analysis using Claude AI. The agent checks completeness, CA workers' comp case law compliance, AMA Guides adherence, and apportionment analysis.</p>
        <textarea
          className="w-full h-32 border border-gray-200 rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-teal-400"
          placeholder="Paste report text here..."
        />
        <button
          className="mt-3 px-4 py-2 text-white text-sm rounded-lg font-medium"
          style={{ background: '#1B2A4A' }}
        >
          Run QA Analysis
        </button>
      </div>
    </div>
  )
}
