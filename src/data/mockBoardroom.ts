import {
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CandlestickChart,
  Database,
  FileSearch,
  Megaphone,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react'
import type {
  AccessLevel,
  Invitee,
  PermissionLevel,
  Persona,
  PersonaRelation,
  SessionFile,
} from '../types'

export const mockPersonas: Persona[] = [
  {
    id: 'cto',
    role: 'CTO',
    shortRole: 'CTO',
    expertise: 'Architecture, integration, platform scale',
    color: '#56614c',
    icon: Building2,
    status: 'Thinking',
    take: '—',
    reasons: ['Platform fit still being modeled', 'Integration mapping in progress'],
    counsel: 'Awaiting technical response.',
    timeLabel: 'Standby',
    debateStatus: 'Signal stabilizing',
    isSelected: true,
  },
  {
    id: 'cfo',
    role: 'CFO',
    shortRole: 'CFO',
    expertise: 'Valuation, margins, capital efficiency',
    color: '#788263',
    icon: CandlestickChart,
    status: 'Thinking',
    take: '—',
    reasons: ['Financial review is ingesting growth and margin history'],
    counsel: 'Awaiting financial response.',
    timeLabel: 'Standby',
    isSelected: true,
  },
  {
    id: 'gc',
    role: 'General Counsel',
    shortRole: 'GC',
    expertise: 'Liability, diligence, legal exposure',
    color: '#6a695c',
    icon: Scale,
    status: 'Thinking',
    take: '—',
    reasons: ['Legal diligence is still reviewing exposure and deal terms'],
    counsel: 'Awaiting legal response.',
    timeLabel: 'Standby',
    isSelected: true,
  },
  {
    id: 'cmo',
    role: 'CMO',
    shortRole: 'CMO',
    expertise: 'Brand leverage, demand capture, positioning',
    color: '#8f876f',
    icon: Megaphone,
    status: 'Responded',
    take: 'Strong strategic fit for market expansion and brand authority.',
    reasons: [
      'Strengthens product story in analytics',
      'Expands enterprise reach',
      'Creates brand halo in a premium category',
    ],
    counsel: 'Proceed, but invest early in positioning and launch narrative.',
    timeLabel: '01:58',
    isSelected: true,
  },
  {
    id: 'cos',
    role: 'Chief of Staff',
    shortRole: 'COS',
    expertise: 'Execution risk, operating cadence, priorities',
    color: '#67604f',
    icon: BriefcaseBusiness,
    status: 'Responded',
    take: 'Execution risk is the deciding factor more than pure strategy.',
    reasons: [
      'Too many concurrent bets already underway',
      'Leadership bandwidth is tight',
      'Change management cost will be non-trivial',
    ],
    counsel: 'Approve only with a tightly sequenced integration plan.',
    timeLabel: '02:31',
    isSelected: true,
  },
  {
    id: 'ds',
    role: 'Data Scientist',
    shortRole: 'DS',
    expertise: 'Model advantage, data moat, product defensibility',
    color: '#8d9481',
    icon: Database,
    status: 'Responded',
    take: 'Strong product and data moat make the upside credible.',
    reasons: [
      'Proprietary data is genuinely valuable',
      'Models outperform current benchmarks',
      'High switching costs support retention',
    ],
    counsel: 'Approve, but protect data retention in the deal terms.',
    timeLabel: '02:05',
    isSelected: true,
  },
  {
    id: 'sec',
    role: 'Security Officer',
    shortRole: 'SEC',
    expertise: 'Security posture, compliance, risk containment',
    color: '#73675e',
    icon: ShieldCheck,
    status: 'Thinking',
    take: '—',
    reasons: ['Security review still synthesizing evidence', 'Vendor chain assessment in progress'],
    counsel: 'Hold for final review.',
    timeLabel: 'EST. 00:20',
    isSelected: true,
  },
  {
    id: 'people',
    role: 'People Lead',
    shortRole: 'HR',
    expertise: 'Org design, talent overlap, retention',
    color: '#97927d',
    icon: Users,
    status: 'Waiting',
    take: '—',
    reasons: ['Waiting for active debate handoff'],
    counsel: 'No final people counsel yet.',
    timeLabel: 'WAITING',
    isSelected: true,
  },
]

export const mockFiles: SessionFile[] = [
  {
    id: 'brief',
    name: 'Acquisition-Brief.pdf',
    extension: 'PDF',
    size: '4.2 MB',
    uploadedAt: '2 minutes ago',
    status: 'Extracted',
    extractedState: '12 pages processed successfully',
    content: `Executive summary

Target: NovaMetric
Proposed purchase price: $120M
Primary rationale: expand enterprise analytics footprint and accelerate entry into regulated verticals.

Key open questions
- Is the current revenue multiple supportable?
- Can platform integration happen inside two quarters?
- Will top talent remain through the transition?`,
  },
  {
    id: 'financials',
    name: 'NovaMetric-Financials.xlsx',
    extension: 'XLSX',
    size: '1.1 MB',
    uploadedAt: '2 minutes ago',
    status: 'Uploaded',
    extractedState: 'Structured sheet available for parsing',
    content: `Sheet summary

ARR: $28.4M
YoY growth: 31%
Gross margin: 71%
Net retention: 118%
Requested multiple: 4.2x current run-rate revenue

Notes
- CAC payback stretched from 14 to 18 months
- Pipeline quality improved in enterprise segment`,
  },
  {
    id: 'risk',
    name: 'Risk-Assessment.docx',
    extension: 'DOCX',
    size: '812 KB',
    uploadedAt: '1 minute ago',
    status: 'Processing',
    extractedState: 'Text extraction queued',
    content: `Risk memo

Operational risk: medium-high
Security risk: medium
Regulatory risk: medium

Mitigations proposed
- phased integration schedule
- retention packages for key leadership
- expanded diligence on data residency and subprocessors`,
  },
]

export const mockInvitees: Invitee[] = [
  { id: 'maya', email: 'maya@company.com' },
  { id: 'arjun', email: 'arjun@company.com' },
]

export const defaultQuery =
  'Evaluate the proposal to acquire NovaMetric, a B2B analytics startup, for $120M.'

export const personaResponseContent: Record<
  string,
  { take: string; reasons: string[]; counsel: string; timeLabel: string }
> = {
  cfo: {
    take: 'The valuation is aggressive relative to current financial performance.',
    reasons: [
      'Revenue multiple is 2.4x peer median',
      'Integration and CAC risk are still elevated',
      'Path to profitability remains unclear',
    ],
    counsel: 'Proceed only if price is reduced below $90M.',
    timeLabel: '02:14',
  },
  gc: {
    take: 'The deal is viable, but only with stronger diligence and indemnity controls.',
    reasons: [
      'Commercial exposure is negotiable before close',
      'IP ownership appears clean but still needs confirmation',
      'Data-handling commitments must be tightened in writing',
    ],
    counsel: 'Proceed with indemnities, reps, and a diligence appendix.',
    timeLabel: '01:49',
  },
  cto: {
    take: 'The platform fit is sound, but migration sequencing will make or break value capture.',
    reasons: [
      'Core architecture is compatible with our stack',
      'Identity and data pipelines need a staged merge',
      'Resourcing the integration team is non-optional',
    ],
    counsel: 'Proceed only with a phased technical integration plan.',
    timeLabel: '02:02',
  },
  cmo: {
    take: 'Strong strategic fit for market expansion and brand authority.',
    reasons: [
      'Strengthens product story in analytics',
      'Expands enterprise reach',
      'Creates brand halo in a premium category',
    ],
    counsel: 'Proceed, but invest early in positioning and launch narrative.',
    timeLabel: '01:58',
  },
  cos: {
    take: 'Execution risk is the deciding factor more than pure strategy.',
    reasons: [
      'Too many concurrent bets already underway',
      'Leadership bandwidth is tight',
      'Change management cost will be non-trivial',
    ],
    counsel: 'Approve only with a tightly sequenced integration plan.',
    timeLabel: '02:31',
  },
  ds: {
    take: 'Strong product and data moat make the upside credible.',
    reasons: [
      'Proprietary data is genuinely valuable',
      'Models outperform current benchmarks',
      'High switching costs support retention',
    ],
    counsel: 'Approve, but protect data retention in the deal terms.',
    timeLabel: '02:05',
  },
  sec: {
    take: 'The security posture is acceptable if vendor and data residency issues are closed before signing.',
    reasons: [
      'No immediate critical finding surfaced',
      'Vendor chain review needs one more diligence pass',
      'Access controls look mature enough for staged integration',
    ],
    counsel: 'Proceed with a security close-plan and explicit remediation checkpoints.',
    timeLabel: '02:11',
  },
  people: {
    take: 'Talent retention is manageable, but executive overlap must be handled carefully.',
    reasons: [
      'Key specialist talent is concentrated in a few leaders',
      'Org overlap will create uncertainty in middle management',
      'Retention plans should be attached to integration milestones',
    ],
    counsel: 'Proceed with named retention packages and a 90-day org design plan.',
    timeLabel: '01:44',
  },
}

export const debateScripts: Record<string, string> = {
  cfo: `Having reviewed the board's initial positions, I stand by my valuation concerns.

While CMO makes a strong case on strategic fit, the financial realities cannot be ignored.

I partially align with Chief of Staff on execution risk.

Challenge to the room: How do we justify this multiple when organic growth is already slowing?

Final counsel remains: Proceed only if price is reduced below $90M.`,
  gc: `From a legal standpoint, this is not a red-light deal, but it cannot be treated casually.

I support CFO's caution on valuation discipline and CTO's phased integration logic.

My challenge is directed at speed: if we move too quickly, we lose leverage on indemnities and data commitments.

Final counsel: proceed, but only with tighter diligence schedules, stronger reps, and a signed remediation appendix.`,
}

export const debateOrder = ['cfo', 'gc', 'cto', 'cmo', 'cos', 'ds', 'sec', 'people']
export const initialResponseOrder = ['cfo', 'gc', 'cto', 'cmo', 'cos', 'ds', 'sec', 'people']

export const personaRelations: Record<string, PersonaRelation> = {
  cfo: {
    personaId: 'cfo',
    backs: ['cos'],
    challenges: ['cmo'],
    evidenceFileIds: ['financials', 'brief'],
    confidence: 'High',
  },
  gc: {
    personaId: 'gc',
    backs: ['cfo', 'cto'],
    challenges: ['cmo'],
    evidenceFileIds: ['risk', 'brief'],
    confidence: 'High',
  },
  cto: {
    personaId: 'cto',
    backs: ['gc'],
    challenges: ['cmo'],
    evidenceFileIds: ['brief', 'risk'],
    confidence: 'Medium',
  },
  cmo: {
    personaId: 'cmo',
    backs: ['ds'],
    challenges: ['cfo'],
    evidenceFileIds: ['brief'],
    confidence: 'Medium',
  },
  cos: {
    personaId: 'cos',
    backs: ['cfo'],
    challenges: ['cmo'],
    evidenceFileIds: ['risk', 'brief'],
    confidence: 'High',
  },
  ds: {
    personaId: 'ds',
    backs: ['cmo'],
    challenges: ['cfo'],
    evidenceFileIds: ['financials'],
    confidence: 'Medium',
  },
  sec: {
    personaId: 'sec',
    backs: ['gc'],
    challenges: ['cmo'],
    evidenceFileIds: ['risk'],
    confidence: 'Low',
  },
  people: {
    personaId: 'people',
    backs: ['cos'],
    challenges: ['cfo'],
    evidenceFileIds: ['risk', 'brief'],
    confidence: 'Low',
  },
}

export const shareLink = 'boardroom.app/session/demo-7f82c1'
export const defaultAccessLevel: AccessLevel = 'Anyone with the link can view'
export const defaultPermissionLevel: PermissionLevel = 'Viewer'

export const sessionVerdict = {
  label: 'Final Verdict',
  headline: 'Conditional proceed with repricing and structured diligence.',
  summary:
    'The board supports the acquisition only if valuation is reduced and the deal closes with legal, security, and integration protections explicitly attached.',
  rationale: [
    'Strategic upside is real, especially across analytics distribution and enterprise positioning.',
    'Financial discipline remains the main constraint, with CFO and COS both flagging price and execution risk.',
    'Legal, security, and people concerns are manageable only if they are turned into signed close conditions.',
  ],
  conditions: [
    'Reprice the offer below the current $120M proposal.',
    'Attach an integration plan with named technical and operating owners.',
    'Close with indemnities, data-handling commitments, and remediation checkpoints in writing.',
    'Protect key talent through retention packages linked to the 90-day operating plan.',
  ],
}

export const sidebarNav = [
  { id: 'new', label: 'New Session', description: 'Start a fresh board review', icon: BarChart3, active: true },
  { id: 'history', label: 'Session Report', description: 'Open the full recommendation record', icon: FileSearch, active: false },
  { id: 'replays', label: 'Replays', description: 'Scrub the current recommendation record', icon: Database, active: false },
  { id: 'personas', label: 'Personas', description: 'Select and compare the board', icon: Users, active: false },
  { id: 'settings', label: 'Settings', description: 'Workspace behavior and view controls', icon: BriefcaseBusiness, active: false },
]
