import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Driver } from '@/entities/driver/driver.entity';
import { Vehicle } from '@/entities/vehicle/vehicle.entity';
import { Location } from '@/entities/location/location.entity';
import { Reservation } from '../reservation/reservation.entity';
import { RouteSeats } from './seats.dto';

export type RouteState = 'pending' | 'cancelled' | 'on_trip' | 'finished';

@Entity('route')
export class Route {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ManyToOne(() => Driver, { nullable: false })
  @JoinColumn({ name: 'driver_id' })
  driver: Driver;

  @ManyToOne(() => Vehicle, { nullable: false })
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @ManyToOne(() => Location, { nullable: false })
  @JoinColumn({ name: 'origin_id' })
  origin: Location;

  @ManyToOne(() => Location, { nullable: false })
  @JoinColumn({ name: 'destination_id' })
  destination: Location;

  @Column({ type: 'text', default: 'pending' })
  state: RouteState;

  @Column({ name: 'departure_date', type: 'timestamp' })
  departureDate: Date;

  @Column({ name: 'n_seats', type: 'int' })
  nSeats: number;

  @Column({ type: 'text' })
  seats: string | RouteSeats; // JSON string con estado actual de los asientos

  /** Duración estimada en minutos */
  @Column({ type: 'int' })
  hrs: number;

  /** Distancia en kilómetros */
  @Column({ type: 'numeric', precision: 8, scale: 2, nullable: true })
  distance?: number;

  @OneToMany(() => Reservation, (reservation) => reservation.route)
  reservations: Reservation[];
}
