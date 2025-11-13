import { IsNumber, IsOptional, IsInt, Min } from 'class-validator';

export class CreateRouteTemplateDto {
  @IsNumber()
  originId: number;

  @IsNumber()
  destinationId: number;

  @IsInt()
  @Min(1)
  hrs: number; // tiempo estimado en minutos

  @IsNumber()
  @IsOptional()
  distance?: number; // distancia en km
}

export class UpdateRouteTemplateDto {
  @IsNumber()
  @IsOptional()
  originId?: number;

  @IsNumber()
  @IsOptional()
  destinationId?: number;

  @IsInt()
  @Min(1)
  @IsOptional()
  hrs?: number;

  @IsNumber()
  @IsOptional()
  distance?: number;
}
