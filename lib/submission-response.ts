export type SubmissionResponse = {
  status: "success";
  message: string;
};

type JsonSubmissionPayload = {
  status?: unknown;
  success?: unknown;
  message?: unknown;
  error?: unknown;
};

function isSuccessfulPayload(payload: JsonSubmissionPayload) {
  const status = String(payload.status ?? "").toLowerCase();
  return payload.success === true || ["success", "ok", "sent", "true", "1"].includes(status);
}

function cleanText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export async function parseSubmissionResponse(response: Response, fallbackMessage: string): Promise<SubmissionResponse> {
  const raw = await response.text();
  let payload: JsonSubmissionPayload | null = null;

  if (raw.trim()) {
    try {
      payload = JSON.parse(raw) as JsonSubmissionPayload;
    } catch {
      payload = null;
    }
  }

  const payloadMessage = cleanText(payload?.message) || cleanText(payload?.error);
  if (payload && isSuccessfulPayload(payload) && response.ok) {
    return { status: "success", message: payloadMessage || fallbackMessage };
  }

  if (!response.ok) {
    throw new Error(payloadMessage || fallbackMessage);
  }

  // The school's PHP endpoints may return an HTML confirmation page rather than JSON.
  // A successful 2xx response with no explicit failure marker is treated as accepted.
  const normalized = raw.toLocaleLowerCase();
  const failureMarker = /(error|failed|invalid|exception|warning|خطأ|فشل|تعذر|غير صحيح|مطلوب)/i.test(normalized);
  if (!failureMarker) {
    return { status: "success", message: payloadMessage || fallbackMessage };
  }

  throw new Error(payloadMessage || fallbackMessage);
}
