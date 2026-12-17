import assert from 'node:assert/strict'
import { test, after } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true, ws: false } })
after(() => server.close())
const { default: Routes } = await server.ssrLoadModule('/src/router.jsx')
const { verifySession } = await server.ssrLoadModule('/src/api/client.js')

function render(path, role) {
  const user = role && { id: 'viewer', role }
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
