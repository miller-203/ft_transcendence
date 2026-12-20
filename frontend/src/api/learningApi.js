import { sessionRequest } from './session'
import { API_URL } from '../config/env'

async function readResponse(response) {
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.error || data?.message || 'Request failed')
    error.status = response.status
    throw error
  }
  if (data === null) throw new Error('Invalid server response')
  return data
}

// The application catalog is separate from the external API-key interface.
// The current catalog endpoint returns an array, so filter and paginate locally.
export async function fetchPublicCourses({ signal } = {}) {
  const response = await sessionRequest(`${API_URL}/api/courses/catalog`, { signal })
  const data = await readResponse(response)
  if (!Array.isArray(data)) throw new Error('Invalid course catalog response')
  return data
}

export async function fetchCourseLessons(courseId, { signal } = {}) {
  const response = await sessionRequest(
    `${API_URL}/api/lessons/${courseId}/lessons`,
    { signal }
  )
  const data = await readResponse(response)
  if (!Array.isArray(data)) throw new Error('Invalid lessons response')
  return data
}

export async function fetchLearningCourse(courseId, signal) {
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error('Invalid course ID.')
  }

  const [response, lessons] = await Promise.all([
    sessionRequest(`${API_URL}/api/courses/${courseId}`, { signal }),
    fetchCourseLessons(courseId, { signal })
  ])

  const course = await readResponse(response)

  if (typeof course?.title !== 'string') {
    throw new Error('Invalid course response.')
  }

  return {
    course,
    lessons: [...lessons].sort((a, b) => a.id - b.id)
  }
}
