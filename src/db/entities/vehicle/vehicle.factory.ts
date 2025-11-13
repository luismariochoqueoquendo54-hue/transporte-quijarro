import { Vehicle } from './vehicle.entity';

export const createVehicle = (
  type: Vehicle['type'],
  plate: string,
  capacity_total: number,
  seats: string,
  override?: Partial<Vehicle>,
): Omit<Vehicle, 'id'> => ({
  type,
  plate,
  capacity_total,
  seats,
  active: true,
  ...override,
});
