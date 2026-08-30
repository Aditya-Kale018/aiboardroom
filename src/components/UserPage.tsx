import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CircleCheck,
  Clock,
  Files,
  Mail,
  Pencil,
  ScrollText,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import type {
  AccessLevel,
  CurrentUser,
  PermissionLevel,
  SessionLogEntry,
} from '../types'

const ACCESS_OPTIONS: AccessLevel[] = [
  'Private',
  'Anyone with the link can view',
  'Invite only',
]

const PERMISSION_OPTIONS: PermissionLevel[] = ['Viewer', 'Commenter']

type UserPageProps = {
  user: CurrentUser
  sessionTitle: string
  sessionStatus: string
  formattedTimer: string
  selectedCount: number
  respondedCount: number
  fileCount: number
  inviteeCount: number
  supportCount: number
  conditionalCount: number
  opposeCount: number
  sessionHistory: SessionLogEntry[]
  autoScroll: boolean
  accessLevel: AccessLevel
  permissionLevel: PermissionLevel
  onUserChange: (user: CurrentUser) => void
  onToggleAutoScroll: () => void
  onAccessLevelChange: (level: AccessLevel) => void
  onPermissionChange: (level: PermissionLevel) => void
  onOpenSession: () => void
  onOpenReport: () => void
}

