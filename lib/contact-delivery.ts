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
type ContactEnvironment = { RESEND_API_KEY?: string; CONTACT_FROM_EMAIL?: string; CONTACT_TO_EMAIL?: string }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const res = (status: number, data: object) => Response.json(data, {
  status,
  headers: { "Cache-Control": "no-store" },
})
const fallback = () => res(503, { error: "The form couldn’t send your message. Use the direct email option below.", fallback: true })

export function contactDraft(recipient: string, fields: Fields) {
  const topic = Object.hasOwn(contactTopics, fields.subject)
    ? contactTopics[fields.subject as ContactTopic]
    : "Portfolio enquiry"
  const body = [fields.message, "", "Name: " + fields.name, "Reply email: " + fields.email]
    .join("\r\n").replace(/\r?\n/g, "\r\n")
  return "mailto:" + recipient + "?subject=" + encodeURIComponent(topic) + "&body=" + encodeURIComponent(body.toWellFormed())
}

export function createContactHandler(env: () => ContactEnvironment, send: typeof fetch = fetch) {
  return async function POST(request: Request) {
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") || "")) {
      return res(415, { error: "Use the contact form to submit your message." })
    }
    if (request.headers.get("sec-fetch-site") === "cross-site") {
      return res(403, { error: "Open the portfolio to use its contact form." })
    }
    let fields: Record<string, unknown>
    try {
      const json: unknown = await request.json()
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
    if (name.length < 2 || name.length > 100 || email.length > 254 || !emailPattern.test(email)
      || message.length < 10 || message.length > 1000 || !Object.hasOwn(contactTopics, subject)) {
      return res(400, { error: "Enter a name, valid email, topic and a message of 10–1,000 characters." })
    }
    const { RESEND_API_KEY: key, CONTACT_FROM_EMAIL: from, CONTACT_TO_EMAIL: to } = env()
    if (!key?.trim() || !from?.trim() || !to?.trim()) return fallback()
    try {
      const result = await send("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(8_000),
        redirect: "error",
        body: JSON.stringify({
          from, to: [to], reply_to: email,
          subject: "Portfolio: " + contactTopics[subject as ContactTopic],
          text: "Name: " + name + "\nReply email: " + email + "\n\n" + message,
        }),
      })
      const payload = await result.json().catch(() => null)
      if (!result.ok || typeof payload?.id !== "string" || !payload.id) {
        console.error("Portfolio contact provider did not accept email", { status: result.status })
        return fallback()
      }
      return res(200, { success: true, message: "Message submitted. Thanks for reaching out!" })
    } catch {
      console.error("Portfolio contact provider unavailable")
      return fallback()
    }
  }
}
