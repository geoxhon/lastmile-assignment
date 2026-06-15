import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SEED_DATA } from "./seed-data";
import { Cluster } from "@/drivers/entities/cluster.entity";
import { Driver } from "@/drivers/entities/driver.entity";

@Injectable()
export class SeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    @InjectRepository(Driver)
    private readonly driversRepo: Repository<Driver>,
    @InjectRepository(Cluster)
    private readonly clustersRepo: Repository<Cluster>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seed();
  }

  async seed(): Promise<void> {
    const existing = await this.driversRepo.count();
    if (existing > 0) {
      this.logger.log("Drivers already present, skipping seed");
      return;
    }

    this.logger.log("Seeding drivers and clusters...");

    for (const entry of SEED_DATA) {
      const driver = this.driversRepo.create({ name: entry.driver });
      await this.driversRepo.save(driver);

      const cluster = this.clustersRepo.create({
        name: entry.cluster,
        postcodePrefix: entry.postcodePrefix,
        driver,
      });
      await this.clustersRepo.save(cluster);
    }

    this.logger.log(`Seeded ${SEED_DATA.length} drivers and clusters`);
  }
}