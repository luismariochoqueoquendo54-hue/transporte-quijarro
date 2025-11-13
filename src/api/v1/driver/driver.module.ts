import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Driver } from '@/entities/driver/driver.entity';
import { DriverService } from '@/entities/driver/driver.service';
import { DriverController } from './driver.controller';
import { AuthModule } from '@/modules/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Driver]), AuthModule],
  controllers: [DriverController],
  providers: [DriverService],
})
export class DriverModule {}
