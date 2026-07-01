export type CaseStatus =
  | 'Received'
  | 'Validated'
  | 'Assigned'
  | 'In Review'
  | 'QA Pending'
  | 'QA Passed'
  | 'Delivered'
  | 'Billed'
  | 'Closed'

export interface Case {
  id: string
  claimant_name: string
  claimant_dob: string | null
  claim_number: string | null
  attorney: string | null
  insurance_carrier: string | null
  employer: string | null
  date_received: string | null
  due_date: string | null
  assigned_provider: string | null
  status: CaseStatus
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Document {
  id: string
  case_id: string
  file_name: string
  file_url: string | null
  doc_type: string | null
  uploaded_at: string
}

export interface Report {
  id: string
  case_id: string
  report_type: string | null
  status: string
  due_date: string | null
  delivered_at: string | null
  content_draft: string | null
  content_final: string | null
}

export interface BillingRecord {
  id: string
  case_id: string
  invoice_number: string | null
  invoice_date: string | null
  amount: number
  status: 'Unpaid' | 'Paid' | 'Overdue'
  paid_at: string | null
  payment_method: string | null
}

export interface ActivityEvent {
  id: string
  case_id: string | null
  event_type: string
  event_data: Record<string, unknown> | null
  created_at: string
}
