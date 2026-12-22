import { useLanguage } from '../../../context/LanguageContext'
import { useEffect, useRef, useState } from 'react'
import {
  fetchLessonAttachments, uploadLessonAttachment, validateLessonAttachment,
  deleteLessonAttachment,
} from '../../../api/teacherApi'
import ConfirmationDialog from './TeacherConfirmationDialog'
import AttachmentPreview from './AttachmentPreview'

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`
}

function getAttachmentType(mimetype) {
  if (mimetype === 'application/pdf')
    return 'PDF'

  if (mimetype === 'image/png')
    return 'PNG'

  if (mimetype === 'image/jpeg')
    return 'JPG'

  return 'FILE'
}

export default function FileAttachments({
  lessonId, disabled, onBusyChange,
}) {
  const { t, tError } = useLanguage()
  const fileInputRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [attachments, setAttachments] = useState([])
  const [listLoading, setListLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [revision, setRevision] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)
  const [pendingRemove, setPendingRemove] = useState(null)
  const [removing, setRemoving] = useState(false)
  const [removeError, setRemoveError] = useState('')
  const busy = disabled || uploading || pendingRemove !== null

  useEffect(() => {
    let isCancelled = false

    async function loadAttachments() {
      try {
        const files = await fetchLessonAttachments(lessonId)
        if (!isCancelled) setAttachments(files)
      } catch (err) {
        if (!isCancelled) setListError(err.message || 'Could not load attachments.')
      } finally {
        if (!isCancelled) setListLoading(false)
      }
    }

    loadAttachments()

    return () => {
      isCancelled = true
    }
  }, [lessonId, revision])

  function refreshAttachments() {
    setListLoading(true)
    setListError('')
    setRevision(value => value + 1)
  }

  function selectFile(files) {
    if (busy || !files.length) return

    setError('')
    setSuccess('')
    setSelectedFile(null)

    try {
      if (files.length !== 1) {
        throw new Error('Choose one image at a time.')
      }

      const file = files[0]
      validateLessonAttachment(file)
      setSelectedFile(file)
    } catch (err) {
      setError(err.message)
    }
  }

  function handleInputChange(event) {
    selectFile(event.target.files)
    // Allow the same file to be selected again.
    event.target.value = ''
  }

  function handleDrop(event) {
    event.preventDefault()
    selectFile(event.dataTransfer.files)
  }

  async function handleUpload() {
    if (!selectedFile || busy) return

    setUploading(true)
    onBusyChange(true)
    setError('')
    setSuccess('')

    try {
      const uploaded = await uploadLessonAttachment(lessonId, selectedFile)
      setSelectedFile(null)
      setSuccess({ key: 'uploadedFile', values: { title: uploaded.originalName, size: formatFileSize(uploaded.size) } })
    } catch (err) {
      setError(err.message || 'Could not upload image.')
    } finally {
      refreshAttachments()
      setUploading(false)
      onBusyChange(false)
    }
  }

  function requestRemove(file) {
    if (busy) return

    setRemoveError('')
    setPendingRemove(file)
    onBusyChange(true)
  }

  function cancelRemove() {
    if (removing) return

    setPendingRemove(null)
    setRemoveError('')
    onBusyChange(false)
  }

  async function handleRemove() {
    if (!pendingRemove || removing) return

    setRemoving(true)
    setRemoveError('')
    setSuccess('')

    try {
      const fileId = pendingRemove.id
      await deleteLessonAttachment(lessonId, fileId)

      setPreviewFile(current => current?.id === fileId ? null : current)
      setSuccess({ key: 'removedFile', values: { title: pendingRemove.originalName } })
      setPendingRemove(null)
      onBusyChange(false)
    } catch (err) {
      setRemoveError(err.message || 'Could not remove attachment.')
    } finally {
      setRemoving(false)
      refreshAttachments()
    }
  }

  return (
    <section className="teacher-attachments" aria-label={t('filesImages')}>
      <h3>{t('filesImages')}</h3>

      <div
        className="teacher-upload-zone"
        onDragOver={event => event.preventDefault()}
        onDrop={handleDrop}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="m17 8-5-5-5 5M12 3v12" />
        </svg>

        <p>
          {t('dragImage')}{' '}
          <button
            type="button"
            className="teacher-upload-browse"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
          >
            {t('browse')}
          </button>
        </p>

        <p className="teacher-upload-hint">
          {t('uploadHint')}
        </p>

        <input
          ref={fileInputRef}
          type="file"
          // accept=".png,.jpg,.jpeg,image/png,image/jpeg"
          accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
          aria-label={t('chooseImage')}
          onChange={handleInputChange}
          disabled={busy}
          hidden
        />
      </div>

      {selectedFile && (
        <div className="teacher-attachment-row">
          <span className="teacher-attachment-type">
            {getAttachmentType(selectedFile.type)}
            {/* {selectedFile.type === 'image/png' ? 'PNG' : 'JPG'} */}
          </span>
          <div className="teacher-attachment-info">
            <span>{selectedFile.name}</span>
            <small>{formatFileSize(selectedFile.size)}</small>
          </div>
          <button
            type="button"
            className="teacher-lesson-action teacher-lesson-delete"
            disabled={busy}
            onClick={() => {
              setSelectedFile(null)
              setError('')
            }}
          >
            {t('removeSelection')}
          </button>
          <button
            type="button"
            className="teacher-primary-button"
            disabled={busy}
            onClick={handleUpload}
          >
            {uploading ? t('uploading') : t('uploadImage')}
          </button>
        </div>
      )}

      <p className="teacher-upload-hint">
        {t('uploadImmediate')}
      </p>
      {error && <p className="teacher-form-error" role="alert">{tError(error, 'uploadError')}</p>}
      {success && <p className="teacher-upload-success" role="status">{t(success.key, success.values)}</p>}

      {listLoading ? (
        <p className="teacher-lessons-message" role="status">{t('loadingAttachments')}</p>
      ) : listError ? (
        <div>
          <p className="teacher-form-error" role="alert">{tError(listError, 'attachmentsError')}</p>
          <button type="button" className="teacher-retry-button" onClick={refreshAttachments} disabled={busy}>
            {t('tryAgain')}
          </button>
        </div>
      ) : attachments.length === 0 ? (
        <p className="teacher-upload-hint">{t('noAttachments')}</p>
      ) : (
        <ul className="teacher-attachment-list">
          {attachments.map(file => (
            <li className="teacher-attachment-row" key={file.id}>
              <span className="teacher-attachment-type">
                {getAttachmentType(file.mimetype)}
                {/* {file.mimetype === 'image/png' ? 'PNG' : 'JPG'} */}
              </span>
              <div className="teacher-attachment-info">
                <span>{file.originalName}</span>
                <small>{formatFileSize(file.size)}</small>
              </div>
              <div className="teacher-lesson-row-actions">
                <button
                  type="button"
                  className="teacher-lesson-action"
                  aria-label={t('previewItem', { title: file.originalName })}
                  aria-pressed={previewFile?.id === file.id}
                  disabled={busy}
                  onClick={() => setPreviewFile(file)}
                >
                  {t('preview')}
                </button>
                <button
                  type="button"
                  className="teacher-lesson-action teacher-lesson-delete"
                  aria-label={t('removeItem', { title: file.originalName })}
                  disabled={busy}
                  onClick={() => requestRemove(file)}
                >
                  {t('remove')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {previewFile && (
        <AttachmentPreview
          key={previewFile.id}
          lessonId={lessonId}
          file={previewFile}
          disabled={busy}
          onClose={() => setPreviewFile(null)}
        />
      )}

      {pendingRemove && (
        <ConfirmationDialog
          title={t('removeAttachmentQuestion')}
          message={t('removeAttachmentMessage', { title: pendingRemove.originalName })}
          confirmLabel={removing ? t('removing') : t('removeAttachment')}
          busy={removing}
          error={removeError ? tError(removeError, 'removeAttachmentError') : ''}
          onClose={cancelRemove}
          onConfirm={handleRemove}
        />
      )}
    </section>
  )
}
