import { API_URL } from '../config/env'
import { sessionRequest } from './session'

export async function fetchMyCourses(signal) {

  const response = await sessionRequest(
    `${API_URL}/api/courses`,
    { signal }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || 'Could not load courses.'
    )
  }

  if (!Array.isArray(data)) {
    throw new Error('Invalid courses response.')
  }

  return data
}


export async function createCourse({ title, level }) {

  const response = await sessionRequest(
    `${API_URL}/api/courses`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({ title, level }),
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || 'Could not create course.'
    )
  }

  if (!Number.isInteger(data?.id)) {
    throw new Error('Could not confirm course creation.')
  }

  return data
}

export async function updateCourse(courseId, { title, level }) {

  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error('Invalid course ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/courses/${courseId}`,
    {
      method: 'PATCH',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({ title, level }),
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || 'Could not update course.'
    )
  }

  if (data?.id !== courseId) {
    throw new Error('Could not confirm course update.')
  }

  return data
}

export async function deleteCourse(courseId) {

  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error('Invalid course ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/courses/${courseId}`,
    {
      method: 'DELETE',
    }
  )

  if (!response.ok) {

    const data = await response.json().catch(() => null)

    throw new Error(
      data?.error || data?.message || 'Could not delete course.'
    )
  }

  if (response.status !== 204) {
    throw new Error('Could not confirm course deletion.')
  }
}

export async function fetchCourseLessons(courseId, signal) {

  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error('Invalid course ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${courseId}/lessons`,
    { signal }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || 'Could not load lessons.'
    )
  }

  if (!Array.isArray(data)) {
    throw new Error('Invalid lessons response.')
  }

  return data
}

export async function createLesson(courseId, { title, content }) {

  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error('Invalid course ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${courseId}/lessons`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({ title, content }),
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || 'Could not create lesson.'
    )
  }

  if (
    response.status !== 201 ||
    !Number.isInteger(data?.id) ||
    data.courseId !== courseId
  ) {
    throw new Error('Could not confirm lesson creation.')
  }

  return data
}

export async function updateLesson(
  courseId,
  lessonId,
  { title, content }
) {

  if (
    !Number.isInteger(courseId) ||
    !Number.isInteger(lessonId) ||
    courseId <= 0 ||
    lessonId <= 0
  ) {
    throw new Error('Invalid course or lesson ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${courseId}/lessons/${lessonId}`,
    {
      method: 'PATCH',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({ title, content }),
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || 'Could not update lesson.'
    )
  }

  if (
    response.status !== 200 ||
    data?.id !== lessonId ||
    data.courseId !== courseId
  ) {
    throw new Error('Could not confirm lesson update.')
  }

  return data
}

export async function deleteLesson(courseId, lessonId) {

  if (
    !Number.isInteger(courseId) ||
    !Number.isInteger(lessonId) ||
    courseId <= 0 ||
    lessonId <= 0
  ) {
    throw new Error('Invalid course or lesson ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${courseId}/lessons/${lessonId}`,
    {
      method: 'DELETE',
    }
  )

  if (!response.ok) {

    const data = await response.json().catch(() => null)

    throw new Error(
      data?.error || data?.message || 'Could not delete lesson.'
    )
  }

  if (response.status !== 204) {
    throw new Error('Could not confirm lesson deletion.')
  }
}


const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024

export function validateLessonAttachment(file) {

  if (!(file instanceof File)) {
    throw new Error('Choose an image to upload.')
  }

  const name = file.name.toLowerCase()

  const isPng =
    file.type === 'image/png' &&
    name.endsWith('.png')

  const isJpeg =
    file.type === 'image/jpeg' &&
    (name.endsWith('.jpg') || name.endsWith('.jpeg'))

  if (!isPng && !isJpeg) {
    throw new Error('Only PNG and JPG/JPEG images are supported.')
  }

  if (file.size === 0 || file.size > MAX_ATTACHMENT_SIZE) {
    throw new Error('Choose a non-empty image up to 10 MiB.')
  }
}

export async function uploadLessonAttachment(lessonId, file) {

  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    throw new Error('Invalid lesson ID.')
  }

  validateLessonAttachment(file)

  const formData = new FormData()

  formData.append('attachment', file)

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${lessonId}/files`,
    {
      method: 'POST',
      body: formData,
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || 'Could not upload image.'
    )
  }

  if (
    response.status !== 201 ||
    !Number.isInteger(data?.id) ||
    data.lessonId !== lessonId
  ) {
    throw new Error('Could not confirm upload.')
  }

  return data
}

export async function fetchLessonAttachments(lessonId, signal) {

  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    throw new Error('Invalid lesson ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${lessonId}/files`,
    { signal }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || 'Could not load attachments.'
    )
  }

  if (!Array.isArray(data)) {
    throw new Error('Invalid attachments response.')
  }

  return data
}


export async function fetchAttachmentPreview(
  lessonId,
  fileId,
  signal
) {

  if (
    !Number.isInteger(lessonId) ||
    !Number.isInteger(fileId) ||
    lessonId <= 0 ||
    fileId <= 0
  ) {
    throw new Error('Invalid lesson or file ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${lessonId}/files/${fileId}/preview`,
    { signal }
  )

  if (!response.ok) {

    const data = await response.json().catch(() => null)

    throw new Error(
      data?.error || data?.message || 'Could not preview image.'
    )
  }

  const blob = await response.blob()

  if (
    response.status !== 200 ||
    blob.size === 0 ||
    !['image/png', 'image/jpeg'].includes(blob.type)
  ) {
    throw new Error('Invalid image preview response.')
  }

  return blob
}

export async function deleteLessonAttachment(
  lessonId,
  fileId
) {

  if (
    !Number.isInteger(lessonId) ||
    !Number.isInteger(fileId) ||
    lessonId <= 0 ||
    fileId <= 0
  ) {
    throw new Error('Invalid lesson or file ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${lessonId}/files/${fileId}`,
    {
      method: 'DELETE',
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || 'Could not remove attachment.'
    )
  }

  if (
    response.status !== 200 ||
    data?.message !== 'File deleted successfully'
  ) {
    throw new Error('Could not confirm attachment removal.')
  }
}

