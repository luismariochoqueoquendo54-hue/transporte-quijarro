import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Location } from '@/entities/location/location.entity';
import { LocationService } from '@/entities/location/location.service';
import { LocationController } from './location.controller';
import { AuthModule } from '@/modules/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Location]), AuthModule],
  controllers: [LocationController],
  providers: [LocationService],
})
export class LocationModule {}
