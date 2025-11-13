// src/seeds/seed-users.ts
import { Driver } from '@/entities/driver/driver.entity';
import { AppDataSource } from '../../config/data-source';
import { BaseSeed } from './run';

export default class DriverSeed implements BaseSeed {
  async run(): Promise<void> {
    const driverRepo = AppDataSource.getRepository(Driver);
    const data: Driver[] = [
      {
        id: 0,
        names: 'Mario',
        lastnames: 'Gonzales',
        active: true,
        ci: '123456',
      },
    ];
    for (const driverDto of data) {
      await driverRepo.save(driverDto);
      console.log(driverDto.names + ' user seeded successfully');
    }
  }
}
