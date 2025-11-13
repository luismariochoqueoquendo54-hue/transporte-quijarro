import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Route } from '@/entities/route/route.entity';
import { TemplateSeats } from './seats.dto';

export type VehicleType = 'bus';

@Entity('vehicle')
export class Vehicle {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'text' })
  type: VehicleType;

  @Column({ type: 'varchar', length: 10, unique: true })
  plate: string;

  @Column({ type: 'text', nullable: true })
  image?: string;

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @Column({ type: 'int' })
  capacity_total: number;

  @Column({ type: 'text' })
  seats: string | TemplateSeats; // JSON representando distribución de asientos

  @OneToMany(() => Route, (route) => route.vehicle)
  routes?: Route[];
}