export function UserPage({
  user,
  sessionTitle,
  sessionStatus,
  formattedTimer,
  selectedCount,
  respondedCount,
  fileCount,
  inviteeCount,
  supportCount,
  conditionalCount,
  opposeCount,
  sessionHistory,
  autoScroll,
  accessLevel,
  permissionLevel,
  onUserChange,
  onToggleAutoScroll,
  onAccessLevelChange,
  onPermissionChange,
  onOpenSession,
  onOpenReport,
}: UserPageProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [nameDraft, setNameDraft] = useState(user.name)
  const [titleDraft, setTitleDraft] = useState(user.title)
  const nameInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!isEditing) {
      return
    }

    const frame = window.requestAnimationFrame(() => nameInputRef.current?.focus())
    return () => window.cancelAnimationFrame(frame)
  }, [isEditing])

  function startEditing() {
    setNameDraft(user.name)
    setTitleDraft(user.title)
    setIsEditing(true)
  }

  function saveProfile() {
    const name = nameDraft.trim()
    const title = titleDraft.trim()

    if (!name) {
      return
    }

    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')

    onUserChange({ ...user, name, title: title || user.title, initials: initials || user.initials })
    setIsEditing(false)
  }

  const totalPositions = supportCount + conditionalCount + opposeCount
  const responseRate = selectedCount > 0 ? Math.round((respondedCount / selectedCount) * 100) : 0

  const stats = [
    { id: 'sessions', label: 'Sessions run', value: `${sessionHistory.length}`, icon: ScrollText },
    { id: 'participants', label: 'Board seats active', value: `${selectedCount}`, icon: Users },
    { id: 'files', label: 'Context files', value: `${fileCount}`, icon: Files },
    { id: 'collaborators', label: 'Collaborators', value: `${inviteeCount}`, icon: Mail },
  ]

  return (
    <section className="user-page">
      <article className="workspace-panel user-hero">
        <div className="user-hero__identity">
          <span className="user-hero__avatar" aria-hidden="true">
            {user.initials}
          </span>

          {isEditing ? (
            <form
              className="user-hero__edit"
              onSubmit={(event) => {
                event.preventDefault()
                saveProfile()
              }}
            >
              <label className="user-field">
                <span className="micro-label">Display name</span>
                <input
                  ref={nameInputRef}
                  value={nameDraft}
                  onChange={(event) => setNameDraft(event.target.value)}
                  placeholder="Your name"
                />
              </label>
              <label className="user-field">
                <span className="micro-label">Role</span>
                <input
                  value={titleDraft}
                  onChange={(event) => setTitleDraft(event.target.value)}
                  placeholder="Your role"
                />
              </label>
              <div className="user-hero__edit-actions">
                <button type="submit" className="primary-button compact" disabled={!nameDraft.trim()}>
                  <Check size={14} />
                  Save
                </button>
                <button
                  type="button"
                  className="ghost-button compact"
                  onClick={() => setIsEditing(false)}
                >
                  <X size={14} />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="user-hero__copy">
              <span className="panel-kicker">Your Profile</span>
              <h1>{user.name}</h1>
              <p className="user-hero__role">
                {user.title} · {user.organization}
              </p>
              <div className="user-hero__meta">
                <span>
                  <Mail size={13} aria-hidden="true" />
                  {user.email}
                </span>
                <span>
                  <Clock size={13} aria-hidden="true" />
                  Member since {user.memberSince}
                </span>
              </div>
            </div>
          )}
        </div>

        {isEditing ? null : (
          <button type="button" className="ghost-button compact" onClick={startEditing}>
            <Pencil size={14} />
            Edit profile
          </button>
        )}
      </article>

      <div className="user-stat-row">
        {stats.map((stat) => (
          <article key={stat.id} className="workspace-panel user-stat">
            <span className="user-stat__icon" aria-hidden="true">
              <stat.icon size={16} />
            </span>
            <div>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="user-grid">
        <article className="workspace-panel user-panel">
          <div className="user-panel__header">
            <span className="panel-kicker">Active Session</span>
            <span className={`status-tag status-tone-${sessionStatus.toLowerCase()}`}>
              {sessionStatus}
            </span>
          </div>

          <h2>{sessionTitle}</h2>

          <dl className="user-readout">
            <div>
              <dt>Responses in</dt>
              <dd>
                {respondedCount} / {selectedCount} · {responseRate}%
              </dd>
            </div>
            <div>
              <dt>Elapsed</dt>
              <dd className="user-readout__mono">{formattedTimer}</dd>
            </div>
            <div>
              <dt>Board split</dt>
              <dd>
                {totalPositions > 0
                  ? `${supportCount} support · ${conditionalCount} conditional · ${opposeCount} oppose`
                  : 'No positions recorded yet'}
              </dd>
            </div>
          </dl>

          <div className="user-panel__actions">
            <button type="button" className="ghost-button compact" onClick={onOpenSession}>
              Open workspace
              <ArrowRight size={14} />
            </button>
            <button type="button" className="ghost-button compact" onClick={onOpenReport}>
              View report
              <ArrowRight size={14} />
            </button>
          </div>
        </article>

        <article className="workspace-panel user-panel">
          <span className="panel-kicker">Focus Areas</span>
          <h2>What you bring to the room</h2>
          <div className="user-tags">
            {user.focusAreas.map((area) => (
              <span key={area} className="user-tag">
                <CircleCheck size={13} aria-hidden="true" />
                {area}
              </span>
            ))}
          </div>

          <div className="user-panel__divider" />

          <span className="micro-label">Recent Sessions</span>
          {sessionHistory.length > 0 ? (
            <ul className="user-history">
              {sessionHistory.slice(0, 4).map((entry) => (
                <li key={entry.id}>
                  <strong>{entry.title}</strong>
                  <span>
                    {entry.startedAt} · {entry.participantCount} participants
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="user-empty">
              No sessions started yet in this workspace. Start one from the sidebar and it will
              appear here.
            </p>
          )}
        </article>
      </div>

      <article className="workspace-panel user-panel">
        <span className="panel-kicker">Preferences</span>
        <h2>How your boardroom behaves</h2>

        <div className="user-pref">
          <div>
            <strong>Auto-scroll live debate</strong>
            <span>Keep the debate panel pinned to the newest response.</span>
          </div>
          <button
            type="button"
            className={`toggle${autoScroll ? ' toggle--on' : ''}`}
            role="switch"
            aria-checked={autoScroll}
            aria-label="Auto-scroll live debate"
            onClick={onToggleAutoScroll}
          >
            <span className="toggle__thumb" aria-hidden="true" />
          </button>
        </div>

        <div className="user-pref user-pref--stacked">
          <div>
            <strong>Default share access</strong>
            <span>Applied to every session link you create.</span>
          </div>
          <div className="chip-group" role="group" aria-label="Default share access">
            {ACCESS_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={`chip${accessLevel === option ? ' active' : ''}`}
                aria-pressed={accessLevel === option}
                onClick={() => onAccessLevelChange(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="user-pref user-pref--stacked">
          <div>
            <strong>Default collaborator role</strong>
            <span>The permission new invitees receive.</span>
          </div>
          <div className="chip-group" role="group" aria-label="Default collaborator role">
            {PERMISSION_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={`chip${permissionLevel === option ? ' active' : ''}`}
                aria-pressed={permissionLevel === option}
                onClick={() => onPermissionChange(option)}
              >
                <ShieldCheck size={13} aria-hidden="true" />
                {option}
              </button>
            ))}
          </div>
        </div>
      </article>
    </section>
  )
}
