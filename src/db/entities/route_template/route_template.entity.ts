import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Location } from '@/entities/location/location.entity';

@Entity('route_template')
export class RouteTemplate {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ManyToOne(() => Location, { nullable: false })
  @JoinColumn({ name: 'origin_id' })
  origin: Location;

  @ManyToOne(() => Location, { nullable: false })
  @JoinColumn({ name: 'destination_id' })
  destination: Location;

  /**
   * Tiempo estimado en minutos
   */
  @Column({ type: 'int' })
  hrs: number;
  /**
   * distancia en kilometros
   */
  @Column({ type: 'numeric', precision: 8, scale: 2, nullable: true })
  distance?: number;
}
