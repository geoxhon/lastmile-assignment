export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "/api";

export type ApiErrorKind =
  | "not_found"
  | "conflict"
  | "validation"
  | "server"
  | "network"
  | "unknown";

export class ApiError extends Error {
  constructor(
    public status: number,
    public kind: ApiErrorKind,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function kindFromStatus(status: number): ApiErrorKind {
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 400) return "validation";
  if (status >= 500) return "server";

  return "unknown";
}

function defaultMessage(kind: ApiErrorKind, status: number): string {
  switch (kind) {
    case "network":
      return "Cannot reach the server";
    case "server":
      return "Something went wrong on the server";
    case "not_found":
      return "Not found";
    case "conflict":
      return "Conflict with the current state";
    case "validation":
      return "Invalid request";
    default:
      return `Request failed (${status})`;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new ApiError(0, "network", defaultMessage("network", 0));
  }

  if (res.ok) {
    if (res.status === 204) {
      return undefined as T;
    }

    try {
      return (await res.json()) as T;
    } catch {
      throw new ApiError(res.status, "unknown", "Invalid response from server");
    }
  }

  let serverMessage: string | undefined;

  try {
    const body = await res.json();

    serverMessage = Array.isArray(body?.message)
      ? body.message.join(", ")
      : body?.message;
  } catch {
    serverMessage = undefined;
  }

  const kind = kindFromStatus(res.status);

  throw new ApiError(
    res.status,
    kind,
    serverMessage ?? defaultMessage(kind, res.status),
  );
}

export const http = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),
};