import {
  IsEmail,
  IsString,
  IsOptional,
  MinLength,
  IsEnum,
  IsNumber,
} from 'class-validator';

export type UserRole = 'client' | 'admin' | 'operator' | 'route_admin';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string; // se espera que llegue plano, se hash en el servicio

  @IsEnum(['client', 'admin', 'operator', 'route_admin'])
  role: UserRole;

  @IsNumber()
  infoId: number;
}

export class UpdateUserDto {
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @MinLength(6)
  @IsOptional()
  password?: string;

  @IsEnum(['client', 'admin', 'operator', 'route_admin'])
  @IsOptional()
  role?: UserRole;

  @IsNumber()
  @IsOptional()
  infoId?: number;
}
