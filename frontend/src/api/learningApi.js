import { sessionRequest } from './session'
import { API_URL } from '../config/env'

export async function fetchCourseProgress(courseId) {
  const response = await sessionRequest(
    `${API_URL}/api/courses/${courseId}/progress`
  )

  if (!response.ok) {
    throw new Error('Failed to load course progress')
  }

  return response.json()
}

export async function fetchPublicCourses({
  page = 1,
  limit = 6,
  level = ''
} = {}) {

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit)
  })

  if (level && level !== 'All') {
    params.set('level', level)
  }

  const response = await sessionRequest(
    `${API_URL}/api/courses/catalog?${params.toString()}`
  )

  if (!response.ok) {
    throw new Error('Failed to load courses')
  }

  return response.json()
}
