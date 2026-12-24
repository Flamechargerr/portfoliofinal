import { test } from 'node:test'
import assert from 'node:assert/strict'
import { contactDraft, createContactHandler } from '../lib/contact-delivery.ts'

const config = { recipient: 'owner@example.com', siteOrigin: 'https://portfolio.example.com' }
const fields = { name: 'Local Visitor', email: 'reply@example.com', subject: 'fulltime', message: 'A realistic test inquiry.' }
const request = (data = fields, headers = {}) => new Request('http://localhost/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...headers },
  body: JSON.stringify(data),
})
const neverSend = async () => { assert.fail('unexpected upstream send') }

test('positive FormSubmit response submits only the intended topic, reply email and message', async () => {
  for (const success of [true, 'true']) {
    const handler = createContactHandler(config, async (url, init) => {
      assert.equal(url, 'https://formsubmit.co/ajax/owner@example.com')
      assert.equal(init.method, 'POST')
      assert.equal(init.headers.Origin, 'https://portfolio.example.com')
      assert.equal(init.headers.Referer, 'https://portfolio.example.com/')
      assert.equal(init.redirect, 'error')
      assert.ok(init.signal instanceof AbortSignal)
      assert.deepEqual(JSON.parse(init.body), {
        name: fields.name, email: fields.email, message: fields.message,
        _subject: 'Portfolio: Full-time Role',
      })
      return Response.json({ success })
    })
    const result = await handler(request({ ...fields, _cc: 'other@example.com', _captcha: 'false' }))
    assert.equal(result.status, 200)
    assert.equal((await result.json()).success, true)
  }
})

test('provider rejection, false success or bad JSON never pretends to deliver or retry', async () => {
  for (const response of [
    Response.json({ success: true }, { status: 403 }),
    Response.json({ success: 'false', message: 'private data' }),
    Response.json({}),
    new Response('not JSON'),
  ]) {
    let calls = 0
    const result = await createContactHandler(config, async () => { calls++; return response })(request())
    assert.equal(calls, 1)
    assert.equal(result.status, 503)
    const payload = await result.json()
    assert.equal(payload.fallback, true)
    assert.match(payload.error, /couldn’t be confirmed/)
    assert.doesNotMatch(payload.error, /private data/)
  }
})

test('invalid fields, non-json, and a filled hidden field make no upstream call', async () => {
  const handler = createContactHandler(config, neverSend)
  assert.equal((await handler(request({ ...fields, email: 'not-an-email' }))).status, 400)
  assert.equal((await handler(request({ ...fields, subject: 'new topic' }))).status, 400)
  assert.equal((await handler(request({ ...fields, name: 'New\nLine' }))).status, 400)
  assert.equal((await handler(request({ ...fields, ignored: 'x'.repeat(17000) }))).status, 413)
  assert.equal((await handler(request({ ...fields, website: 'filled' }))).status, 400)
  assert.equal((await handler(request(fields, { 'Content-Type': 'text/plain' }))).status, 415)
  assert.equal((await handler(request(fields, { 'sec-fetch-site': 'cross-site' }))).status, 403)
})

test('fallback opens a draft with topic and complete message, without sending it', () => {
  const draft = new URL(contactDraft('owner@example.com', fields))
  assert.equal(draft.protocol, 'mailto:')
  assert.equal(draft.pathname, 'owner@example.com')
  assert.equal(draft.searchParams.get('subject'), 'Full-time Role')
  assert.equal(draft.searchParams.get('body'), 'A realistic test inquiry.\r\n\r\nName: Local Visitor\r\nReply email: reply@example.com')
})

test('provider timeout is ambiguous and never retries', async () => {
  let calls = 0
  const result = await createContactHandler(config, async () => { calls++; throw new Error('mock timeout') })(request())
  assert.equal(calls, 1)
  assert.equal(result.status, 503)
  assert.match((await result.json()).error, /couldn’t be confirmed/)
})

test('warm-instance throttle scopes attempts by client and keeps direct email fallback', async () => {
  let calls = 0
  const handler = createContactHandler({ ...config, clientKey: (req) => req.headers.get('test-ip') }, async () => {
    calls++
    return Response.json({ success: true })
  })
  for (let i = 0; i < 5; i++) {
    assert.equal((await handler(request(fields, { 'test-ip': 'one' }))).status, 200)
  }
  const denied = await handler(request(fields, { 'test-ip': 'one' }))
  assert.equal(denied.status, 429)
  assert.equal((await denied.json()).fallback, true)
  assert.equal((await handler(request(fields, { 'test-ip': 'two' }))).status, 200)
  assert.equal(calls, 6)
})
