import { useState } from 'react'
import { API_URL } from '../../../config/env'

function LessonFilesManager({ lessonId, files, onUploadFile, onDeleteFile }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  if (!lessonId) {
    return (
      <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
        Save the lesson first to attach PDF, PNG, or JPG files (up to 10 MB).
      </p>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!selectedFile) return
    setUploading(true)
    try {
      await onUploadFile(lessonId, selectedFile)
      setSelectedFile(null)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="mt-5 border-t border-slate-200 pt-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
        Files and images (PDF, PNG, JPG · up to 10 MB)
      </h3>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-wrap items-center gap-2">
        <input
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
          className="text-xs text-slate-700"
        />
        <button
          type="submit"
          disabled={!selectedFile || uploading}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
        >
          {uploading ? 'Uploading...' : 'Upload file'}
        </button>
      </form>

      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              <span className="truncate font-medium text-slate-800">{file.originalName}</span>
              <div className="flex gap-3">
                <a
                  href={`${API_URL}/api/lessons/${lessonId}/files/${file.id}/preview`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-indigo-700 hover:underline"
                >
                  Preview
                </a>
                <button
                  type="button"
                  onClick={() => onDeleteFile(lessonId, file.id)}
                  className="font-semibold text-rose-700 hover:underline"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default LessonFilesManager