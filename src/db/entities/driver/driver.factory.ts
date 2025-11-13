import { Driver } from './driver.entity';

export const createDriver = (
  override?: Partial<Driver>,
): Omit<Driver, 'id'> => {
  return {
    id: undefined,
    names: 'Juan',
    lastnames: 'Perez',
    ci: '12345678',
    active: true,
    ...override,
  };
};
