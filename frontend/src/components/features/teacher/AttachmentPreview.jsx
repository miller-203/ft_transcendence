import { useLanguage } from '../../../context/LanguageContext'
import { useEffect, useState } from 'react'
import { fetchAttachmentPreview } from '../../../api/teacherApi'

export default function AttachmentPreview({ lessonId, file, onClose, disabled }) {
  const { t, tError } = useLanguage()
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
    <section className="teacher-attachment-preview" aria-label={t('imagePreview')}>
      <header className="teacher-section-header">
        <h3>{file.originalName}</h3>
        <button
          type="button"
          className="teacher-secondary-button"
          onClick={onClose}
          disabled={disabled}
        >
          {t('closePreview')}
        </button>
      </header>

      {error ? (
        <p className="teacher-form-error" role="alert">{tError(error, 'imageError')}</p>
      ) : imageUrl ? (
        file.mimetype === 'application/pdf' ? (
          <a
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('preview')} PDF
          </a>
        ) : (
          <img
            src={imageUrl}
            alt={file.originalName}
            onError={() =>
              setError('This image could not be displayed.')
            }
          />
        )
        ) : (
          <p className="teacher-lessons-message" role="status">{t('loadingImage')}</p>
        )}
    </section>
  )
}
