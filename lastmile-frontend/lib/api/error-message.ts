import { ApiError } from "./client";

export function messageFor(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  return "Unexpected error";
}