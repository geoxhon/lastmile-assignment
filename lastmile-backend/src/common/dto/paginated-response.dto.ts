import { ApiProperty } from "@nestjs/swagger";

export class PaginationMetaDto {
    @ApiProperty({ example: 1, description: "Current page" })
    page: number;

    @ApiProperty({ example: 20, description: "Items per page" })
    limit: number;

    @ApiProperty({ example: 137, description: "Total items across all pages" })
    total: number;

    @ApiProperty({ example: 7, description: "Total number of pages" })
    totalPages: number;
}

export class PaginatedResponseDto<T> {
    data: T[];

    @ApiProperty({ type: PaginationMetaDto })
    meta: PaginationMetaDto;
}