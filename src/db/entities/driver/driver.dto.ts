import { IsString, IsBoolean, IsOptional, Length } from 'class-validator';

export class CreateDriverDto {
  @IsString()
  @Length(2)
  names: string;

  @IsString()
  @Length(2)
  lastnames: string;

  @IsString()
  @Length(6, 20)
  ci: string;

  @IsBoolean()
  @IsOptional()
  active?: boolean;
}

export class UpdateDriverDto {
  @IsString()
  @Length(2)
  @IsOptional()
  names?: string;

  @IsString()
  @Length(2)
  @IsOptional()
  lastnames?: string;

  @IsString()
  @Length(6, 20)
  @IsOptional()
  ci?: string;

  @IsBoolean()
  @IsOptional()
  active?: boolean;
}
