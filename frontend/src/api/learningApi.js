import { apiRequest } from './client'
import { PUBLIC_API_KEY } from '../config/env'

function toPositiveInt(value) {
  const num = Number(value)
  return Number.isInteger(num) && num > 0 ? num : null
}

// --- Public Catalog ---
export async function fetchPublicCourses({ page = 1, limit = 6, level = '', search = '' } = {}) {
  if (!PUBLIC_API_KEY) {
    throw new Error('Missing VITE_PUBLIC_API_KEY in frontend/.env.')
  }
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })
  if (level && level !== 'All') params.set('level', level)
  if (search.trim()) params.set('search', search.trim())

  return apiRequest(`/api/public/courses?${params.toString()}`, {
    headers: { 'x-api-key': PUBLIC_API_KEY },
  })
}

// --- Student Progress ---
export async function fetchCourseProgress(courseId) {
  const id = toPositiveInt(courseId)
  if (!id) throw new Error('Invalid course ID.')
  return apiRequest(`/api/courses/${id}/progress`)
}

export async function startCourseProgress(courseId) {
  const id = toPositiveInt(courseId)
  if (!id) throw new Error('Invalid course ID.')
  return apiRequest(`/api/courses/${id}/progress`, { method: 'POST' })
}

export async function updateCourseProgress(courseId, progress) {
  const id = toPositiveInt(courseId)
  const value = Number(progress)
  if (!id) throw new Error('Invalid course ID.')
  if (!Number.isInteger(value) || value < 0 || value > 100) {
    throw new Error('Progress must be an integer between 0 and 100.')
  }
  return apiRequest(`/api/courses/${id}/progress`, {
    method: 'PATCH',
    body: { progress: value },
  })
}

// --- Teacher Courses ---
export async function fetchTeacherCourses({ level = '', search = '', page = 1, limit = 20 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })
  if (level && level !== 'All') params.set('level', level)
  if (search.trim()) params.set('search', search.trim())
  return apiRequest(`/api/courses?${params.toString()}`)
}

export async function createTeacherCourse({ title, level }) {
  return apiRequest('/api/courses', {
    method: 'POST',
    body: { title, level },
  })
}

export async function updateTeacherCourse(courseId, payload) {
  const id = toPositiveInt(courseId)
  if (!id) throw new Error('Invalid course ID.')
  return apiRequest(`/api/courses/${id}`, {
    method: 'PATCH',
    body: payload,
  })
}

export async function deleteTeacherCourse(courseId) {
  const id = toPositiveInt(courseId)
  if (!id) throw new Error('Invalid course ID.')
  return apiRequest(`/api/courses/${id}`, { method: 'DELETE' })
}

// --- Lessons ---
export async function fetchCourseLessons(courseId) {
  const id = toPositiveInt(courseId)
  if (!id) throw new Error('Invalid course ID.')
  return apiRequest(`/api/lessons/${id}/lessons`)
}

export async function createCourseLesson(courseId, { title, content }) {
  const id = toPositiveInt(courseId)
  if (!id) throw new Error('Invalid course ID.')
  return apiRequest(`/api/lessons/${id}/lessons`, {
    method: 'POST',
    body: { title, content },
  })
}

export async function updateCourseLesson(courseId, lessonId, payload) {
  const cId = toPositiveInt(courseId)
  const lId = toPositiveInt(lessonId)
  if (!cId || !lId) throw new Error('Invalid course or lesson ID.')
  return apiRequest(`/api/lessons/${cId}/lessons/${lId}`, {
    method: 'PATCH',
    body: payload,
  })
}

export async function deleteCourseLesson(courseId, lessonId) {
  const cId = toPositiveInt(courseId)
  const lId = toPositiveInt(lessonId)
  if (!cId || !lId) throw new Error('Invalid course or lesson ID.')
  return apiRequest(`/api/lessons/${cId}/lessons/${lId}`, { method: 'DELETE' })
}

// --- Lesson Files ---
export async function fetchLessonFiles(lessonId) {
  const lId = toPositiveInt(lessonId)
  if (!lId) throw new Error('Invalid lesson ID.')
  return apiRequest(`/api/lessons/${lId}/files`)
}

export async function uploadLessonFile(lessonId, file) {
  const lId = toPositiveInt(lessonId)
  if (!lId) throw new Error('Invalid lesson ID.')
  const formData = new FormData()
  formData.append('attachment', file)
  return apiRequest(`/api/lessons/${lId}/files`, {
    method: 'POST',
    body: formData,
  })
}

export async function deleteLessonFile(lessonId, fileId) {
  const lId = toPositiveInt(lessonId)
  const fId = toPositiveInt(fileId)
  if (!lId || !fId) throw new Error('Invalid lesson or file ID.')
  return apiRequest(`/api/lessons/${lId}/files/${fId}`, { method: 'DELETE' })
}