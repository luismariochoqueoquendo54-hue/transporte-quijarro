import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from '@/entities/payment/payment.entity';
import { PaymentService } from '@/entities/payment/payment.service';
import { PaymentController } from './payment.controller';
import { AuthModule } from '@/modules/auth/auth.module';
import { Reservation } from '@/entities/reservation/reservation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Payment, Reservation]), AuthModule],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule {}
