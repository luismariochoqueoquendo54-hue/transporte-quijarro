import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';

export const typeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  ssl: configService.get<string>('NODE_ENV') == 'prod',
  host: configService.get<string>('DB_HOST'),
  port: configService.get<number>('DB_PORT'),
  username: configService.get<string>('DB_USER'),
  password: configService.get<string>('DB_PASS'),
  database: configService.get<string>('DB_NAME'),
  entities: [join(__dirname, '..', 'db', 'entities', '**', '*.entity.{ts,js}')],
  migrations: [join(__dirname, '..', 'db', 'migration', '*.{ts,js}')],
  synchronize: false,
  migrationsRun: false,
  logging: configService.get<boolean>('DB_LOGGING'),
  schema: 'public',
});
