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
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const relayURL = "https://formsubmit.co/ajax/tripathy.anamay23@gmail.com"

export function contactDraft(recipient: string, fields: Fields) {
  const topic = Object.hasOwn(contactTopics, fields.subject)
    ? contactTopics[fields.subject as ContactTopic]
    : "Portfolio enquiry"
  const body = [fields.message, "", "Name: " + fields.name, "Reply email: " + fields.email]
    .join("\r\n").replace(/\r?\n/g, "\r\n")
  return "mailto:" + recipient + "?subject=" + encodeURIComponent(topic) + "&body=" + encodeURIComponent(body.toWellFormed())
}

export async function submitContact(
  fields: Fields & { website: string },
  send: typeof fetch = fetch,
): Promise<"submitted" | "invalid" | "unconfirmed"> {
  const { name, email, subject, message } = {
    name: fields.name.trim(),
    email: fields.email.trim(),
    subject: fields.subject,
    message: fields.message.trim(),
  }
  if (fields.website.trim() || name.length < 2 || name.length > 100 || /[\r\n]/.test(name)
    || email.length > 254 || !emailPattern.test(email)
    || message.length < 10 || message.length > 1000 || !Object.hasOwn(contactTopics, subject)) {
    return "invalid"
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 25_000)
  try {
    const response = await send(relayURL, {
      method: "POST",
      mode: "cors",
      credentials: "omit",
      referrerPolicy: "origin",
      redirect: "error",
      signal: controller.signal,
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        name, email, message,
        _subject: "Portfolio: " + contactTopics[subject as ContactTopic],
      }),
    })
    if (!response.ok) return "unconfirmed"
    const payload = await response.json()
    return payload?.success === true || payload?.success === "true" ? "submitted" : "unconfirmed"
  } catch {
    return "unconfirmed"
  } finally {
    clearTimeout(timer)
  }
}
