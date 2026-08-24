import { Copy, MailPlus, X } from 'lucide-react'
import type { AccessLevel, Invitee, PermissionLevel } from '../types'

type ShareModalProps = {
  isOpen: boolean
  shareLink: string
  accessLevel: AccessLevel
  permissionLevel: PermissionLevel
  invitees: Invitee[]
  copied: boolean
  inviteDraft: string
  onClose: () => void
  onCopy: () => void
  onAccessLevelChange: (value: AccessLevel) => void
  onPermissionChange: (value: PermissionLevel) => void
  onInviteDraftChange: (value: string) => void
  onAddInvitee: () => void
  onRemoveInvitee: (inviteeId: string) => void
}

const accessOptions: AccessLevel[] = ['Private', 'Anyone with the link can view', 'Invite only']
const permissionOptions: PermissionLevel[] = ['Viewer', 'Commenter']

export function ShareModal({
  isOpen,
  shareLink,
  accessLevel,
  permissionLevel,
  invitees,
  copied,
  inviteDraft,
  onClose,
  onCopy,
  onAccessLevelChange,
  onPermissionChange,
  onInviteDraftChange,
  onAddInvitee,
  onRemoveInvitee,
}: ShareModalProps) {
  if (!isOpen) {
    return null
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section className="modal-card" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="panel-kicker">Share Session</span>
            <h2>Invite collaborators or copy a secure session link</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close share modal">
            <X size={16} />
          </button>
        </div>

        <div className="modal-section">
          <span className="micro-label">Share Link</span>
          <div className="copy-field">
            <code>{shareLink}</code>
            <button type="button" className="primary-button compact" onClick={onCopy}>
              <Copy size={14} />
              {copied ? 'Copied' : 'Copy Link'}
            </button>
          </div>
        </div>

        <div className="modal-grid">
          <div className="modal-section">
            <span className="micro-label">Access Level</span>
            <div className="chip-group">
              {accessOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`chip${accessLevel === option ? ' active' : ''}`}
                  onClick={() => onAccessLevelChange(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-section">
            <span className="micro-label">Permissions</span>
            <div className="chip-group">
              {permissionOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`chip${permissionLevel === option ? ' active' : ''}`}
                  onClick={() => onPermissionChange(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-section">
          <span className="micro-label">Invite Collaborators</span>
          <div className="invite-row">
            <input
              value={inviteDraft}
              onChange={(event) => onInviteDraftChange(event.target.value)}
              placeholder="name@company.com"
            />
            <button type="button" className="primary-button compact" onClick={onAddInvitee}>
              <MailPlus size={14} />
              Add
            </button>
          </div>

          <div className="invite-chips">
            {invitees.map((invitee) => (
              <button
                key={invitee.id}
                type="button"
                className="invite-chip"
                onClick={() => onRemoveInvitee(invitee.id)}
              >
                {invitee.email}
                <X size={12} />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
