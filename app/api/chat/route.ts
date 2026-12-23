import { githubUrl } from "@/lib/github-data"
import { bio, profile, careerText, trainingText, featured } from "@/lib/portfolio"
import { streamText } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(req: Request) {
  try {
    const { messages } = await req.json()

    // Validate messages
    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "Invalid messages format" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    // Check if OpenAI API key is available
    if (!process.env.OPENAI_API_KEY) {
      console.error("OPENAI_API_KEY is not set")
      return new Response(
        JSON.stringify({
          error: "AI service is not configured. Please contact the administrator.",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      )
    }

    const systemPrompt = `Answer questions about Anamay Tripathy using only this portfolio information.
    ${bio}
    Experience and education: ${careerText}
    Professional development: ${trainingText}
    Courses, badges and Forage simulations are learning activities, never employers or accredited degrees.
    Projects: ${featured.map(p => p.title + " — " + p.description).join("\n")}
    Contact: ${profile.email}, ${profile.linkedin}, ${githubUrl}
    Do not guess current availability, job titles, performance claims or changing counts.
    When a detail is unavailable, say so and direct visitors to the profile or contact form.`

    const result = await streamText({
      model: openai("gpt-4o-mini"), // Using gpt-4o-mini for better reliability
      system: systemPrompt,
      messages,
    })

    return result.toTextStreamResponse()
  } catch (error: any) {
    console.error("Chat API Error:", error)

    // More specific error handling
    if (error.message?.includes("API key")) {
      return new Response(
        JSON.stringify({
          error: "AI service authentication failed. Please check configuration.",
        }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        },
      )
    }

    if (error.message?.includes("rate limit")) {
      return new Response(
        JSON.stringify({
          error: "AI service is temporarily busy. Please try again in a moment.",
        }),
        {
          status: 429,
          headers: { "Content-Type": "application/json" },
        },
      )
    }

    return new Response(
      JSON.stringify({
        error: "I'm having trouble processing your request right now. Please try again in a moment.",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}
