import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {  Repository } from "typeorm";
import { PackageQueryDto } from "./dto/package-query.dto";
import { PackageRowDto } from "./dto/package-row.dto";
import { PaginatedResponseDto } from "../common/dto/paginated-response.dto";
import { paginate } from "../common/pagination.util";
import { CreatePackageDto } from "./dto/create-package.dto";
import { Package } from "./entities/package.entity";
import { Cluster } from "@/drivers/entities/cluster.entity";
import { Driver } from "@/drivers/entities/driver.entity";
import { NotificationsGateway } from "@/notifications/notifications.gateway";

// maps a sort field to the actual query-builder column path
const SORT_COLUMN_MAP: Record<string, string> = {
  id: "pkg.id",
  voucherId: "pkg.voucherId",
  driver: "driver.name",
  scannedAt: "pkg.scannedAt",
  createdAt: "pkg.createdAt",
};

@Injectable()
export class PackagesService {
  constructor(
    @InjectRepository(Package)
    private readonly packagesRepo: Repository<Package>,
    @InjectRepository(Cluster)
    private readonly clustersRepo: Repository<Cluster>,
    @InjectRepository(Driver)
    private readonly driversRepo: Repository<Driver>,
    private readonly gateway: NotificationsGateway,
  ) {}

  async findAll(
    query: PackageQueryDto,
  ): Promise<PaginatedResponseDto<PackageRowDto>> {
    const { page, limit, sortBy, order } = query;

    const qb = this.packagesRepo
      .createQueryBuilder("pkg")
      .leftJoinAndSelect("pkg.driver", "driver")
      .orderBy(SORT_COLUMN_MAP[sortBy], order)
      .skip((page - 1) * limit)
      .take(limit);

    const [packages, total] = await qb.getManyAndCount();

    const data: PackageRowDto[] = packages.map((pkg) => ({
      id: pkg.id,
      voucherId: pkg.voucherId,
      assignedDriver: pkg.driver?.name ?? null,
      scannedAt: pkg.scannedAt,
      createdAt: pkg.createdAt,
    }));

    return paginate(data, total, page, limit);
  }

  async scan(voucherId: string): Promise<PackageRowDto> {
    const pkg = await this.packagesRepo.findOne({
      where: { voucherId },
      relations: { driver: true },
    });

    if (!pkg) {
      throw new NotFoundException(`No package found with voucher ${voucherId}`);
    }
    if (pkg.scannedAt !== null) {
      throw new ConflictException(`Package ${voucherId} is already scanned`);
    }

    pkg.scannedAt = new Date();
    const saved = await this.packagesRepo.save(pkg);

    this.gateway.packageScanned(saved.voucherId, saved.driver?.id ?? null); 

    return {
      id: saved.id,
      voucherId: saved.voucherId,
      assignedDriver: saved.driver?.name ?? null,
      scannedAt: saved.scannedAt,
      createdAt: saved.createdAt,
    };
  }

  async create(dto: CreatePackageDto): Promise<PackageRowDto> {
    const existing = await this.packagesRepo.findOne({
      where: { voucherId: dto.voucherId },
    });
    if (existing) {
      throw new ConflictException(
        `A package with voucher ${dto.voucherId} already exists`,
      );
    }

    const prefix = dto.postcode.substring(0, 2);

    // find clusters for this prefix, with their driver and that driver's
    // current package count, so we can pick the least-loaded driver
    const clusters = await this.clustersRepo.find({
      where: { postcodePrefix: prefix },
      relations: { driver: true },
    });

    if (clusters.length === 0) {
      throw new NotFoundException(
        `No driver is assigned to postcode prefix ${prefix}`,
      );
    }

    // gather all candidate drivers across matching clusters
    const candidateDrivers = clusters
      .map((c) => c.driver)
      .filter((d): d is Driver => d != null);

    if (candidateDrivers.length === 0) {
      throw new NotFoundException(
        `No driver is assigned to postcode prefix ${prefix}`,
      );
    }

    // pick the driver with the fewest assigned packages
    const counts = await Promise.all(
      candidateDrivers.map(async (driver) => ({
        driver,
        count: await this.packagesRepo.count({
          where: { driver: { id: driver.id } },
        }),
      })),
    );

    counts.sort((a, b) => a.count - b.count);
    const chosen = counts[0].driver;
    const chosenCluster = clusters.find(
      (c) => c.driver?.id === chosen.id,
    )!;

    const pkg = this.packagesRepo.create({
      voucherId: dto.voucherId,
      postcode: dto.postcode,
      driver: chosen,
      cluster: chosenCluster,
      scannedAt: null,
    });

    const saved = await this.packagesRepo.save(pkg);

    this.gateway.packageCreated(saved.voucherId, chosen.id);

    return {
      id: saved.id,
      voucherId: saved.voucherId,
      assignedDriver: chosen.name,
      scannedAt: saved.scannedAt,
      createdAt: saved.createdAt,
    };
  }
}