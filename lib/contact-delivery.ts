export const contactTopics = {
  internship: "Internship Opportunity",
  fulltime: "Full-time Role",
  freelance: "Freelance Project",
  collaboration: "Collaboration",
  mentorship: "Mentorship Request",
  question: "General Question",
  other: "Other",
} as const

type ContactTopic = keyof typeof contactTopics
type Fields = { name: string; email: string; subject: string; message: string }
type ContactOptions = { recipient: string; siteOrigin: string; clientKey?: (request: Request) => string }
const attemptWindowMs = 10 * 60_000
const attemptLimit = 5
const requestLimit = 16_384
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const res = (status: number, data: object) => Response.json(data, {
  status,
  headers: { "Cache-Control": "no-store" },
})
const fallback = () => res(503, { error: "Delivery couldn’t be confirmed. You can email me directly.", fallback: true })

export function contactDraft(recipient: string, fields: Fields) {
  const topic = Object.hasOwn(contactTopics, fields.subject)
    ? contactTopics[fields.subject as ContactTopic]
    : "Portfolio enquiry"
  const body = [fields.message, "", "Name: " + fields.name, "Reply email: " + fields.email]
    .join("\r\n").replace(/\r?\n/g, "\r\n")
  return "mailto:" + recipient + "?subject=" + encodeURIComponent(topic) + "&body=" + encodeURIComponent(body.toWellFormed())
}

export function createContactHandler(options: ContactOptions, send: typeof fetch = fetch) {
  // Best-effort protection per warm instance, in addition to the provider's spam controls.
  const attempts = new Map<string, number>()
  let windowEnds = 0
  function canSend(request: Request) {
    const now = Date.now()
    if (now >= windowEnds) {
      attempts.clear()
      windowEnds = now + attemptWindowMs
    }
    const key = options.clientKey?.(request) || "unknown"
    const count = attempts.get(key) || 0
    if (count >= attemptLimit || (!count && attempts.size >= 256)) return false
    attempts.set(key, count + 1)
    return true
  }

  return async function POST(request: Request) {
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") || "")) {
      return res(415, { error: "Use the contact form to submit your message." })
    }
    if (request.headers.get("sec-fetch-site") === "cross-site") {
      return res(403, { error: "Open the portfolio to use its contact form." })
    }
    let fields: Record<string, unknown>
    try {
      if (Number(request.headers.get("content-length")) > requestLimit) {
        return res(413, { error: "This message is too large." })
      }
      const text = await request.text()
      if (text.length > requestLimit) return res(413, { error: "This message is too large." })
      const json: unknown = JSON.parse(text)
      if (!json || typeof json !== "object" || Array.isArray(json)) throw new Error()
      fields = json as Record<string, unknown>
    } catch {
      return res(400, { error: "Please check the form and try again." })
    }
    if (typeof fields.website === "string" && fields.website.trim()) {
      return res(400, { error: "Please check the form and try again." })
    }
    const read = (key: string) => typeof fields[key] === "string" ? fields[key].trim() : ""
    const name = read("name")
    const email = read("email")
    const message = read("message")
    const subject = read("subject")
    if (name.length < 2 || name.length > 100 || /[\r\n]/.test(name) || email.length > 254 || !emailPattern.test(email)
      || message.length < 10 || message.length > 1000 || !Object.hasOwn(contactTopics, subject)) {
      return res(400, { error: "Enter a name, valid email, topic and a message of 10–1,000 characters." })
    }
    if (!canSend(request)) {
      return res(429, { error: "Too many attempts. You can email me directly.", fallback: true })
    }
    try {
      const result = await send("https://formsubmit.co/ajax/" + options.recipient, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Origin: options.siteOrigin,
          Referer: options.siteOrigin + "/",
        },
        signal: AbortSignal.timeout(24_000),
        redirect: "error",
        body: JSON.stringify({
          name, email, message,
          _subject: "Portfolio: " + contactTopics[subject as ContactTopic],
        }),
      })
      const payload = await result.json().catch(() => null)
      if (!result.ok || (payload?.success !== true && payload?.success !== "true")) {
        console.warn("Portfolio contact relay did not confirm submission", { status: result.status })
        return fallback()
      }
      return res(200, { success: true, message: "Message submitted. Thanks for reaching out!" })
    } catch {
      console.warn("Portfolio contact relay did not respond")
      return fallback()
    }
  }
}
