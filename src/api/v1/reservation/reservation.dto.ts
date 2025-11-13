// reservation-seat.dto.ts
import { IsInt, IsNotEmpty } from 'class-validator';

export class ToggleSeatDto {
  @IsInt()
  @IsNotEmpty()
  routeId: number;

  @IsInt()
  @IsNotEmpty()
  seatNumber: number; // n
}
