import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Route } from '@/entities/route/route.entity';
import { RouteService } from '@/entities/route/route.service';
import { RouteController } from './route.controller';
import { AuthModule } from '@/modules/auth/auth.module';
import { Driver } from '@/entities/driver/driver.entity';
import { Vehicle } from '@/entities/vehicle/vehicle.entity';
import { Location } from '@/entities/location/location.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Route, Driver, Vehicle, Location]),
    AuthModule,
  ],
  controllers: [RouteController],
  providers: [RouteService],
})
export class RouteModule {}
