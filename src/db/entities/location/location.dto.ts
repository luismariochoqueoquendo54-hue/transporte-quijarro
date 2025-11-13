import { IsString, IsOptional, Length } from 'class-validator';

export class CreateLocationDto {
  @IsString()
  @Length(2)
  name: string;

  @IsString()
  @Length(5)
  address: string;

  @IsString()
  @IsOptional()
  description?: string;
}

export class UpdateLocationDto {
  @IsString()
  @Length(2)
  @IsOptional()
  name?: string;

  @IsString()
  @Length(5)
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  description?: string;
}
