import { Module } from '@nestjs/common';
import { SystemService } from './system.service';
import { SystemController } from './system.controller';
import { NotificationsModule } from '@/notifications/notifications.module';
import { Package } from '@/packages/entities/package.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Package]), NotificationsModule],
  providers: [SystemService],
  controllers: [SystemController]
})
export class SystemModule {}
