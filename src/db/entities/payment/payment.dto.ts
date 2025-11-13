import { IsNumber, IsOptional, IsPositive, IsUUID } from 'class-validator';

export class CreatePaymentDto {
  @IsNumber()
  reservationId: number;

  @IsUUID()
  @IsOptional()
  qr?: string;

  @IsNumber()
  @IsPositive()
  amount: number;
}

export class UpdatePaymentDto {
  @IsNumber()
  @IsOptional()
  reservationId?: number;

  @IsUUID()
  @IsOptional()
  qr?: string;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  amount?: number;
}
