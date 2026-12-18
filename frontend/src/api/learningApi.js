
import { sessionRequest } from './session'
import { API_URL } from '../config/env'
import { getDashboardApiKey } from '../config/authStorage'


async function readResponse(response) {
  const data = await response.json()

  if (!response.ok) {
    const error = new Error(
      data.error || 'Request failed'
    )
    error.status = response.status
    throw error
  }

  return data
}


// 1. Get courses

export async function fetchPublicCourses({
  page = 1,
  limit = 6,
  level = 'All'
} = {}) {

  const apiKey = getDashboardApiKey()

  if (!apiKey) {
    throw new Error(
      'Create an API key named dashboard from the Public API page.'
    )
  }

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit)
  })

  if (level && level !== 'All') {
    params.set('level', level)
  }

  const response = await fetch(
    `${API_URL}/api/public/courses?${params}`,
    {
      headers: {
        'x-api-key': apiKey
      }
    }
  )

  return readResponse(response)
}


// 2. Get progress for one course

export async function fetchCourseProgress(courseId) {

  const response = await sessionRequest(
    `${API_URL}/api/courses/${courseId}/progress`
  )

  try {
    return await readResponse(response)
  }
  catch (error) {
    if (
      error.status === 404 &&
      error.message === 'Progress not found'
    ) {
      return null
    }

    throw error
  }
}


// 3. Start a course

export async function startCourseProgress(courseId) {

  const existing = await fetchCourseProgress(courseId)

  if (existing) {
    return existing
  }

  const response = await sessionRequest(
    `${API_URL}/api/courses/${courseId}/progress`,
    {
      method: 'POST'
    }
  )

  if (response.status === 409) {
    const existing = await fetchCourseProgress(courseId)

    if (existing) {
      return existing
    }
  }

  return readResponse(response)
}


// 4. Get student's courses

export async function fetchMyProgress() {

  const firstPage = await fetchPublicCourses({
    page: 1,
    limit: 50
  })

  const courses = [...firstPage.courses]

  for (
    let page = 2;
    page <= firstPage.pagination.totalPages;
    page++
  ) {
    const data = await fetchPublicCourses({
      page,
      limit: 50
    })

    courses.push(...data.courses)
  }

  const uniqueCourses = [
    ...new Map(courses.map(course => [
      course.id,
      course
    ])).values()
  ]

  const records = []

  for (let i = 0; i < uniqueCourses.length; i += 6) {

    const batch = uniqueCourses.slice(i, i + 6)

    const results = await Promise.all(
      batch.map(async course => {

        const progress = await fetchCourseProgress(
          course.id
        )

        if (!progress) {
          return null
        }

        return {
          ...progress,
          course
        }
      })
    )

    records.push(...results.filter(Boolean))
  }

  return records
}


// 5. Update course progress

export async function updateCourseProgress(
  courseId,
  progress
) {
  const response = await sessionRequest(
    `${API_URL}/api/courses/${courseId}/progress`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ progress })
    }
  )

  return readResponse(response)
}


// 6. Get course lessons

export async function fetchCourseLessons(courseId) {

  const response = await sessionRequest(
    `${API_URL}/api/lessons/${courseId}/lessons`
  )

  return readResponse(response)
}
