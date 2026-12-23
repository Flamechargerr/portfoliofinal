import { test } from 'node:test'
import assert from 'node:assert/strict'
import { contactDraft, createContactHandler } from '../lib/contact-delivery.ts'

const config = () => ({ RESEND_API_KEY: 'mock-key', CONTACT_FROM_EMAIL: 'site@example.com', CONTACT_TO_EMAIL: 'owner@example.com' })
const fields = { name: 'Local Visitor', email: 'reply@example.com', subject: 'fulltime', message: 'A realistic test inquiry.' }
const request = (data = fields, headers = {}) => new Request('http://localhost/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...headers },
  body: JSON.stringify(data),
})
const neverSend = async () => { assert.fail('unexpected upstream send') }

test('accepted provider response sends the exact topic and reply email', async () => {
  const handler = createContactHandler(config, async (url, init) => {
    assert.equal(url, 'https://api.resend.com/emails')
    const data = JSON.parse(init.body)
    assert.deepEqual(data.to, ['owner@example.com'])
    assert.equal(data.reply_to, fields.email)
    assert.equal(data.subject, 'Portfolio: Full-time Role')
    assert.match(data.text, /A realistic test inquiry\./)
    assert.equal('html' in data, false)
    return Response.json({ id: 'mock-accepted' })
  })
  const result = await handler(request())
  assert.equal(result.status, 200)
  assert.equal((await result.json()).success, true)
})

test('missing configuration returns honest fallback with no send', async () => {
  const result = await createContactHandler(() => ({}), neverSend)(request())
  assert.equal(result.status, 503)
  assert.equal((await result.json()).fallback, true)
})

test('rejection or a success response without a message id never pretends to send', async () => {
  for (const [status, payload] of [[403, { error: 'private data' }], [200, {}]]) {
    const result = await createContactHandler(config, async () => Response.json(payload, { status }))(request())
    assert.equal(result.status, 503)
    assert.doesNotMatch(await result.text(), /private data/)
  }
})

test('invalid fields, non-json, and a filled hidden field make no upstream call', async () => {
  const handler = createContactHandler(config, neverSend)
  assert.equal((await handler(request({ ...fields, email: 'not-an-email' }))).status, 400)
  assert.equal((await handler(request({ ...fields, subject: 'new topic' }))).status, 400)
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

test('provider timeout or transport failure returns the direct-email fallback', async () => {
  const result = await createContactHandler(config, async () => { throw new Error('mock timeout') })(request())
  assert.equal(result.status, 503)
  assert.equal((await result.json()).fallback, true)
})
