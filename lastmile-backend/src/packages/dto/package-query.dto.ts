import { ApiPropertyOptional, IntersectionType } from "@nestjs/swagger";
import { IsIn, IsOptional } from "class-validator";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto";
import { SortQueryDto } from "../../common/dto/sort-query.dto";

export const PACKAGE_SORT_FIELDS = [
  "id",
  "voucherId",
  "driver",
  "scannedAt",
  "createdAt",
] as const;

export type PackageSortField = (typeof PACKAGE_SORT_FIELDS)[number];

export class PackageQueryDto extends IntersectionType(
  PaginationQueryDto,
  SortQueryDto,
) {
  @ApiPropertyOptional({
    enum: PACKAGE_SORT_FIELDS,
    default: "createdAt",
    description: "Field to sort by",
  })
  @IsOptional()
  @IsIn(PACKAGE_SORT_FIELDS)
  sortBy: PackageSortField = "createdAt";
}