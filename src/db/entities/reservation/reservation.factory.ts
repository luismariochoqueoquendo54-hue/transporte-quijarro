import { Reservation } from './reservation.entity';
import { Route } from '@/entities/route/route.entity';
import { UserInfo } from '@/entities/user_info/user_info.entity';

export const createReservation = (
  route: Route,
  user: UserInfo,
  employee?: UserInfo,
  override?: Partial<Reservation>,
): Omit<Reservation, 'id'> => {
  return {
    route,
    user,
    employee,
    seats: JSON.stringify([{ x: 0, y: 0 }]),
    state: 'pending',
    ...override,
  };
};
