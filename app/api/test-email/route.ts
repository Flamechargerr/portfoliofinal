export function POST() {
  return Response.json({ error: "The public email test is retired." }, { status: 410 })
}
