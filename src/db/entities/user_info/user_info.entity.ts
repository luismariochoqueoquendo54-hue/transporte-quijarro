import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '@/entities/user/user.entity';
import { Reservation } from '@/entities/reservation/reservation.entity';

@Entity('user_info')
export class UserInfo {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 20 })
  ci: string;

  @Column({ type: 'text' })
  names: string;

  @Column({ type: 'text' })
  lastnames: string;

  @Column({ type: 'varchar', length: 50 })
  phone: string;

  @Column({ type: 'text', nullable: true })
  email?: string;

  @OneToOne(() => User, (user) => user.info)
  user?: User;

  /**
   * Operador que creo un cliente
   */
  @OneToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'operator_id' })
  operator?: User;

  // Reservas realizadas por este usuario
  @OneToMany(() => Reservation, (reservation) => reservation.user)
  reservations?: Reservation[];

  // Reservas registradas por este empleado (offline)
  @OneToMany(() => Reservation, (reservation) => reservation.employee)
  handledReservations?: Reservation[];
}
