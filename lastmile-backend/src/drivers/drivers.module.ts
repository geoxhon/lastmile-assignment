import { Module } from '@nestjs/common';
import { DriversService } from './drivers.service';
import { DriversController } from './drivers.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Package } from '@/packages/entities/package.entity';
import { Cluster } from './entities/cluster.entity';
import { Driver } from './entities/driver.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Package, Cluster, Driver])],
  providers: [DriversService],
  controllers: [DriversController]
})
export class DriversModule {}
