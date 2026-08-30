import type { CSSProperties } from 'react'
import { ArrowRight, FileText } from 'lucide-react'
import type { Persona, SessionFile } from '../types'
import { PersonaAvatar } from './PersonaAvatar'

type Verdict = {
  label: string
  headline: string
  summary: string
  rationale: string[]
  conditions: string[]
}

type SessionReportProps = {
  query: string
  sessionStatus: string
  sessionPhase: string
  formattedTimer: string
  personas: Persona[]
  files: SessionFile[]
  verdict: Verdict
  onOpenFile: (fileId: string) => void
  onReturnToWorkspace: () => void
  getEvidenceForPersona: (personaId: string) => SessionFile[]
}

export function SessionReport({
  query,
  sessionStatus,
  sessionPhase,
  formattedTimer,
  personas,
  files,
  verdict,
  onOpenFile,
  onReturnToWorkspace,
  getEvidenceForPersona,
}: SessionReportProps) {
  return (
    <section className="report-page">
      <div className="report-topbar">
        <div>
          <span className="panel-kicker">Session Report</span>
          <h2>Final board record and recommendation</h2>
          <p>Every selected agent response, supporting evidence, and the final recommendation are preserved here.</p>
        </div>
        <button type="button" className="ghost-button" onClick={onReturnToWorkspace}>
          Return to workspace
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="report-grid">
        <article className="report-card report-card--hero">
          <span className="panel-kicker">Decision Query</span>
          <h3>{query}</h3>
          <p>{verdict.summary}</p>
        </article>

        <article className="report-card">
          <span className="panel-kicker">Session Snapshot</span>
          <div className="report-metrics">
            <div>
              <small>Status</small>
              <strong>{sessionStatus}</strong>
            </div>
            <div>
              <small>Phase</small>
              <strong>{sessionPhase}</strong>
            </div>
            <div>
              <small>Elapsed</small>
              <strong>{formattedTimer}</strong>
            </div>
            <div>
              <small>Agents</small>
              <strong>{personas.length}</strong>
            </div>
          </div>
        </article>
      </div>

      <article className="report-card report-card--verdict">
        <div className="report-verdict-heading">
          <div>
            <span className="panel-kicker">{verdict.label}</span>
            <h3>{verdict.headline}</h3>
          </div>
          <span className="status-tag">{sessionStatus}</span>
        </div>

        <div className="report-verdict-grid">
          <div>
            <span className="micro-label">Rationale</span>
            <ul className="report-list">
              {verdict.rationale.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="micro-label">Conditions To Approve</span>
            <ul className="report-list">
              {verdict.conditions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </article>

      <div className="report-agents">
        {personas.map((persona) => {
          const evidenceFiles = getEvidenceForPersona(persona.id)

          return (
            <article
              key={persona.id}
              className="report-card report-agent"
              style={{ '--persona-accent': persona.color } as CSSProperties}
            >
              <div className="report-agent__header">
                <div className="report-agent__identity">
                  <span className="report-agent__avatar">
                    <PersonaAvatar persona={persona} />
                  </span>
                  <div>
                    <h3>{persona.role}</h3>
                    <p>{persona.expertise}</p>
                  </div>
                </div>
                <span className={`status-pill status-${persona.status.toLowerCase()}`}>
                  {persona.status}
                </span>
              </div>

              <div className="report-agent__body">
                <div>
                  <span className="micro-label">Take</span>
                  <p>{persona.take}</p>
                </div>
                <div>
                  <span className="micro-label">Why</span>
                  <ul className="report-list">
                    {persona.reasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="micro-label">Counsel</span>
                  <p>{persona.counsel}</p>
                </div>
              </div>

              <div className="report-agent__footer">
                <span className="micro-label">Evidence Used</span>
                <div className="report-evidence">
                  {evidenceFiles.length > 0 ? (
                    evidenceFiles.map((file) => (
                      <button
                        key={file.id}
                        type="button"
                        className="evidence-item"
                        onClick={() => onOpenFile(file.id)}
                      >
                        <FileText size={14} />
                        <span>{file.name}</span>
                      </button>
                    ))
                  ) : (
                    <span className="report-empty">No evidence linked in this mock session.</span>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <article className="report-card">
        <div className="report-verdict-heading">
          <div>
            <span className="panel-kicker">Attached Context</span>
            <h3>Session source files</h3>
          </div>
          <strong>{files.length} files</strong>
        </div>

        <div className="report-files">
          {files.map((file) => (
            <button
              key={file.id}
              type="button"
              className="report-file"
              onClick={() => onOpenFile(file.id)}
            >
              <div>
                <strong>{file.name}</strong>
                <p>{file.extractedState}</p>
              </div>
              <span>{file.extension}</span>
            </button>
          ))}
        </div>
      </article>
    </section>
  )
}
