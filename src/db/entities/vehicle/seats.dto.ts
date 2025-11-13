import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum VehicleTypeEnum {
  BUS = 'bus',
}

export enum FloorSpecialSeatType {
  SEAT = 'seat',
  VOID = 'void',
}

export class FloorSpecialSeat {
  @IsInt()
  x: number;

  @IsInt()
  y: number;

  @IsEnum(FloorSpecialSeatType)
  type: FloorSpecialSeatType;
}

export class FloorFormat {
  @IsInt()
  @Min(1)
  rows: number;

  @IsInt()
  @Min(1)
  cols: number;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  voidx?: number[];

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  voidy?: number[];
}

export class Floor {
  @IsInt()
  level: number;

  @IsInt()
  price: number;

  @ValidateNested()
  @Type(() => FloorFormat)
  format: FloorFormat;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FloorSpecialSeat)
  special?: FloorSpecialSeat[];
}

export class TemplateSeats {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Floor)
  floors: Floor[];
}
