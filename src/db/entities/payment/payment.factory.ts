import { Payment } from './payment.entity';
import { Reservation } from '@/entities/reservation/reservation.entity';

export const createPayment = (
  reservation: Reservation,
  override?: Partial<Payment>,
): Omit<Payment, 'id'> => {
  return {
    reservation,
    qr: undefined,
    amount: 100.0,
    ...override,
  };
};
