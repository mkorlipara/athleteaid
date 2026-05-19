import type { SymptomIntake, TriageReport } from "@athleteaid/shared";
import { API_BASE_URL } from "../constants";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new ApiError(text || res.statusText, res.status);
  }
  return res.json() as Promise<T>;
}

export async function createSession(): Promise<{ session_id: string }> {
  return request("/sessions", { method: "POST" });
}

export async function saveSymptoms(sessionId: string, symptoms: SymptomIntake): Promise<void> {
  await request(`/sessions/${sessionId}/symptoms`, {
    method: "POST",
    body: JSON.stringify(symptoms),
  });
}

export async function uploadImage(
  sessionId: string,
  uri: string,
  mimeType: string
): Promise<{ filename: string; classifier: { message: string } }> {
  const form = new FormData();
  const name = uri.split("/").pop() ?? "photo.jpg";
  form.append("file", {
    uri,
    name,
    type: mimeType,
  } as unknown as Blob);

  const res = await fetch(`${API_BASE_URL}/sessions/${sessionId}/image`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    throw new ApiError(await res.text(), res.status);
  }
  return res.json();
}

export async function submitTriage(
  sessionId: string | undefined,
  symptoms: SymptomIntake,
  imageMetadata?: Record<string, unknown>
): Promise<{ session_id: string; report: TriageReport; has_urgent_red_flags: boolean }> {
  return request("/triage", {
    method: "POST",
    body: JSON.stringify({
      session_id: sessionId ?? null,
      symptoms,
      image_metadata: imageMetadata ?? null,
    }),
  });
}

export async function listSessions(): Promise<
  Array<{
    session_id: string;
    created_at: string | null;
    selected_region: string | null;
    has_urgent_red_flags: boolean;
    has_report: boolean;
  }>
> {
  return request("/sessions");
}

export async function getSession(sessionId: string): Promise<{
  session_id: string;
  report: TriageReport | null;
  has_urgent_red_flags: boolean;
}> {
  return request(`/sessions/${sessionId}`);
}
