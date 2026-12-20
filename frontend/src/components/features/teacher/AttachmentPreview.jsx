import { useEffect, useState } from 'react'
import { fetchAttachmentPreview } from '../../../api/teacherApi'

export default function AttachmentPreview({ lessonId, file, onClose, disabled }) {
  const fileId = file.id
  const [imageUrl, setImageUrl] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    let objectUrl = ''

    async function loadImage() {
      try {
        const blob = await fetchAttachmentPreview(lessonId, fileId, controller.signal)

        if (controller.signal.aborted) return

        objectUrl = URL.createObjectURL(blob)
        setImageUrl(objectUrl)
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || 'Could not preview image.')
        }
      }
    }

    loadImage()

    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [lessonId, fileId])

  return (
    <section className="teacher-attachment-preview" aria-label="Image preview">
      <header className="teacher-section-header">
        <h3>{file.originalName}</h3>
        <button
          type="button"
          className="teacher-secondary-button"
          onClick={onClose}
          disabled={disabled}
        >
          Close preview
        </button>
      </header>

      {error ? (
        <p className="teacher-form-error" role="alert">{error}</p>
      ) : imageUrl ? (
        <img
          src={imageUrl}
          alt={file.originalName}
          onError={() => setError('This image could not be displayed.')}
        />
      ) : (
        <p className="teacher-lessons-message" role="status">Loading image...</p>
      )}
    </section>
  )
}
