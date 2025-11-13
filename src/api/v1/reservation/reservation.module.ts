import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from '@/entities/reservation/reservation.entity';
import { ReservationService } from '@/entities/reservation/reservation.service';
import { ReservationController } from './reservation.controller';
import { AuthModule } from '@/modules/auth/auth.module';
import { Route } from '@/entities/route/route.entity';
import { UserInfo } from '@/entities/user_info/user_info.entity';
import { Payment } from '@/entities/payment/payment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, Reservation, Route, UserInfo]),
    AuthModule,
  ],
  controllers: [ReservationController],
  providers: [ReservationService],
})
export class ReservationModule {}
