import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cluster } from '@/drivers/entities/cluster.entity';
import { Driver } from '@/drivers/entities/driver.entity';
import { SeederService } from './seeder.service';

@Module({
  imports: [TypeOrmModule.forFeature([Driver, Cluster])],
  providers: [SeederService],
  exports: [SeederService],
})
export class DatabaseModule {}
