import { RouteTemplate } from './route_template.entity';
import { Location } from '@/entities/location/location.entity';

export const createRouteTemplate = (
  origin: Location,
  destination: Location,
  override?: Partial<RouteTemplate>,
): Omit<RouteTemplate, 'id'> => ({
  origin,
  destination,
  hrs: 60,
  distance: 0,
  ...override,
});
