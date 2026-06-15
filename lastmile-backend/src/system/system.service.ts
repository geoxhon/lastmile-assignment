import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { NotificationsGateway } from "../notifications/notifications.gateway";
import { Package } from "@/packages/entities/package.entity";

@Injectable()
export class SystemService {
  constructor(
    @InjectRepository(Package)
    private readonly packagesRepo: Repository<Package>,
    private readonly gateway: NotificationsGateway,
  ) {}

  async reset(): Promise<{ deleted: number }> {
    const { affected } = await this.packagesRepo
      .createQueryBuilder()
      .delete()
      .execute();

    this.gateway.systemReset();

    return { deleted: affected ?? 0 };
  }
}