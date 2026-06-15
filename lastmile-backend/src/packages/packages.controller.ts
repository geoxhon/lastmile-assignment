import { Body, Controller, Get, HttpCode, Post, Query } from "@nestjs/common";
import {
  ApiConflictResponse,
  ApiExtraModels,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  getSchemaPath,
} from "@nestjs/swagger";
import { PackagesService } from "./packages.service";
import { CreatePackageDto } from "./dto/create-package.dto";
import { ScanPackageDto } from "./dto/scan-package.dto";
import { PackageQueryDto } from "./dto/package-query.dto";
import { PackageRowDto } from "./dto/package-row.dto";
import {
  PaginatedResponseDto,
  PaginationMetaDto,
} from "../common/dto/paginated-response.dto";
import { ErrorResponseDto } from "../common/dto/error-response.dto";

@ApiTags("packages")
@ApiExtraModels(PaginatedResponseDto, PaginationMetaDto, PackageRowDto)
@Controller("packages")
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) {}

  @Get()
  @ApiOperation({
    summary: "List packages",
    description:
      "Paginated, sortable list of all packages with their assigned driver and scan status.",
  })
  @ApiOkResponse({
    description: "Paginated list of packages.",
    schema: {
      allOf: [
        { $ref: getSchemaPath(PaginatedResponseDto) },
        {
          properties: {
            data: {
              type: "array",
              items: { $ref: getSchemaPath(PackageRowDto) },
            },
          },
        },
      ],
    },
  })
  findAll(
    @Query() query: PackageQueryDto,
  ): Promise<PaginatedResponseDto<PackageRowDto>> {
    return this.packagesService.findAll(query);
  }

  @Post("scan")
  @HttpCode(200)
  @ApiOperation({
    summary: "Scan a package",
    description: "Marks the package with the given voucher ID as scanned.",
  })
  @ApiOkResponse({
    description: "Package successfully scanned.",
    type: PackageRowDto,
  })
  @ApiNotFoundResponse({
    description: "No package exists with the given voucher ID.",
    type: ErrorResponseDto,
  })
  @ApiConflictResponse({
    description: "The package has already been scanned.",
    type: ErrorResponseDto,
  })
  scan(@Body() dto: ScanPackageDto): Promise<PackageRowDto> {
    return this.packagesService.scan(dto.voucherId);
  }

  @Post()
  @HttpCode(200)
  @ApiOperation({
    summary: "Create a package",
    description:
      "Creates a package and assigns it to the least-loaded driver serving the postcode prefix.",
  })
  @ApiOkResponse({
    description: "Package successfully created and assigned.",
    type: PackageRowDto,
  })
  @ApiNotFoundResponse({
    description: "No driver serves the package's postcode prefix.",
    type: ErrorResponseDto,
  })
  @ApiConflictResponse({
    description: "A package with this voucher ID already exists.",
    type: ErrorResponseDto,
  })
  create(@Body() dto: CreatePackageDto): Promise<PackageRowDto> {
    return this.packagesService.create(dto);
  }
}