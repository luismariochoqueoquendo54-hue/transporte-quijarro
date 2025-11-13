import { IsNumber, IsOptional, IsString, IsEnum } from 'class-validator';

export class CreateReservationDto {
  @IsNumber()
  routeId: number;

  @IsNumber()
  userId: number;

  @IsNumber()
  @IsOptional()
  employeeId?: number;

  @IsString()
  seats: string; // JSON string

  @IsEnum(['pending', 'paid', 'cancelled'])
  @IsOptional()
  state?: 'pending' | 'paid' | 'cancelled';
}

export class UpdateReservationDto {
  @IsNumber()
  @IsOptional()
  routeId?: number;

  @IsNumber()
  @IsOptional()
  userId?: number;

  @IsNumber()
  @IsOptional()
  employeeId?: number;

  @IsString()
  @IsOptional()
  seats?: string;

  @IsEnum(['pending', 'paid', 'cancelled'])
  @IsOptional()
  state?: 'pending' | 'paid' | 'cancelled';
}
