import { User } from './user.entity';
import { UserInfo } from '@/entities/user_info/user_info.entity';
import * as bcrypt from 'bcrypt';

export const createUser = async (
  info: UserInfo,
  email: string,
  password: string,
  role: User['role'] = 'client',
  override?: Partial<User>,
): Promise<Omit<User, 'id'>> => {
  const hashedPassword = await bcrypt.hash(password, 10);

  return {
    info,
    email,
    password: hashedPassword,
    role,
    ...override,
  };
};
