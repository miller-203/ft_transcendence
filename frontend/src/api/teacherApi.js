import { API_URL } from '../config/env'
import { sessionRequest } from './session'

export async function fetchMyCourses() {
  const response = await sessionRequest(`${API_URL}/api/courses`)
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'Could not load courses.')
  }

  if (!Array.isArray(data)) {
    throw new Error('Invalid courses response.')
  }

  return data
}

// v1 exposes the lesson list directly. Keep all teacher API calls in this module.
export async function fetchCourseLessons(courseId) {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error('Invalid course ID.')
  }

  const response = await sessionRequest(`${API_URL}/api/lessons/${courseId}/lessons`)
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'Could not load lessons.')
  }

  if (!Array.isArray(data) || data.some(lesson =>
    !Number.isInteger(lesson?.id) || lesson.id <= 0 ||
    lesson.courseId !== courseId || typeof lesson.title !== 'string' ||
    typeof lesson.content !== 'string'
  )) {
    throw new Error('Invalid lessons response.')
  }

  return data
}

export async function fetchMyCoursesWithLessonCounts() {
  const courses = await fetchMyCourses()
  const result = []

  // Limit concurrent lesson-count requests to six.
  for (let i = 0; i < courses.length; i += 6) {
    const batch = courses.slice(i, i + 6)

    const rows = await Promise.all(
      batch.map(async (course) => {
        try {
          const lessons = await fetchCourseLessons(course.id)

          if (!Array.isArray(lessons)) {
            throw new Error('Invalid lessons response.')
          }

          return { ...course, lessonCount: lessons.length }
        } catch {
          // An unknown count is not the same as zero lessons.
          return { ...course, lessonCount: null }
        }
      })
    )

    result.push(...rows)
  }

  return result
}

// Create a course owned by the authenticated teacher.
export async function createCourse({ title, level }) {
  const response = await sessionRequest(`${API_URL}/api/courses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, level }),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'Could not create course.')
  }

  if (!Number.isInteger(data?.id)) {
    throw new Error('Could not confirm course creation. Check My courses before trying again.')
  }

  return data
}

// Update a course owned by the authenticated teacher.
export async function updateCourse(courseId, { title, level }) {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error('Invalid course ID.')
  }

  const response = await sessionRequest(`${API_URL}/api/courses/${courseId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, level }),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'Could not update course.')
  }

  if (data?.id !== courseId) {
    throw new Error('Could not confirm course update. Check My courses before trying again.')
  }

  return data
}

// Delete a course owned by the authenticated teacher.
export async function deleteCourse(courseId) {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error('Invalid course ID.')
  }

  const response = await sessionRequest(`${API_URL}/api/courses/${courseId}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    const data = await response.json().catch(() => null)
    throw new Error(data?.error || data?.message || 'Could not delete course.')
  }

  if (response.status !== 204) {
    throw new Error('Could not confirm course deletion. Refresh My courses before trying again.')
  }
}

// Create a lesson inside a course owned by the authenticated teacher.
export async function createLesson(courseId, { title, content }) {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error('Invalid course ID.')
  }

  const response = await sessionRequest(`${API_URL}/api/lessons/${courseId}/lessons`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, content }),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'Could not create lesson.')
  }

  if (response.status !== 201 || !Number.isInteger(data?.id) ||
      data.id <= 0 || data.courseId !== courseId) {
    throw new Error('Could not confirm lesson creation. Check the lesson list before trying again.')
  }

  return data
}

// Update a lesson inside a course owned by the authenticated teacher.
export async function updateLesson(courseId, lessonId, { title, content }) {
  if (!Number.isInteger(courseId) || courseId <= 0 ||
      !Number.isInteger(lessonId) || lessonId <= 0) {
    throw new Error('Invalid course or lesson ID.')
  }

  const response = await sessionRequest(`${API_URL}/api/lessons/${courseId}/lessons/${lessonId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, content }),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'Could not update lesson.')
  }

  if (response.status !== 200 || data?.id !== lessonId || data.courseId !== courseId) {
    throw new Error('Could not confirm lesson update. Check the lesson list before trying again.')
  }

  return data
}

