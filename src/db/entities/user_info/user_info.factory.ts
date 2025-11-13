import { UserInfo } from './user_info.entity';
import { User } from '@/entities/user/user.entity';

export const createUserInfo = (
  ci: string,
  names: string,
  lastnames: string,
  phone: string,
  email?: string,
  operator?: User,
  override?: Partial<UserInfo>,
): Omit<UserInfo, 'id'> => ({
  ci,
  names,
  lastnames,
  phone,
  email,
  operator,
  ...override,
});
