import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PackagesController } from "./packages.controller";
import { PackagesService } from "./packages.service";
import { Cluster } from "@/drivers/entities/cluster.entity";
import { Driver } from "@/drivers/entities/driver.entity";
import { Package } from "./entities/package.entity";
import { NotificationsModule } from "@/notifications/notifications.module";

@Module({
  imports: [NotificationsModule, TypeOrmModule.forFeature([Package, Cluster, Driver])],
  controllers: [PackagesController],
  providers: [PackagesService],
})
export class PackagesModule {}