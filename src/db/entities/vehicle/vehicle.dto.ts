import {
  IsString,
  IsOptional,
  MaxLength,
  IsBoolean,
  IsInt,
  Min,
  IsEnum,
  IsUrl,
  ValidateNested,
} from 'class-validator';
import { TemplateSeats } from './seats.dto';
import { Type } from 'class-transformer';

export type VehicleType = 'bus';

export class CreateVehicleDto {
  @IsEnum(['bus'])
  type: VehicleType;

  @IsString()
  @MaxLength(10)
  plate: string;

  @IsUrl()
  @IsOptional()
  image?: string;

  @IsBoolean()
  @IsOptional()
  active?: boolean;

  @ValidateNested()
  @Type(() => TemplateSeats)
  seats: TemplateSeats;
}

export class UpdateVehicleDto {
  @IsEnum(['bus'])
  @IsOptional()
  type?: VehicleType;

  @IsString()
  @MaxLength(10)
  @IsOptional()
  plate?: string;

  @IsUrl()
  @IsOptional()
  image?: string;

  @IsBoolean()
  @IsOptional()
  active?: boolean;

  @IsInt()
  @Min(1)
  @IsOptional()
  capacity_total?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => TemplateSeats)
  seats?: TemplateSeats;
}
