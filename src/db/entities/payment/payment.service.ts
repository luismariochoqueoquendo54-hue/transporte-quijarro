import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from './payment.entity';
import { Reservation } from '../reservation/reservation.entity';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,
  ) {}

  findAll() {
    return this.paymentRepository.find({ relations: ['reservation'] });
  }

  findOne(id: number) {
    return this.paymentRepository.findOne({
      where: { id },
      relations: ['reservation'],
    });
  }
  async verifyQR(id: number, uuid: string) {
    const payment = await this.paymentRepository.findOne({
      where: { id, qr: uuid },
      relations: ['reservation'],
    });
    if (!payment) throw new NotFoundException('No se encontro el pago');
    payment.reservation.state = 'paid';
    return this.paymentRepository.save(payment);
  }

  async create(paymentData: Partial<Payment>) {
    const reservation = await this.reservationRepository.findOneBy({
      id: paymentData.reservation?.id,
    });
    if (!reservation)
      throw new NotFoundException(
        `Reservation with id ${paymentData.reservation?.id} not found`,
      );
    const entity = this.paymentRepository.create({
      ...paymentData,
      reservation,
    });
    return this.paymentRepository.save(entity);
  }

  update(id: number, paymentData: Partial<Payment>) {
    return this.paymentRepository.update(id, paymentData);
  }

  remove(id: number) {
    return this.paymentRepository.delete(id);
  }
}
