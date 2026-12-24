import { createContactHandler } from "@/lib/contact-delivery"

export const maxDuration = 30

export const POST = createContactHandler({
  recipient: "tripathy.anamay23@gmail.com",
  siteOrigin: "https://anamay.vercel.app",
  // Vercel populates this header with the client's address; never trust it elsewhere.
  clientKey: (request) => process.env.VERCEL === "1"
    ? request.headers.get("x-vercel-forwarded-for")?.trim().slice(0, 64) || "unknown"
    : "local",
})
