import { http } from "./client";
import { buildQuery } from "./query";
import {
  CreatePackagePayload,
  Paginated,
  PackageListParams,
  PackageRow,
} from "./types";

export const packagesApi = {
  list: (params?: PackageListParams) =>
    http.get<Paginated<PackageRow>>(`/packages${buildQuery(params)}`),

  create: (payload: CreatePackagePayload) =>
    http.post<PackageRow>("/packages", payload),

  scan: (voucherId: string) =>
    http.post<PackageRow>("/packages/scan", { voucherId }),
};