import { type UserRole } from '@/entities/user/user.entity';
import { IsEmail, IsIn, IsOptional, IsString, Length } from 'class-validator';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}

export class RegisterClientDto {
  @IsString()
  ci: string;

  @IsString()
  names: string;

  @IsString()
  lastnames: string;

  @IsString()
  @Length(7, 50)
  phone: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsString()
  password: string;
}

export class RegisterAdminDto extends RegisterClientDto {
  @IsString()
  @IsIn(['client', 'admin', 'operator', 'route_admin'] as UserRole[])
  role: UserRole;
}
