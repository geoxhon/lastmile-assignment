export interface DriverStatus {
  id: number;
  name: string;
  cluster: string;
  postcodePrefix: string;
  packagesAssigned: number;
  packagesScanned: number;
  readyToDepart: boolean;
}

export interface PackageRow {
  id: number;
  voucherId: string;
  assignedDriver: string | null;
  scannedAt: string | null;
  createdAt: string;
}

export interface PackageListItem {
  voucherId: string;
  postcode: string;
  isScanned: boolean;
  scannedAt: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface CreatePackagePayload {
  voucherId: string;
  postcode: string;
}

export type PackageSortField =
  | "id"
  | "voucherId"
  | "driver"
  | "scannedAt"
  | "createdAt";

export interface PackageListParams {
  page?: number;
  limit?: number;
  sortBy?: PackageSortField;
  order?: "ASC" | "DESC";
}