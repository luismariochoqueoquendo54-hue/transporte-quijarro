// src/seeds/seed-users.ts
import { AppDataSource } from '../../config/data-source';
import { User } from '../entities/user/user.entity';
import { UserInfo } from '../entities/user_info/user_info.entity';
import { createUser } from '../entities/user/user.factory';
import { createUserInfo } from '../entities/user_info/user_info.factory';
import { BaseSeed } from './run';

export default class UserSeed implements BaseSeed {
  async run(): Promise<void> {
    const userRepo = AppDataSource.getRepository(User);
    const userInfoRepo = AppDataSource.getRepository(UserInfo);
    const data: User[] = [
      {
        id: 0,
        email: 'admin@email.com',
        password: 'admin',
        role: 'admin',
        info: {
          id: 0,
          ci: '123456',
          names: 'Administrador',
          lastnames: 'Administrador',
          phone: '12345678',
        },
      },
      {
        id: 0,
        email: 'routeadmin@email.com',
        password: 'admin',
        role: 'route_admin',
        info: {
          id: 0,
          ci: '123456',
          names: 'Administrador',
          lastnames: 'Administrador',
          phone: '12345678',
        },
      },
      {
        id: 0,
        email: 'operator@email.com',
        password: 'operator',
        role: 'operator',
        info: {
          id: 0,
          ci: '123456',
          names: 'Administrador',
          lastnames: 'Administrador',
          phone: '12345678',
        },
      },
      {
        id: 0,
        email: 'client@email.com',
        password: 'client',
        role: 'client',
        info: {
          id: 0,
          ci: '123456',
          names: 'Administrador',
          lastnames: 'Administrador',
          phone: '12345678',
        },
      },
    ];
    for (const user of data) {
      const infoDto = createUserInfo(
        user.info.ci,
        user.info.names,
        user.info.lastnames,
        user.info.phone,
      );
      const userInfo = await userInfoRepo.save(infoDto);

      const userDto = await createUser(
        userInfo,
        user.email,
        user.password,
        user.role,
      );
      await userRepo.save(userDto);
      console.log(user.email + ' user seeded successfully');
    }
  }
}
