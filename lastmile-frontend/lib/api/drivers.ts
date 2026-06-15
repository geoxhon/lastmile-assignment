import { http } from "./client";
import { buildQuery } from "./query";
import {
  DriverStatus,
  Paginated,
  PackageListItem,
  PackageListParams,
} from "./types";

export const driversApi = {
  list: () => http.get<DriverStatus[]>("/drivers"),

  listPackages: (driverId: number, params?: PackageListParams) =>
    http.get<Paginated<PackageListItem>>(
      `/drivers/${driverId}/packages${buildQuery(params)}`,
    ),
};