import assert from 'node:assert/strict'
import { test, after } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true, ws: false } })
after(() => server.close())
const { default: Routes } = await server.ssrLoadModule('/src/router.jsx')
const { default: LanguageProvider } = await server.ssrLoadModule('/src/context/LanguageProvider.jsx')
const api = await server.ssrLoadModule('/src/api/teacherApi.js')
const profileApi = await server.ssrLoadModule('/src/api/profileApi.js')

function render(path, type, role = 'USER') {
  const user = type && { id: 'viewer', role, type, firstName: 'Test Learner' }
  return renderToStaticMarkup(createElement(LanguageProvider, null,
    createElement(MemoryRouter, { initialEntries: [path] },
      createElement(Routes, { user, signOut: () => {} }))))
}

test('teacher starts in the regular dashboard and can switch; students cannot see the switch', () => {
  const teacher = render('/dashboard', 'TEACHER')
  const student = render('/dashboard', 'STUDENT')
  assert.match(teacher, /Hello, Test Learner/)
  assert.match(teacher, /href="\/teacher\/dashboard"/)
  assert.doesNotMatch(teacher, /Teacher view/)
  assert.doesNotMatch(student, /href="\/teacher\/dashboard"/)
  assert.match(student, /Browse courses/)
})

test('teacher route is protected and provides navigation back and File library', () => {
  const teacher = render('/teacher/dashboard', 'TEACHER')
  assert.match(teacher, /Teacher view/)
  assert.match(teacher, /My courses/)
  assert.match(teacher, /New course/)
  assert.match(teacher, /File library/)
  assert.match(teacher, /Back to Dashboard/i)
  assert.match(teacher, /href="\/dashboard"/)
  assert.match(render('/teacher/dashboard', 'STUDENT'), /Access denied/)
  assert.doesNotMatch(render('/teacher/dashboard'), /Teacher view/)
  assert.doesNotMatch(render('/teacher/dashboard', 'TEACHER', 'ADMIN'), /Teacher view/)
})

test('teacher APIs use the existing routes, methods, payloads and session cookies', async t => {
  const course = { id: 12, title: 'Test course', level: 'beginner' }
  const lesson = { id: 7, courseId: 12, title: 'Test lesson', content: 'Test content' }
  const attachment = { id: 4, lessonId: 7, originalName: 'test.png', size: 8, mimetype: 'image/png' }
  const responses = [
    Response.json([course]), Response.json(course, { status: 201 }), Response.json(course),
    Response.json([lesson]), Response.json(lesson, { status: 201 }), Response.json(lesson),
    Response.json([attachment]), Response.json(attachment, { status: 201 }),
    new Response(new Uint8Array([137,80,78,71,13,10,26,10]), { headers: {'Content-Type': 'image/png'} }),
    Response.json({ message: 'File deleted successfully' }),
    new Response(null, { status: 204 }), new Response(null, { status: 204 }),
  ]
  const request = t.mock.method(globalThis, 'fetch', async () => responses.shift())
  assert.deepEqual(await api.fetchMyCourses(), [course])
  assert.deepEqual(await api.createCourse(course), course)
  assert.deepEqual(await api.updateCourse(12, course), course)
  assert.deepEqual(await api.fetchCourseLessons(12), [lesson])
  assert.deepEqual(await api.createLesson(12, lesson), lesson)
  assert.deepEqual(await api.updateLesson(12, 7, lesson), lesson)
  assert.deepEqual(await api.fetchLessonAttachments(7), [attachment])
  const image = new File([new Uint8Array([137,80,78,71,13,10,26,10])], 'test.png', { type: 'image/png' })
  assert.deepEqual(await api.uploadLessonAttachment(7, image), attachment)
  assert.equal((await api.fetchAttachmentPreview(7, 4)).type, 'image/png')
  await api.deleteLessonAttachment(7, 4)
  await api.deleteLesson(12, 7)
  await api.deleteCourse(12)
  const calls = request.mock.calls.map(call => call.arguments)
  const contracts = calls.map(([url, options]) => [options.method || 'GET', new URL(url, 'https://learnhub.test').pathname])
  assert.deepEqual(contracts, [
    ['GET','/api/courses'], ['POST','/api/courses'], ['PATCH','/api/courses/12'],
    ['GET','/api/lessons/12/lessons'], ['POST','/api/lessons/12/lessons'], ['PATCH','/api/lessons/12/lessons/7'],
    ['GET','/api/lessons/7/files'], ['POST','/api/lessons/7/files'], ['GET','/api/lessons/7/files/4/preview'],
    ['DELETE','/api/lessons/7/files/4'], ['DELETE','/api/lessons/12/lessons/7'], ['DELETE','/api/courses/12'],
  ])
  assert.ok(calls.every(([,options]) => options.credentials === 'include'))
  assert.deepEqual(JSON.parse(calls[1][1].body), {title: course.title, level: course.level})
  assert.deepEqual(JSON.parse(calls[4][1].body), {title: lesson.title, content: lesson.content})
  assert.equal(calls[7][1].body.get('attachment').name, 'test.png')
  assert.equal(calls[7][1].headers, undefined)
})

test('invalid IDs and unsupported upload formats are rejected without HTTP', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected request') })
  await assert.rejects(api.deleteLessonAttachment(0, 4), /Invalid lesson or file ID/)
  await assert.rejects(api.uploadLessonAttachment(7, new File(['pdf'], 'test.pdf', { type: 'application/pdf' })), /Only PNG/)
  assert.equal(request.mock.calls.length, 0)
})

test('profile edits and account type switches use their matching backend endpoints', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'viewer', type: 'TEACHER' }))
  await profileApi.updateProfile({ firstName: 'Test' })
  await profileApi.updateProfileType('TEACHER')

  const calls = request.mock.calls.map(({ arguments: [url, options] }) => [
    new URL(url, 'https://learnhub.test').pathname,
    options.method,
    JSON.parse(options.body),
    options.credentials,
  ])
  assert.deepEqual(calls, [
    ['/api/users/profile', 'PATCH', { firstName: 'Test' }, 'include'],
    ['/api/users/type', 'PATCH', { type: 'TEACHER' }, 'include'],
  ])
})
