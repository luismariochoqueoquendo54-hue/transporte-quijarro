import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { UserInfo } from '@/entities/user_info/user_info.entity';

export type UserRole = 'client' | 'admin' | 'operator' | 'route_admin';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'text', unique: true })
  email: string;

  @Column({ type: 'text' })
  password: string; // bcrypt hashed

  @Column({ type: 'text' })
  role: UserRole;

  @OneToOne(() => UserInfo, { nullable: false })
  @JoinColumn({ name: 'info_id' })
  info: UserInfo;
}
