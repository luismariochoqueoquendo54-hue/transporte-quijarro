import {
  IsNumber,
  IsOptional,
  IsInt,
  Min,
  IsEnum,
  IsISO8601,
} from 'class-validator';

export type RouteState = 'pending' | 'cancelled' | 'on_trip' | 'finished';

export class CreateRouteDto {
  @IsNumber()
  driverId: number;

  @IsNumber()
  vehicleId: number;

  @IsNumber()
  originId: number;

  @IsNumber()
  destinationId: number;

  @IsISO8601()
  departureDate: string; // ISO string

  @IsInt()
  @Min(1)
  hrs: number; // duración estimada en minutos

  @IsNumber()
  @IsOptional()
  distance?: number; // distancia en kilómetros

  @IsEnum(['pending', 'cancelled', 'on_trip', 'finished'])
  @IsOptional()
  state?: RouteState;
}

export class UpdateRouteDto {
  @IsNumber()
  @IsOptional()
  driverId?: number;

  @IsNumber()
  @IsOptional()
  vehicleId?: number;

  @IsNumber()
  @IsOptional()
  originId?: number;

  @IsNumber()
  @IsOptional()
  destinationId?: number;

  @IsISO8601()
  @IsOptional()
  departureDate?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  hrs?: number; // duración estimada en minutos

  @IsNumber()
  @IsOptional()
  distance?: number; // distancia en kilómetros

  @IsEnum(['pending', 'cancelled', 'on_trip', 'finished'])
  @IsOptional()
  state?: RouteState;
}
