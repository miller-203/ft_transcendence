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

