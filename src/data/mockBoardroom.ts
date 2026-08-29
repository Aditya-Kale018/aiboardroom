import type { Leaning } from '../types'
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
  CurrentUser,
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
    title: 'Chief Technology Officer',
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
    leaning: 'Conditional' as Leaning,
  },
  {
    id: 'cfo',
    role: 'CFO',
    shortRole: 'CFO',
    title: 'Chief Financial Officer',
    expertise: 'Valuation, margins, capital efficiency',
    color: '#788263',
    icon: CandlestickChart,
    status: 'Thinking',
    take: '—',
    reasons: ['Financial review is ingesting growth and margin history'],
    counsel: 'Awaiting financial response.',
    timeLabel: 'Standby',
    isSelected: true,
    leaning: 'Against' as Leaning,
  },
  {
    id: 'gc',
    role: 'General Counsel',
    shortRole: 'GC',
    title: 'General Counsel',
    expertise: 'Liability, diligence, legal exposure',
    color: '#6a695c',
    icon: Scale,
    status: 'Thinking',
    take: '—',
    reasons: ['Legal diligence is still reviewing exposure and deal terms'],
    counsel: 'Awaiting legal response.',
    timeLabel: 'Standby',
    isSelected: true,
    leaning: 'Conditional' as Leaning,
  },
  {
    id: 'cmo',
    role: 'CMO',
    shortRole: 'CMO',
    title: 'Chief Marketing Officer',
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
    leaning: 'For' as Leaning,
  },
  {
    id: 'cos',
    role: 'Chief of Staff',
    shortRole: 'COS',
    title: 'Chief of Staff',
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
    leaning: 'Against' as Leaning,
  },
  {
    id: 'ds',
    role: 'Data Scientist',
    shortRole: 'DS',
    title: 'Data Scientist',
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
    leaning: 'For' as Leaning,
  },
  {
    id: 'sec',
    role: 'Security Officer',
    shortRole: 'SEC',
    title: 'Security Officer',
    expertise: 'Security posture, compliance, risk containment',
    color: '#73675e',
    icon: ShieldCheck,
    status: 'Thinking',
    take: '—',
    reasons: ['Security review still synthesizing evidence', 'Vendor chain assessment in progress'],
    counsel: 'Hold for final review.',
    timeLabel: 'EST. 00:20',
    isSelected: true,
    leaning: 'Conditional' as Leaning,
  },
  {
    id: 'people',
    role: 'People Lead',
    shortRole: 'HR',
    title: 'People Lead',
    expertise: 'Org design, talent overlap, retention',
    color: '#97927d',
    icon: Users,
    status: 'Waiting',
    take: '—',
    reasons: ['Waiting for active debate handoff'],
    counsel: 'No final people counsel yet.',
    timeLabel: 'WAITING',
    isSelected: true,
    leaning: 'Conditional' as Leaning,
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
  cto: `Technically this is a buy I can defend, but only in the sequence I am about to describe.

I agree with CMO that the platform story is strong, and I share CFO's discomfort with paying today for value we can only capture after a staged merge.

Identity and data pipelines have to move first; everything else waits behind them.

Challenge to the room: who is releasing the engineers for this, and what are we willing to stop doing to free them?

Final counsel: proceed only with a phased technical integration plan and a named integration lead.`,
  cmo: `I remain the most positive voice in this room, and I want to be precise about why.

CFO is right that the multiple is uncomfortable, but the brand and category position we are buying is not something we can build organically inside two years.

DS and I are aligned: the data moat is the story, and the story is what the market will price.

Challenge to the room: if we pass, what is our credible answer when a competitor announces this instead?

Final counsel: proceed, and fund the positioning and launch narrative from day one rather than after close.`,
  cos: `My concern has not moved, and the debate so far has reinforced it.

CTO just described a staged migration that needs a dedicated team. People Lead has flagged leadership overlap. Both land on the same constraint: bandwidth we do not currently have.

I do not disagree with CMO on strategy. I disagree that we can absorb this alongside the bets already in flight.

Challenge to the room: name the initiative we are willing to pause to make room for this one.

Final counsel: approve only with a tightly sequenced integration plan and something explicitly taken off the roadmap.`,
  ds: `From a product and data standpoint the upside here is real, and I want that on the record clearly.

The proprietary dataset outperforms our current benchmarks, and the switching costs are genuine, which supports the retention assumptions CFO is skeptical of.

Where I align with General Counsel: none of that value survives if data-handling and retention rights are loosely drafted.

Challenge to the room: are we buying the models, or the data rights underneath them? The price only makes sense if it is both.

Final counsel: approve, but protect data retention and model ownership explicitly in the deal terms.`,
  sec: `Security is not the blocker here, and I want to separate my position from the harder objections.

Nothing critical surfaced in review, and access controls look mature enough for the staged integration CTO described.

That said, the vendor chain needs one more pass, and data residency has to be closed before signing rather than after.

Challenge to the room: are we prepared to hold the close date if the vendor review comes back untidy?

Final counsel: proceed with a security close-plan and explicit remediation checkpoints written into the agreement.`,
  people: `The people risk here is manageable, but only if we stop treating it as a post-close problem.

Chief of Staff is right about bandwidth, and the overlap is sharpest exactly where CTO needs senior engineering attention.

Key specialist talent is concentrated in a few leaders; lose two of them and the integration plan the board is debating stops being executable.

Challenge to the room: who owns retention conversations, and do they begin before or after the announcement?

Final counsel: proceed with named retention packages and a 90-day org design plan tied to integration milestones.`,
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

export const currentUser: CurrentUser = {
  name: 'Alex Davis',
  initials: 'AD',
  title: 'Board Admin',
  email: 'admin@aiboardroom.local',
  organization: 'AvlokAI',
  memberSince: 'March 2024',
  focusAreas: ['Corporate development', 'Capital allocation', 'Executive governance'],
}

/** Short, role-specific lines cycled while an agent is still forming its position. */
export const thinkingSteps: Record<string, string[]> = {
  cfo: [
    'Pulling the revenue multiple against peer median',
    'Modelling CAC payback under the new plan',
    'Stress-testing the path to profitability',
    'Comparing the ask to our last three deals',
  ],
  gc: [
    'Reading the diligence appendix',
    'Checking IP ownership and assignment history',
    'Mapping commercial exposure before close',
    'Drafting the indemnity position',
  ],
  cto: [
    'Diffing their architecture against our stack',
    'Tracing identity and data pipeline overlap',
    'Sizing the migration in engineer-weeks',
    'Sequencing what has to move first',
  ],
  cmo: [
    'Sizing the category and share of voice',
    'Testing the positioning against our narrative',
    'Reviewing enterprise reach and brand fit',
    'Sketching the launch story',
  ],
  cos: [
    'Counting concurrent bets already in flight',
    'Checking leadership bandwidth against the plan',
    'Estimating change-management load',
    'Looking for what we would have to pause',
  ],
  ds: [
    'Benchmarking their models against ours',
    'Assessing the proprietary data advantage',
    'Measuring switching costs and retention',
    'Checking data rights in the term sheet',
  ],
  sec: [
    'Running the vendor chain review',
    'Checking data residency commitments',
    'Reviewing access control maturity',
    'Listing remediation checkpoints',
  ],
  people: [
    'Mapping org overlap across both teams',
    'Identifying concentrated specialist talent',
    'Costing retention packages',
    'Drafting the 90-day org design',
  ],
}

export const genericThinkingSteps = [
  'Reading the session context',
  'Reviewing the attached files',
  'Weighing the trade-offs',
  'Forming a position',
]
