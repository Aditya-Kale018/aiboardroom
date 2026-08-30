import type { CSSProperties } from 'react'
import { AlertTriangle, CheckCircle2, Circle, LoaderCircle, RefreshCcw } from 'lucide-react'
import type { Persona } from '../types'
import { PersonaAvatar } from './PersonaAvatar'

type PersonaCardProps = {
  persona: Persona
  debateText?: string
  isDebating?: boolean
  onRetry: (personaId: string) => void
}

const statusIcon = {
  Waiting: Circle,
  Thinking: LoaderCircle,
  Responded: CheckCircle2,
  Failed: AlertTriangle,
  Debating: LoaderCircle,
  Complete: CheckCircle2,
}

export function PersonaCard({ persona, debateText = '', isDebating = false, onRetry }: PersonaCardProps) {
  const StatusIcon = statusIcon[persona.status]
  const isLoading = persona.status === 'Thinking' || persona.status === 'Waiting'

  return (
    <article
      className={`persona-card${persona.isActiveSpeaker ? ' speaker-active' : ''}`}
      style={{ '--persona-accent': persona.color } as CSSProperties}
      data-testid={`persona-card-${persona.id}`}
    >
      <div className="persona-card__accent" />
      <header className="persona-card__header">
        <div className="persona-card__identity">
          <div className="persona-card__avatar">
            <PersonaAvatar persona={persona} />
          </div>
          <div>
            <h3>{persona.role}</h3>
            <p>{persona.expertise}</p>
          </div>
        </div>

        <div className={`status-pill status-${persona.status.toLowerCase()}`}>
          <StatusIcon size={13} />
          <span>{persona.status}</span>
        </div>
      </header>

      <div className="persona-card__section">
        <span className="micro-label">My Take</span>
        {isLoading ? (
          <div className="skeleton-block">
            <span className="skeleton-line skeleton-line--lg" />
            <span className="skeleton-line skeleton-line--md" />
          </div>
        ) : (
          <p className="persona-take">{persona.take}</p>
        )}
      </div>

      <div className="persona-card__section">
        <span className="micro-label">Why</span>
        {isLoading ? (
          <div className="skeleton-block">
            <span className="skeleton-line skeleton-line--sm" />
            <span className="skeleton-line skeleton-line--md" />
            <span className="skeleton-line skeleton-line--xs" />
          </div>
        ) : (
          <ul className="reasons-list">
            {persona.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="persona-card__section counsel">
        <span className="micro-label">My Counsel</span>
        {isLoading ? (
          <div className="skeleton-block">
            <span className="skeleton-line skeleton-line--md" />
          </div>
        ) : (
          <p>{persona.counsel}</p>
        )}
      </div>

      {debateText || isDebating ? (
        <div className="persona-card__debate" aria-live="polite">
          <span className="micro-label">Rebuttal</span>
          <p>
            {debateText}
            {isDebating ? <span className="streaming-caret" aria-hidden="true" /> : null}
          </p>
        </div>
      ) : null}

      <footer className="persona-card__footer">
        <span>{persona.timeLabel}</span>

        {persona.hasRetry ? (
          <button type="button" className="inline-button" onClick={() => onRetry(persona.id)}>
            <RefreshCcw size={13} />
            Retry
          </button>
        ) : (
          <span>{persona.debateStatus ?? 'Signal stable'}</span>
        )}
      </footer>
    </article>
  )
}
