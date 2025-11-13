import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('driver')
export class Driver {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'text' })
  names: string;

  @Column({ type: 'text' })
  lastnames: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  ci: string;

  @Column({ type: 'boolean', default: true })
  active: boolean;
}
