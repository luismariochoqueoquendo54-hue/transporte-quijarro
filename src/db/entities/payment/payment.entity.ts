import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Reservation } from '@/entities/reservation/reservation.entity';

@Entity('payment')
export class Payment {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ManyToOne(() => Reservation, { nullable: false })
  @JoinColumn({ name: 'reservation_id' })
  reservation: Reservation;

  @Column({ type: 'uuid', nullable: true })
  qr?: string;

  @CreateDateColumn({ name: 'date_payment', nullable: true })
  datePayment?: Date;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  amount: number;
}
