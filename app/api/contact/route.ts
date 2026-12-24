// Stale clients get the direct-email fallback, not an attempt through the retired relay.
export function POST() {
  return Response.json(
    { error: "This version of the form is out of date. You can email me directly.", fallback: true },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  )
}
