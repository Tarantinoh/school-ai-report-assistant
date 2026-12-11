const backendBaseUrl =
  process.env.BACKEND_API_URL ?? "http://127.0.0.1:8000";

export async function POST(request: Request) {
  let backendResponse: Response;

  try {
    backendResponse = await fetch(
      `${backendBaseUrl.replace(/\/+$/, "")}/draft-comment-stream`,
      {
        method: "POST",
        headers: {
          "Content-Type": request.headers.get("content-type") ?? "application/json",
        },
        body: await request.text(),
        cache: "no-store",
        signal: request.signal,
      }
    );
  } catch (error) {
    console.error("Could not connect to the AI backend.", error);
    return new Response(
      "AI backend is unavailable. Start both services with `npm run dev`.",
      { status: 503 }
    );
  }

  return new Response(backendResponse.body, {
    status: backendResponse.status,
    headers: {
      "Content-Type":
        backendResponse.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-cache",
    },
  });
}
