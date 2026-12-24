import { test } from 'node:test'
import assert from 'node:assert/strict'
import { contactDraft, submitContact } from '../lib/contact-delivery.ts'
import { POST as retiredRoute } from '../app/api/contact/route.ts'

const fields = { name: 'Local Visitor', email: 'reply@example.com', subject: 'fulltime', message: 'A realistic test inquiry.', website: '' }

test('browser sends one credential-free CORS request with the intended fields', async () => {
  for (const success of [true, 'true']) {
    let attempts = 0
    const result = await submitContact({ ...fields, _cc: 'other@example.com', _captcha: 'false' }, async (url, init) => {
      attempts++
      assert.equal(url, 'https://formsubmit.co/ajax/tripathy.anamay23@gmail.com')
      assert.equal(init.method, 'POST')
      assert.equal(init.mode, 'cors')
      assert.equal(init.credentials, 'omit')
      assert.equal(init.referrerPolicy, 'origin')
      assert.equal(init.redirect, 'error')
      assert.equal(init.headers.Accept, 'application/json')
      assert.ok(init.signal instanceof AbortSignal)
      assert.deepEqual(JSON.parse(init.body), {
        name: fields.name, email: fields.email, message: fields.message, _subject: 'Portfolio: Full-time Role',
      })
      return Response.json({ success })
    })
    assert.equal(result, 'submitted')
    assert.equal(attempts, 1)
  }
})

test('rejection, false, malformed reply and network errors remain unconfirmed without retry', async () => {
  for (const response of [
    () => Response.json({ success: true }, { status: 403 }),
    () => Response.json({ success: 'false', message: 'private data' }),
    () => Response.json({}),
    () => new Response('not JSON'),
    () => { throw new DOMException('mock timeout', 'AbortError') },
  ]) {
    let attempts = 0
    assert.equal(await submitContact(fields, async () => { attempts++; return response() }), 'unconfirmed')
    assert.equal(attempts, 1)
  }
})

test('invalid input never forwards', async () => {
  for (const change of [
    { email: 'not-an-email' }, { subject: '__proto__' }, { website: 'filled' },
    { name: 'New\nLine' }, { message: '' }, { message: 'x'.repeat(1001) },
  ]) {
    let sent = false
    assert.equal(await submitContact({ ...fields, ...change }, async () => { sent = true }), 'invalid')
    assert.equal(sent, false)
  }
})

test('stale clients receive a no-store fallback instead of resubmitting via the legacy API', async () => {
  const response = retiredRoute()
  assert.equal(response.status, 410)
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  assert.equal((await response.json()).fallback, true)
})

test('direct draft contains the intended subject and exact text without sending it', () => {
  const draft = new URL(contactDraft('owner@example.com', fields))
  assert.equal(draft.protocol, 'mailto:')
  assert.equal(draft.pathname, 'owner@example.com')
  assert.equal(draft.searchParams.get('subject'), 'Full-time Role')
  assert.equal(draft.searchParams.get('body'), 'A realistic test inquiry.\r\n\r\nName: Local Visitor\r\nReply email: reply@example.com')
})
