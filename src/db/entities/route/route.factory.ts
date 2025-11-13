import { Route } from './route.entity';
import { Driver } from '@/entities/driver/driver.entity';
import { Vehicle } from '@/entities/vehicle/vehicle.entity';
import { Location } from '@/entities/location/location.entity';

export const createRoute = (
  driver: Driver,
  vehicle: Vehicle,
  origin: Location,
  destination: Location,
  override?: Partial<Route>,
): Omit<Route, 'id'> => {
  return {
    driver,
    vehicle,
    origin,
    destination,
    departureDate: new Date(),
    nSeats: 40,
    seats: JSON.stringify({}), // inicial vacío, backend llenará según vehicle
    state: 'pending',
    hrs: 1,
    distance: undefined,
    reservations: [],
    ...override,
  };
};