// Delete a lesson inside a course owned by the authenticated teacher.
export async function deleteLesson(courseId, lessonId) {
  if (!Number.isInteger(courseId) || courseId <= 0 ||
      !Number.isInteger(lessonId) || lessonId <= 0) {
    throw new Error('Invalid course or lesson ID.')
  }

  const response = await sessionRequest(`${API_URL}/api/lessons/${courseId}/lessons/${lessonId}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    const data = await response.json().catch(() => null)
    throw new Error(data?.error || data?.message || 'Could not delete lesson.')
  }

  if (response.status !== 204) {
    throw new Error('Could not confirm lesson deletion. Refresh the lesson list before trying again.')
  }
}

const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024

// Client-side checks mirror the upload middleware; the server validates again.
// export function validateLessonAttachment(file) {
//   if (!(file instanceof File)) {
//     throw new Error('Choose an image to upload.')
//   }

//   const name = file.name.toLowerCase()
//   const isPng = file.type === 'image/png' && name.endsWith('.png')
//   const isJpeg = file.type === 'image/jpeg' &&
//     (name.endsWith('.jpg') || name.endsWith('.jpeg'))

//   if (!isPng && !isJpeg) {
//     throw new Error('Only PNG and JPG/JPEG images are supported.')
//   }

//   if (file.size === 0 || file.size > MAX_ATTACHMENT_SIZE) {
//     throw new Error('Choose a non-empty image up to 10 MiB.')
//   }
// }


export function validateLessonAttachment(file) {
  if (!(file instanceof File)) {
    throw new Error('Choose a file to upload.')
  }

  const name = file.name.toLowerCase()

  const isPng =
    file.type === 'image/png' &&
    name.endsWith('.png')

  const isJpeg =
    file.type === 'image/jpeg' &&
    (name.endsWith('.jpg') || name.endsWith('.jpeg'))

  const isPdf =
    file.type === 'application/pdf' &&
    name.endsWith('.pdf')

  if (!isPng && !isJpeg && !isPdf) {
    throw new Error('Only PDF, PNG and JPG/JPEG files are supported.')
  }

  if (file.size === 0 || file.size > MAX_ATTACHMENT_SIZE) {
    throw new Error('Choose a non-empty file up to 10 MiB.')
  }
}

// The upload route accepts one file named "attachment", for an existing lesson.
export async function uploadLessonAttachment(lessonId, file) {
  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    throw new Error('Invalid lesson ID.')
  }

  validateLessonAttachment(file)

  const formData = new FormData()
  formData.append('attachment', file)

  const response = await sessionRequest(`${API_URL}/api/lessons/${lessonId}/files`, {
    method: 'POST',
    body: formData,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'Could not upload image.')
  }

  if (response.status !== 201 || !Number.isInteger(data?.id) ||
      data.id <= 0 || data.lessonId !== lessonId ||
      typeof data.originalName !== 'string' || !Number.isInteger(data.size) ||
      data.size <= 0) {
    throw new Error('Could not confirm upload. Reopen the lesson and check its attachments before trying again.')
  }

  return data
}

// Read the saved attachments of a lesson using the authenticated session.
export async function fetchLessonAttachments(lessonId) {
  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    throw new Error('Invalid lesson ID.')
  }

  const response = await sessionRequest(`${API_URL}/api/lessons/${lessonId}/files`)
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'Could not load attachments.')
  }

  if (!Array.isArray(data) || data.some(file =>
    !Number.isInteger(file?.id) || file.id <= 0 ||
    file.lessonId !== lessonId || typeof file.originalName !== 'string' ||
    !Number.isInteger(file.size) || file.size < 0 ||
    typeof file.mimetype !== 'string'
  )) {
    throw new Error('Invalid attachments response.')
  }

  return data
}

// Retrieve the actual image bytes, using the lesson access checks on the server.
export async function fetchAttachmentPreview(lessonId, fileId, signal) {
  if (!Number.isInteger(lessonId) || lessonId <= 0 ||
      !Number.isInteger(fileId) || fileId <= 0) {
    throw new Error('Invalid lesson or file ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${lessonId}/files/${fileId}/preview`,
    { signal }
  )

  if (!response.ok) {
    const data = await response.json().catch(() => null)
    throw new Error(data?.error || data?.message || 'Could not preview image.')
  }

  const blob = await response.blob()

  // if (response.status !== 200 || blob.size === 0 ||
  //     !['image/png', 'image/jpeg'].includes(blob.type)) {
  //   throw new Error('Invalid image preview response.')
  // }
  if (response.status !== 200 || blob.size === 0 ||
      ![
        'image/png',
        'image/jpeg',
        'application/pdf'
      ].includes(blob.type)) {
    throw new Error('Invalid file preview response.')
  }

  return blob
}

// Delete an attachment; this endpoint returns 200 with a JSON message.
export async function deleteLessonAttachment(lessonId, fileId) {
  if (!Number.isInteger(lessonId) || lessonId <= 0 ||
      !Number.isInteger(fileId) || fileId <= 0) {
    throw new Error('Invalid lesson or file ID.')
  }

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${lessonId}/files/${fileId}`,
    { method: 'DELETE' }
  )
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'Could not remove attachment.')
  }

  if (response.status !== 200 || data?.message !== 'File deleted successfully') {
    throw new Error('Could not confirm removal. Check the attachment list before trying again.')
  }
}
