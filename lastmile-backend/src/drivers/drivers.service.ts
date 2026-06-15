import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Not, Repository } from "typeorm";
import { Driver } from "./entities/driver.entity";
import { Package } from "../packages/entities/package.entity";
import { DriverStatusDto } from "./dto/driver-status.dto";
import { PaginatedResponseDto } from "../common/dto/paginated-response.dto";
import { paginate } from "../common/pagination.util";
import { PackageListItemDto } from "./dto/paginated-list-item.dto";

@Injectable()
export class DriversService {
    constructor(
        @InjectRepository(Driver)
        private readonly driversRepo: Repository<Driver>,
        @InjectRepository(Package)
        private readonly packagesRepo: Repository<Package>,
    ) {}

    async findAllWithStatus(): Promise<DriverStatusDto[]> {
        const drivers = await this.driversRepo.find({
        relations: { cluster: true },
        order: { id: "ASC" },
        });

        return Promise.all(
            drivers.map(async (driver) => {
                const packagesAssigned = await this.packagesRepo.count({
                where: { driver: { id: driver.id } },
                });

                const packagesScanned = await this.packagesRepo.count({
                where: { driver: { id: driver.id }, scannedAt: Not(IsNull()) },
                });

                return {
                id: driver.id,
                name: driver.name,
                cluster: driver.cluster?.name ?? null,
                postcodePrefix: driver.cluster?.postcodePrefix ?? null,
                packagesAssigned,
                packagesScanned,
                readyToDepart:
                    packagesAssigned > 0 && packagesScanned === packagesAssigned,
                } as DriverStatusDto;
            }),
        );
    }

    async findPackagesForDriver(
        driverId: number,
        page: number,
        limit: number,
    ): Promise<PaginatedResponseDto<PackageListItemDto>> {
        const driver = await this.driversRepo.findOne({ where: { id: driverId } });
        if (!driver) {
            throw new NotFoundException(`Driver with id ${driverId} not found`);
        }

        const [packages, total] = await this.packagesRepo.findAndCount({
            where: { driver: { id: driverId } },
            order: { createdAt: "ASC" },
            skip: (page - 1) * limit,
            take: limit,
        });

        const data: PackageListItemDto[] = packages.map((pkg) => ({
            voucherId: pkg.voucherId,
            postcode: pkg.postcode,
            isScanned: pkg.scannedAt !== null,
            scannedAt: pkg.scannedAt,
        }));

        return paginate(data, total, page, limit);
    }
}