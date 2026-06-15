import { Controller, Get, Param, ParseIntPipe, Query } from "@nestjs/common";
import { ApiExtraModels, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiResponse, ApiTags, getSchemaPath } from "@nestjs/swagger";
import { DriversService } from "./drivers.service";
import { DriverStatusDto } from "./dto/driver-status.dto";
import { PaginatedResponseDto, PaginationMetaDto } from "@/common/dto/paginated-response.dto";
import { PackageListItemDto } from "./dto/paginated-list-item.dto";
import { PaginationQueryDto } from "@/common/dto/pagination-query.dto";
import { ErrorResponseDto } from "@/common/dto/error-response.dto";

@ApiTags("drivers")
@ApiExtraModels(PaginatedResponseDto, PaginationMetaDto, PackageListItemDto)
@Controller("drivers")
export class DriversController {
    constructor(private readonly driversService: DriversService) {}

    @Get()
    @ApiOperation({
        summary: "List drivers with live dispatch status",
        description:
            "Returns every driver with their cluster, postcode prefix, and live counts of assigned vs. scanned packages, plus a ready-to-depart flag.",
    })
    @ApiResponse({
        status: 200,
        description: "List of drivers with their current dispatch status.",
        type: [DriverStatusDto],
    })
    findAll(): Promise<DriverStatusDto[]> {
        return this.driversService.findAllWithStatus();
    }

    @Get(":id/packages")
    @ApiOperation({
        summary: "List packages assigned to a driver",
        description:
            "Returns a paginated list of packages assigned to the given driver, ordered by creation time.",
    })
    @ApiOkResponse({
        description: "Paginated list of the driver's packages.",
        schema: {
            allOf: [
            { $ref: getSchemaPath(PaginatedResponseDto) },
            {
                properties: {
                data: {
                    type: "array",
                    items: { $ref: getSchemaPath(PackageListItemDto) },
                },
                },
            },
            ],
        },
    })
    @ApiNotFoundResponse({
        description: "No driver exists with the given ID.",
        type: ErrorResponseDto,
    })
    findPackages(
        @Param("id", ParseIntPipe) id: number,
        @Query() query: PaginationQueryDto,
    ): Promise<PaginatedResponseDto<PackageListItemDto>> {
        return this.driversService.findPackagesForDriver(
            id,
            query.page,
            query.limit,
        );
    }
}