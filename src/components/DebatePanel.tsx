import { ArrowRight, CircleDot, Gauge } from 'lucide-react'
import type { Persona } from '../types'
import { PersonaAvatar } from './PersonaAvatar'

type DebatePanelProps = {
  activeSpeaker: Persona
  upcomingSpeaker: Persona | undefined
  debateText: string
  isStreaming: boolean
  streamLabel: string
  onPrevious: () => void
  onNext: () => void
}

export function DebatePanel({
  activeSpeaker,
  upcomingSpeaker,
  debateText,
  isStreaming,
  streamLabel,
  onPrevious,
  onNext,
}: DebatePanelProps) {
  return (
    <section className="debate-panel">
      <div className="panel-header">
        <span className="panel-kicker debate">Debate In Progress</span>
        <div className="debate-controls">
          <button type="button" className="ghost-button" onClick={onPrevious}>
            Previous
          </button>
          <button type="button" className="ghost-button" onClick={onNext}>
            Next
          </button>
        </div>
      </div>

      <div className="debate-meta">
        <div>
          <span className="micro-label">Active Speaker</span>
          <div className="speaker-line">
            <PersonaAvatar persona={activeSpeaker} className="speaker-avatar" />
            <strong>{activeSpeaker.shortRole}</strong>
          </div>
        </div>

        <div className="elapsed">
          <span className="micro-label">Time Elapsed</span>
          <strong>01:12</strong>
        </div>
      </div>

      <div className="debate-stream">
        <span className="micro-label">Rebuttal Stream</span>
        <p>{debateText}</p>
        {isStreaming ? <span className="streaming-caret" aria-hidden="true" /> : null}
      </div>

      <div className="debate-footer">
        <div className="token-rate">
          <Gauge size={15} />
          <span>{streamLabel}</span>
        </div>

        {upcomingSpeaker ? (
          <div className="up-next">
            <span className="micro-label">Up Next</span>
            <div className="speaker-line">
              <PersonaAvatar persona={upcomingSpeaker} className="speaker-avatar" />
              <strong>{upcomingSpeaker.shortRole}</strong>
              <ArrowRight size={14} />
            </div>
          </div>
        ) : (
          <div className="up-next">
            <span className="micro-label">Up Next</span>
            <div className="speaker-line">
              <CircleDot size={16} />
              <strong>Session Complete</strong>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
