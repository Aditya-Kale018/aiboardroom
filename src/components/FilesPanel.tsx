import { FileText, X } from 'lucide-react'
import type { SessionFile } from '../types'

type FilesPanelProps = {
  isOpen: boolean
  files: SessionFile[]
  selectedFileId: string | null
  onClose: () => void
  onRemoveFile: (fileId: string) => void
  onSelectFile: (fileId: string) => void
}

export function FilesPanel({
  isOpen,
  files,
  selectedFileId,
  onClose,
  onRemoveFile,
  onSelectFile,
}: FilesPanelProps) {
  if (!isOpen) {
    return null
  }

  const selectedFile = files.find((file) => file.id === selectedFileId) ?? files[0]

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="modal-card wide"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="panel-kicker">View Files</span>
            <h2>Session materials and extraction status</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close files panel">
            <X size={16} />
          </button>
        </div>

        <div className="files-panel-layout">
          <div className="file-list">
            {files.map((file) => (
              <article
                key={file.id}
                className={`file-row${selectedFile?.id === file.id ? ' active' : ''}`}
                onClick={() => onSelectFile(file.id)}
              >
                <div className="file-row__meta">
                  <div className="file-icon">
                    <FileText size={16} />
                  </div>
                  <div>
                    <strong>{file.name}</strong>
                    <p>
                      {file.extension} · {file.size} · {file.uploadedAt}
                    </p>
                    <span>{file.extractedState}</span>
                  </div>
                </div>

                <div className="file-row__actions">
                  <span className="status-tag">{file.status}</span>
                  <button
                    type="button"
                    className="ghost-button compact"
                    onClick={(event) => {
                      event.stopPropagation()
                      onRemoveFile(file.id)
                    }}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>

          {selectedFile ? (
            <section className="file-preview">
              <div className="file-preview__header">
                <div>
                  <span className="micro-label">File Content</span>
                  <h3>{selectedFile.name}</h3>
                </div>
                <span className="status-tag">{selectedFile.status}</span>
              </div>
              <pre>{selectedFile.content}</pre>
            </section>
          ) : (
            <section className="file-preview empty">
              <span className="micro-label">File Content</span>
              <p>No file selected.</p>
            </section>
          )}
        </div>
      </section>
    </div>
  )
}
