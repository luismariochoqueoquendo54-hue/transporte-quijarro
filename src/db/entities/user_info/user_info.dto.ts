import {
  IsString,
  IsOptional,
  MaxLength,
  MinLength,
  IsEmail,
  IsNumber,
} from 'class-validator';

export class CreateUserInfoDto {
  @IsString()
  @MaxLength(20)
  ci: string;

  @IsString()
  @MinLength(1)
  names: string;

  @IsString()
  @MinLength(1)
  lastnames: string;

  @IsString()
  @MaxLength(50)
  phone: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsNumber()
  @IsOptional()
  operatorId?: number; // Id del operador que creó el cliente
}

export class UpdateUserInfoDto {
  @IsString()
  @MaxLength(20)
  @IsOptional()
  ci?: string;

  @IsString()
  @MinLength(1)
  @IsOptional()
  names?: string;

  @IsString()
  @MinLength(1)
  @IsOptional()
  lastnames?: string;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  phone?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsNumber()
  @IsOptional()
  operatorId?: number;
}
