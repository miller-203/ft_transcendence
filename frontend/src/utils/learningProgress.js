// Device-only progress, scoped to the signed-in user AND course.
function progressKey(userId, courseId) {
  return `learnhub:completed:${userId}:${courseId}`
}

export function readCompletedLessons(userId, courseId) {
  try {
    const value = JSON.parse(window.localStorage.getItem(progressKey(userId, courseId)) || '[]')
    return Array.isArray(value) ? value.filter(id => Number.isInteger(id) && id > 0) : []
  } catch {
    return []
  }
}

export function saveCompletedLessons(userId, courseId, ids) {
  try {
    window.localStorage.setItem(progressKey(userId, courseId), JSON.stringify(ids))
    return true
  } catch {
    return false
  }
}
