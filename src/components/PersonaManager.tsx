import { Check, X } from 'lucide-react'
import type { Persona } from '../types'
import { PersonaAvatar } from './PersonaAvatar'

type PersonaManagerProps = {
  isOpen: boolean
  personas: Persona[]
  onClose: () => void
  onTogglePersona: (personaId: string) => void
  onSelectAll: () => void
  onClearSelection: () => void
}

export function PersonaManager({
  isOpen,
  personas,
  onClose,
  onTogglePersona,
  onSelectAll,
  onClearSelection,
}: PersonaManagerProps) {
  if (!isOpen) {
    return null
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section className="modal-card wide" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="panel-kicker">Selected Personas</span>
            <h2>Choose which executive voices join the session</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close persona manager">
            <X size={16} />
          </button>
        </div>

        <div className="modal-toolbar">
          <button type="button" className="ghost-button" onClick={onSelectAll}>
            Select All
          </button>
          <button type="button" className="ghost-button" onClick={onClearSelection}>
            Clear Selection
          </button>
        </div>

        <div className="persona-manager-grid">
          {personas.map((persona) => {
            return (
              <button
                key={persona.id}
                type="button"
                className={`persona-manager-item${persona.isSelected ? ' active' : ''}`}
                onClick={() => onTogglePersona(persona.id)}
              >
                <div className="persona-manager-top">
                  <div className="persona-card__avatar" style={{ borderColor: persona.color }}>
                    <PersonaAvatar persona={persona} />
                  </div>
                  {persona.isSelected ? <Check size={15} /> : null}
                </div>
                <strong>{persona.role}</strong>
                <span>{persona.expertise}</span>
              </button>
            )
          })}
        </div>

        <div className="modal-footer">
          <p>Select at least one executive before starting a live session.</p>
          <button type="button" className="primary-button compact" onClick={onClose}>
            Done
          </button>
        </div>
      </section>
    </div>
  )
}
