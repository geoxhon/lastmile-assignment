import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional } from "class-validator";

export type SortOrder = "ASC" | "DESC";

export class SortQueryDto {
  @ApiPropertyOptional({
    enum: ["ASC", "DESC"],
    default: "DESC",
    description: "Sort direction",
  })
  @IsOptional()
  @IsIn(["ASC", "DESC"])
  order: SortOrder = "DESC";
}