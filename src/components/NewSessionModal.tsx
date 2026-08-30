import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

type NewSessionModalProps = {
  isOpen: boolean
  isSubmitting: boolean
  value: string
  onClose: () => void
  onChange: (value: string) => void
  onSubmit: () => void
}

export function NewSessionModal({
  isOpen,
  isSubmitting,
  value,
  onClose,
  onChange,
  onSubmit,
}: NewSessionModalProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const isDisabled = value.trim().length === 0 || isSubmitting

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const frame = window.requestAnimationFrame(() => {
      textareaRef.current?.focus()
    })

    function handleKeydown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeydown)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('keydown', handleKeydown)
    }
  }, [isOpen, onClose])

  if (!isOpen) {
    return null
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="modal-card new-session-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-session-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="panel-kicker">New Session</span>
            <h2 id="new-session-title">Start a new session</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close new session modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-section">
          <span className="micro-label">Topic</span>
          <textarea
            ref={textareaRef}
            className="new-session-modal__textarea"
            rows={4}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && !isDisabled) {
                event.preventDefault()
                onSubmit()
              }
            }}
            placeholder="Enter a topic or question..."
          />
        </div>

        <div className="modal-footer">
          <p>Enter a topic, start the session, and the text will become the session title.</p>
          <div className="modal-footer__actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="primary-button"
              disabled={isDisabled}
              onClick={onSubmit}
            >
              {isSubmitting ? 'Starting…' : 'Start Session'}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
