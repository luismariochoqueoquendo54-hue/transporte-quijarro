import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Route } from '@/entities/route/route.entity';
import { UserInfo } from '@/entities/user_info/user_info.entity';

@Entity('reservation')
export class Reservation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ManyToOne(() => Route, { nullable: false })
  @JoinColumn({ name: 'route_id' })
  route: Route;

  @ManyToOne(() => UserInfo, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: UserInfo;

  @ManyToOne(() => UserInfo, { nullable: true })
  @JoinColumn({ name: 'employee_id' })
  employee?: UserInfo;

  @Column({ type: 'text' })
  seats: string; // JSON string

  @Column({ type: 'text', default: 'pending' })
  state: 'pending' | 'paid' | 'cancelled';
}
