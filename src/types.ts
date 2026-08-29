import type { LucideIcon } from 'lucide-react'

export type Leaning = 'For' | 'Against' | 'Conditional'

export type PersonaStatus =
  | 'Waiting'
  | 'Thinking'
  | 'Responded'
  | 'Failed'
  | 'Debating'
  | 'Complete'

export type AccessLevel = 'Private' | 'Anyone with the link can view' | 'Invite only'
export type PermissionLevel = 'Viewer' | 'Commenter'

export type Persona = {
  id: string
  role: string
  shortRole: string
  /** Full spelled-out job title, e.g. "Chief Financial Officer". */
  title?: string
  expertise: string
  color: string
  icon: LucideIcon
  status: PersonaStatus
  take: string
  reasons: string[]
  counsel: string
  timeLabel: string
  debateStatus?: string
  isSelected: boolean
  isActiveSpeaker?: boolean
  hasRetry?: boolean
  leaning?: Leaning
}

export type SessionFile = {
  id: string
  name: string
  extension: string
  size: string
  uploadedAt: string
  status: 'Uploaded' | 'Extracted' | 'Processing'
  extractedState: string
  content: string
}

export type Invitee = {
  id: string
  email: string
}

export type PersonaRelation = {
  personaId: string
  backs?: string[]
  challenges?: string[]
  evidenceFileIds?: string[]
  confidence: 'High' | 'Medium' | 'Low'
}

export type CurrentUser = {
  name: string
  initials: string
  title: string
  email: string
  organization: string
  memberSince: string
  focusAreas: string[]
}

export type SessionLogEntry = {
  id: string
  title: string
  startedAt: string
  participantCount: number
}
