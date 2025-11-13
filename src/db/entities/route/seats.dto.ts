import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum RouteSeatType {
  SEAT = 'seat',
  VOID = 'void',
}

export enum RouteSeatStatus {
  FREE = 'free',
  OCCUPIED = 'occupied',
  RESERVING = 'reserving',
}

export class RouteSeat {
  @IsInt()
  x: number;

  @IsInt()
  y: number;

  @IsOptional()
  @IsInt()
  n: number | null;

  @IsEnum(RouteSeatType)
  type: RouteSeatType;

  @IsEnum(RouteSeatStatus)
  status: RouteSeatStatus; // nuevo campo
}

export class RouteFloor {
  @IsInt()
  level: number;

  @IsInt()
  price: number;

  @IsInt()
  @Min(1)
  rows: number;

  @IsInt()
  @Min(1)
  cols: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RouteSeat)
  seats: RouteSeat[];
}

export class RouteSeats {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RouteFloor)
  floors: RouteFloor[];
}
