import { useLanguage } from '../../../context/LanguageContext'
import { useEffect, useState } from 'react'
import { fetchLessonAttachments, fetchAttachmentPreview } from '../../../api/teacherApi'
import { parseLessonContent } from '../../../utils/lessonContent'

function LessonImage({ lessonId, file }) {
  const { t, tError } = useLanguage()
  const [image, setImage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    let objectUrl = ''
    fetchAttachmentPreview(lessonId, file.id, controller.signal)
      .then(blob => {
        if (controller.signal.aborted) return
        objectUrl = URL.createObjectURL(blob)
        setImage(objectUrl)
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message || 'Could not load image.')
      })
    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [lessonId, file.id])


  return (
    <figure>
      {error ? (
        <p role="alert">
          {tError(error, 'imageError')}
        </p>
      ) : image ? (
        file.mimetype === 'application/pdf' ? (
          <a
            href={image}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('preview')} PDF
          </a>
        ) : (
          <img
            src={image}
            alt={file.originalName}
            onError={() =>
              setError('Could not display image.')
            }
          />
        )
      ) : (
        <p role="status">
          {t('loadingImage')}
        </p>
      )}
  
      <figcaption>{file.originalName}</figcaption>
    </figure>
  )
  // return (
  //   <figure>
  //     {error ? <p role="alert">{tError(error, 'imageError')}</p> : image ? (
  //       <img src={image} alt={file.originalName} onError={() => setError('Could not display image.')} />
  //     ) : <p role="status">{t('loadingImage')}</p>}
  //     <figcaption>{file.originalName}</figcaption>
  //   </figure>
  // )
}

function LessonAttachments({ lessonId }) {
  const { t, tError } = useLanguage()
  const [files, setFiles] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchLessonAttachments(lessonId)
      .then(data => { if (!cancelled) setFiles(data) })
      .catch(err => { if (!cancelled) setError(err.message || 'Could not load attachments.') })
    return () => { cancelled = true }
  }, [lessonId, retry])

  if (error) return (
    <div className="learning-attachments">
      <p role="alert">{tError(error, 'attachmentsError')}</p>
      <button type="button" className="learning-text-button" onClick={() => {
        setError('')
        setRetry(n => n + 1)
      }}>{t('retryAttachments')}</button>
    </div>
  )
  if (files === null) return <p className="learning-muted" role="status">{t('loadingAttachments')}</p>
  if (!files.length) return null

  return (
    <section className="learning-attachments" aria-label={t('lessonAttachments')}>
      <h2>{t('lessonImages')}</h2>
      {files.map(file => <LessonImage key={file.id} lessonId={lessonId} file={file} />)}
    </section>
  )
}

export default function LessonContent({ lesson }) {
  return (
    <div className="learning-prose">
      {parseLessonContent(lesson.content).map((block, index) => {
        if (block.type === 'heading') {
          const Heading = `h${block.level}`
          return <Heading key={index} dir="auto">{block.text}</Heading>
        }
        if (block.type === 'code') return (
          <div className="learning-code" key={index}>
            {block.language && <div className="learning-code-language">{block.language}</div>}
            <pre dir="ltr"><code>{block.text}</code></pre>
          </div>
        )
        if (block.type === 'list') return (
          <ul key={index}>{block.items.map((item, i) => <li key={i} dir="auto">{item}</li>)}</ul>
        )
        return <p key={index} dir="auto">{block.text}</p>
      })}
      <LessonAttachments key={lesson.id} lessonId={lesson.id} />
    </div>
  )
}
