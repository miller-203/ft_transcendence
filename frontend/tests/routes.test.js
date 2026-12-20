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
const { fetchPublicCourses, fetchCourseLessons } = await server.ssrLoadModule('/src/api/learningApi.js')
const { fetchFriends } = await server.ssrLoadModule('/src/api/profileApi.js')
const { verifySession } = await server.ssrLoadModule('/src/api/client.js')

function render(path, role, language = 'en', type = 'STUDENT') {
  const user = role && { id: 'viewer', role, type, firstName: 'Test Learner' }
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => key === 'language' ? language : null },
  })
  try {
    return renderToStaticMarkup(
      createElement(MemoryRouter, { initialEntries: [path] },
        createElement(LanguageProvider, null, createElement(Routes, { user }))
      )
    )
  } finally {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage)
    else delete globalThis.localStorage
  }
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
    // ProfilePage now initially loads the selected profile asynchronously.
    assert.match(render(path, role), /Loading profile/)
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
  // The latest main hides WelcomeSection; the real user's name is in the activity sidebar.
  assert.match(markup, /Test Learner/)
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

test('dashboard language controls use the saved language and translate UI', () => {
  const en = render('/dashboard', 'USER', 'en')
  const fr = render('/dashboard', 'USER', 'fr')
  const ar = render('/dashboard', 'USER', 'ar')
  assert.match(en, /Browse courses/)
  assert.match(fr, /Explorer les cours/)
  assert.match(ar, /تصفح الدورات/)
  assert.match(ar, /الأصدقاء/)
  assert.match(ar, /طالب/)
  assert.match(ar, /lang="ar"[^>]*aria-pressed="true"/)
  assert.match(fr, /lang="fr"[^>]*aria-pressed="true"/)
  assert.match(render('/dashboard', 'USER', 'invalid'), /Browse courses/)
})

test('teacher and learning routes share the selected language', () => {
  const teacher = render('/teacher/dashboard', 'USER', 'ar', 'TEACHER')
  assert.match(teacher, /دوراتي/)
  assert.match(teacher, /دورة جديدة/)
  assert.match(teacher, /lang="ar"[^>]*aria-pressed="true"/)
  assert.match(render('/learn/not-a-course', 'USER', 'fr'), /Cours invalide/)
  assert.match(render('/learn/not-a-course', 'USER', 'ar'), /دورة غير صالحة/)
})

test('every remaining route displays its saved French and Arabic language', () => {
  const cases = [
    ['/', undefined, /Apprenez ensemble/, /نتعلم معاً/],
    ['/login', undefined, /Connectez-vous à votre compte/, /تسجيل الدخول إلى حسابك/],
    ['/register', undefined, /Créez votre compte/, /أنشئ حسابك/],
    ['/profile', 'USER', /Chargement du profil/, /جارٍ تحميل الملف الشخصي/],
    ['/public-api', undefined, /Clés API/, /مفاتيح API/],
    ['/admin', 'ADMIN', /Vue d’ensemble du tableau de bord/, /نظرة عامة على لوحة التحكم/],
    ['/privacy-policy', undefined, /Politique de confidentialité/, /سياسة الخصوصية/],
    ['/terms-of-service', undefined, /Conditions d&#x27;utilisation/, /شروط الاستخدام/],
    ['/403', undefined, /Accès refusé/, /تم رفض الوصول/],
    ['/unknown-page', undefined, /Page introuvable/, /الصفحة غير موجودة/],
    ['/auth/callback', undefined, /Finalisation de la connexion Google/, /جارٍ إكمال تسجيل الدخول عبر Google/],
  ]
  for (const [path, role, fr, ar] of cases) {
    for (const [language, expected] of [['fr', fr], ['ar', ar]]) {
      const markup = render(path, role, language)
      assert.match(markup, expected, path + ' / ' + language)
      assert.match(markup, new RegExp('lang="' + language + '"[^>]*aria-pressed="true"'), path)
    }
  }
})

test('all three language dictionaries have equal keys and interpolation placeholders', async () => {
  const { readFile } = await import('node:fs/promises')
  const [en, fr, ar] = await Promise.all(['en', 'fr', 'ar'].map(async (language) =>
    JSON.parse(await readFile(new URL('../src/i18n/locales/' + language + '.json', import.meta.url), 'utf8'))
  ))
  for (const dictionary of [fr, ar]) {
    assert.deepEqual(Object.keys(dictionary).sort(), Object.keys(en).sort())
    for (const key of Object.keys(en)) {
      assert.ok(dictionary[key], 'Empty translation: ' + key)
      const tokens = (text) => (text.match(/\{\w+\}/g) || []).sort()
      assert.deepEqual(tokens(dictionary[key]), tokens(en[key]), 'Interpolation: ' + key)
    }
  }
})
