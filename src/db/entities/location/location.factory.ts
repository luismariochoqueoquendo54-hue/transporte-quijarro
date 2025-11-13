import { Location } from './location.entity';

export const createLocation = (
  override?: Partial<Location>,
): Omit<Location, 'id'> => {
  return {
    name: 'Cochabamba Terminal',
    address: 'Av. República, Cochabamba',
    description: 'Terminal principal',
    ...override,
  };
};
