import type { Student } from "./types";

const API_BASE = "https://school-ai-report-assistant.onrender.com"; 
export type DraftRequest = {
  name: string;
  class_name: string;
  score: number | null;
};

/**
 * POST to /draft-comment-stream and call onToken for each streamed chunk.
 * Uses fetch + ReadableStream so we can send a POST body (EventSource can't).
 */
export async function streamComment(
  payload: DraftRequest,
  onToken: (token: string) => void,
  onNotice?: (notice: string) => void,
  signal?: AbortSignal
): Promise<void> {
    const res = await fetch(`${API_BASE}/draft-comment-stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok || !res.body) {
    const detail = await res.text();
    throw new Error(detail || `Server error: ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      throw new Error("The AI stream ended before it was complete.");
    }
    buffer += decoder.decode(value, { stream: true });

    // SSE events end with \n\n
    let idx: number;
    while ((idx = buffer.indexOf("\n\n")) !== -1) {
      const rawEvent = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);

      for (const line of rawEvent.split("\n")) {
        if (!line.startsWith("data: ")) continue;
        const data = line.slice(6);
        if (data === "[DONE]") return;

        let parsed: unknown;
        try {
          parsed = JSON.parse(data);
        } catch {
          throw new Error("The AI service returned malformed stream data.");
        }

        if (typeof parsed !== "object" || parsed === null) {
          throw new Error("The AI service returned an invalid stream event.");
        }
        if ("error" in parsed && typeof parsed.error === "string") {
          throw new Error(parsed.error);
        }
        if ("notice" in parsed && typeof parsed.notice === "string") {
          onNotice?.(parsed.notice);
          continue;
        }
        if ("token" in parsed && typeof parsed.token === "string") {
          onToken(parsed.token);
          continue;
        }
        throw new Error("The AI service returned an unsupported stream event.");
      }
    }
  }
}

export async function chatWithAI(
  question: string,
  students: Student[]
): Promise<string> {
  const context = students
    .map((s) => `${s.name} (${s.className}): Score ${s.score ?? "not entered"}`)
    .join("\n");

    const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, students_context: context }),
  });

  if (!res.ok) throw new Error("Failed to get answer");
  const data: unknown = await res.json();
  if (
    typeof data !== "object" ||
    data === null ||
    !("answer" in data) ||
    typeof data.answer !== "string"
  ) {
    throw new Error("The chat service returned an invalid response.");
  }
  return data.answer;
}