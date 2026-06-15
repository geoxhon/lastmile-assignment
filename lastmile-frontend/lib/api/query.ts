import { PackageListParams } from "./types";

export function buildQuery(params?: PackageListParams): string {
  if (!params) return "";

  const q = new URLSearchParams();

  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  if (params.sortBy) q.set("sortBy", params.sortBy);
  if (params.order) q.set("order", params.order);

  const s = q.toString();

  return s ? `?${s}` : "";
}