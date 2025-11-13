import { AppDataSource } from '@/src/config/data-source';
import UserSeed from './user.seed';
import DriverSeed from './driver.seed';
import { User } from '@/entities/user/user.entity';
export interface BaseSeed {
  run(): Promise<void>;
}
async function runSeeds() {
  await AppDataSource.initialize();
  console.log('Data Source initialized');
  const users = await AppDataSource.getRepository(User).find();
  if (users.length > 0) {
    console.log('Datos existentes');
    return;
  }
  const seeds: BaseSeed[] = [new UserSeed(), new DriverSeed()];

  for (const seedInstance of seeds) {
    console.log(`Running seed: ${typeof seedInstance}`);
    await seedInstance.run();
  }

  await AppDataSource.destroy();
  console.log('All seeds executed successfully');
}

runSeeds().catch((err) => {
  console.error('Seeding failed', err);
  process.exit(1);
});
