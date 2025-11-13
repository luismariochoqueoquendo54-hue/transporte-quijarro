import { Module } from '@nestjs/common';
// import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import envConfig from './config/env.config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { DriverModule } from './api/v1/driver/driver.module';
import { AuthModule } from '@/modules/auth/auth.module';
import { AuthApiModule } from './api/v1/auth/auth.module';
import { LocationModule } from './api/v1/location/location.module';
import { PaymentModule } from './api/v1/payment/payment.module';
import { ReservationModule } from './api/v1/reservation/reservation.module';
import { RouteModule } from './api/v1/route/route.module';
import { RouteTemplateModule } from './api/v1/route_template/route_template.module';
import { UserModule } from './api/v1/user/user.module';
import { UserInfoModule } from './api/v1/user_info/user_info.module';
import { VehicleModule } from './api/v1/vehicle/vehicle.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [envConfig],
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: typeOrmConfig,
    }),
    AuthModule,
    AuthApiModule,
    DriverModule,
    LocationModule,
    PaymentModule,
    ReservationModule,
    RouteModule,
    RouteTemplateModule,
    UserModule,
    UserInfoModule,
    VehicleModule,
  ],
  controllers: [],
  providers: [AppService],
})
export class AppModule {}
