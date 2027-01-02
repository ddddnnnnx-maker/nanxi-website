// The game server owns the signed rounds. Only forward game JSON, never site cookies.
export const maxDuration = 60;

export async function POST(request: Request, { params }: { params: { action: string } }) {
  if (!["start", "judge", "reveal", "evaluate"].includes(params.action)) {
    return new Response(null, { status: 404 });
  }
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return new Response(null, { status: 415 });
  }
  const body = await request.text();
  if (body.length > 65536) return new Response(null, { status: 413 });
  try {
    const response = await fetch("https://www.kanshanyouwantang.fun/api/" + params.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      redirect: "error",
      cache: "no-store",
      signal: request.signal,
    });
    return Response.json(await response.json(), { status: response.status });
  } catch {
    return Response.json({ error: "service_unavailable" }, { status: 502 });
  }
}
