import { useState, useEffect } from 'react'

import {
  fetchAttachmentPreview
} from '../../../api/teacherApi'

export default function AttachmentPreview({
  lessonId,
  file
}) {

  const [imageUrl, setImageUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fileId = file.id

  useEffect(() => {

    const controller = new AbortController()

    let objectUrl = null

    async function loadPreview() {

      try {

        const blob = await fetchAttachmentPreview(
          lessonId,
          fileId,
          controller.signal
        )

        if (controller.signal.aborted) return

        objectUrl = URL.createObjectURL(blob)

        setImageUrl(objectUrl)

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(err.message || 'Could not load image.')
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false)
        }

      }
    }

    loadPreview()

    return () => {

      controller.abort()

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }

    }

  }, [lessonId, fileId])

  if (loading) {
    return <span>Loading image...</span>
  }

  if (error) {
    return <span role="alert">{error}</span>
  }

  return (
    <img
      className="teacher-attachment-preview"
      src={imageUrl}
      alt={file.originalName}
    />
  )
}
