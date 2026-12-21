import { useState, useEffect } from 'react'

import {
  uploadLessonAttachment,
  fetchLessonAttachments,
  deleteLessonAttachment
} from '../../../api/teacherApi'

import AttachmentPreview from './AttachmentPreview'
import ConfirmationDialog from './TeacherConfirmationDialog'


export default function LessonAttachments({ lessonId }) {

  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [attachments, setAttachments] = useState([])

  const [filesLoading, setFilesLoading] = useState(true)

  const [filesError, setFilesError] = useState('')

  const [filesRevision, setFilesRevision] = useState(0)

  const [pendingDelete, setPendingDelete] = useState(null)

  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

    useEffect(() => {

      const controller = new AbortController()

      async function loadAttachments() {

        try {

          const data = await fetchLessonAttachments(
            lessonId,
            controller.signal
          )

          if (!controller.signal.aborted) {
            setAttachments(data)
          }

        } catch (err) {

          if (!controller.signal.aborted) {
            setFilesError(
              err.message || 'Could not load attachments.'
            )
          }

        } finally {

          if (!controller.signal.aborted) {
            setFilesLoading(false)
          }

        }
      }

      loadAttachments()

      return () => controller.abort()

    }, [lessonId, filesRevision])

  async function handleUpload(e) {

    e.preventDefault()

    if (loading) return

    const form = e.currentTarget

    setError('')
    setSuccess('')

    if (!file) {
      setError('Choose an image first.')
      return
    }

    setLoading(true)

    try {

      await uploadLessonAttachment(lessonId, file)

      setSuccess('Image uploaded successfully.')

      setFile(null)
      form.reset()

      setFilesLoading(true)
      setFilesError('')
      setFilesRevision(revision => revision + 1)

    } catch (err) {

      setError(err.message || 'Could not upload image.')

    } finally {

      setLoading(false)

    }
  }

  function requestDeleteAttachment(attachment) {

    if (loading || pendingDelete) return

    setDeleteError('')
    setSuccess('')

    setPendingDelete(attachment)

  }

  function cancelDeleteAttachment() {

    setPendingDelete(null)

  }

  async function handleDeleteAttachment() {

    if (!pendingDelete || deleting) return

    const fileId = pendingDelete.id
    setDeleting(true)

    try {

      await deleteLessonAttachment(lessonId, fileId)

      setSuccess('Image deleted successfully.')

      setFilesLoading(true)
      setFilesError('')

      setFilesRevision(revision => revision + 1)

    } catch (err) {

      setDeleteError(
        err.message || 'Could not delete attachment.'
      )

    } finally {

      setDeleting(false)
      setPendingDelete(null)

    }
  }

  return (
    <>
    <form
      className="teacher-attachments-card"
      onSubmit={handleUpload}
    >

      <h2>Attachments</h2>

      <p>PNG, JPG, JPEG — Max 10 MiB</p>

      <div className="teacher-form-field">

        <label htmlFor="lesson-attachment">
          Choose an image
        </label>

        <input
          id="lesson-attachment"
          type="file"
          accept=".png,.jpg,.jpeg"
          disabled={loading}
          onChange={(e) => {

            setFile(e.target.files[0] ?? null)

            setError('')
            setSuccess('')

          }}
        />

        </div>

        {file && (
          <p>Selected file: {file.name}</p>
        )}

        {error && (
          <p className="teacher-form-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="teacher-upload-success" role="status">
            {success}
          </p>
        )}

        <button
          type="submit"
          className="teacher-primary-button"
          disabled={loading || !file}
        >
          {loading ? 'Uploading...' : 'Upload image'}
        </button>
      
        <div className="teacher-attachment-list">

        <h3>Uploaded images</h3>

        {filesLoading ? (

            <p role="status">Loading attachments...</p>

        ) : filesError ? (

            <p role="alert" className="teacher-form-error">
            {filesError}
            </p>

        ) : attachments.length === 0 ? (

            <p>No attachments yet.</p>

        ) : (

            <ul>

              {attachments.map((attachment) => (
                    
                <li
                  key={attachment.id}
                  className="teacher-attachment-row"
                >
                
                  <AttachmentPreview
                    key={`${lessonId}-${attachment.id}`}
                    lessonId={lessonId}
                    file={attachment}
                  />

                  <div className="teacher-attachment-details">

                    <p className="teacher-attachment-name">
                      {attachment.originalName}
                    </p>

                    <span className="teacher-attachment-size">
                      {(attachment.size / 1024).toFixed(1)} KiB
                    </span>

                  </div>

                  <button
                    type="button"
                    className="teacher-delete-button"
                  disabled={loading || deleting || pendingDelete !== null}
                    onClick={() => requestDeleteAttachment(attachment)}
                  >
                    Delete
                  </button>

                </li>

              ))}

            </ul>

        )}

        </div>

    </form>
    {pendingDelete && (
      <ConfirmationDialog
        title="Delete attachment?"
        message={`Delete ${pendingDelete.originalName}?`}
        confirmLabel={deleting ? 'Deleting...' : 'Delete attachment'}
        busy={deleting}
        error={deleteError}
        onClose={cancelDeleteAttachment}
        onConfirm={handleDeleteAttachment}
      />
    )}
    </>
  )
}


