import { test } from 'node:test'
import assert from 'node:assert/strict'
import { locales, transl } from '../dist/index.js'
const flatten = (value, path = '') => Object.fromEntries(Object.entries(value).flatMap(([key, child]) => typeof child === 'string' ? [[path + key, child]] : Object.entries(flatten(child, path + key + '.'))))
const source = flatten(locales.en)
for (const [language, messages] of Object.entries(locales)) {
  test(`${language}: complete keys and matching interpolation placeholders`, () => {
    const target = flatten(messages)
    assert.deepEqual(Object.keys(target).sort(), Object.keys(source).sort())
    for (const [key, english] of Object.entries(source)) {
      assert.ok(target[key].trim() && target[key] !== '__MISSING__', key)
      const params = text => [...new Set(text.match(/\{[A-Za-z0-9_]+\}/g) || [])].sort()
      assert.deepEqual(params(target[key]), params(english), key)
      assert.notEqual(transl(key, undefined, language), key, key)
    }
  })
  test(`${language}: admin/security/status messages interpolate user data literally`, () => {
    const email = 'name$&@example.test'
    assert.ok(transl('client.admin_console.reset_sent', { email }, language).includes(email))
    assert.ok(transl('client.admin_console.action_completed', { action: 'Action', name: '$&' }, language).includes('$&'))
    assert.ok(transl('client.bootcamp_cms.assigned_notice', { course: 'Course', bootcamp: 'Bootcamp' }, language).includes('Course'))
    assert.equal(transl('client.admin_console.reset_sent', { email }, language).includes('{email}'), false)
  })
}
test('representative admin/security/status labels are translated', () => {
  for (const language of ['es', 'fr', 'ja']) {
    assert.notEqual(locales[language].client.admin_console.users, locales.en.client.admin_console.users)
    assert.notEqual(locales[language].client.status_labels.suspended, locales.en.client.status_labels.suspended)
    assert.notEqual(locales[language].client.security.reset_title, locales.en.client.security.reset_title)
  }
})
