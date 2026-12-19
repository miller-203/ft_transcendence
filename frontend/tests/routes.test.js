import assert from 'node:assert/strict'
import { test, after } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true, ws: false } })
after(() => server.close())
const { default: Routes } = await server.ssrLoadModule('/src/router.jsx')
const { fetchPublicCourses, fetchCourseLessons } = await server.ssrLoadModule('/src/api/learningApi.js')
const { fetchFriends } = await server.ssrLoadModule('/src/api/profileApi.js')
const { verifySession } = await server.ssrLoadModule('/src/api/client.js')

function render(path, role) {
  const user = role && { id: 'viewer', role, type: 'STUDENT', firstName: 'Test Learner' }
  return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [path] }, createElement(Routes, { user })))
}

test('guests can open login and registration', () => {
  assert.match(render('/login'), /Sign in to your account/)
  assert.match(render('/register'), /Create your account/)
})

test('only staff can open the users panel and selected profile', () => {
  const path = '/profile/12345678-1234-1234-1234-123456789abc'
  assert.match(render('/admin', 'USER'), /Access denied/)
  assert.match(render(path, 'USER'), /Access denied/)
  for (const role of ['ADMIN', 'MODERATOR']) {
    assert.match(render('/admin', role), /Overview/)
    assert.match(render(path, role), /Back to users/)
  }
})

test('verification requires a server identity and sends the cookie', async (t) => {
  const user = { id: 'viewer', role: 'ADMIN' }
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ valid: true, user }))
  assert.deepEqual(await verifySession(), user)
  assert.equal(request.mock.calls[0].arguments[1].credentials, 'include')
  request.mock.mockImplementation(async () => Response.json({ valid: true }))
  await assert.rejects(verifySession(), /Invalid session/)
})

test('the student dashboard uses its own header and receives the authenticated user', () => {
  const markup = render('/dashboard', 'USER')
  assert.match(markup, /Hello, Test Learner/)
  assert.match(markup, /Browse courses/)
  assert.match(markup, /Profile and settings/)
  assert.equal((markup.match(/<header/g) || []).length, 1)
  assert.doesNotMatch(render('/dashboard'), /Browse courses/)
})

test('the dashboard uses the real catalog, lessons and friends API contracts', async (t) => {
  const courses = [{ id: 1, title: 'C', level: 'beginner' }]
  const lessons = [{ id: 2, title: 'Pointers', content: 'Lesson content' }]
  const friends = [{ id: 'friend', username: 'friend' }]
  const responses = [courses, lessons, friends]
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json(responses.shift()))
  assert.deepEqual(await fetchPublicCourses(), courses)
  assert.deepEqual(await fetchCourseLessons(1), lessons)
  assert.deepEqual(await fetchFriends(), friends)
  const calls = request.mock.calls.map((call) => call.arguments)
  assert.deepEqual(calls.map(([url]) => new URL(url, 'http://localhost').pathname), [
    '/api/courses/catalog', '/api/lessons/1/lessons', '/api/users/friends',
  ])
  for (const [, options] of calls) {
    assert.equal(options.credentials, 'include')
    assert.equal(options.headers?.['x-api-key'], undefined)
  }
  request.mock.mockImplementation(async () => Response.json({ unexpected: true }))
  await assert.rejects(fetchPublicCourses(), /Invalid course catalog response/)
})
