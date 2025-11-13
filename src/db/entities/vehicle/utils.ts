import { InternalServerErrorException } from '@nestjs/common';
import { Vehicle } from './vehicle.entity';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { FloorSpecialSeatType, TemplateSeats } from './seats.dto';

export function countSeats(seats: TemplateSeats): number {
  let total = 0;

  seats.floors.forEach((floor) => {
    const rows = floor.format.rows;
    const cols = floor.format.cols;
    const voidCols = new Set(floor.format.voidx ?? []);
    const voidRows = new Set(floor.format.voidy ?? []);
    const specials = floor.special ?? [];

    for (let row = 1; row <= rows; row++) {
      for (let col = 1; col <= cols; col++) {
        // Por defecto, la celda es asiento si no está en voidx/voidy
        let isSeat = !(voidCols.has(col) || voidRows.has(row));

        // Verificar si hay special que sobrescriba
        const special = specials.find((s) => s.x === col && s.y === row);
        if (special) {
          isSeat = special.type === FloorSpecialSeatType.SEAT;
        }

        if (isSeat) total++;
      }
    }
  });

  return total;
}
export function validateSeats(seats: unknown): string {
  if (typeof seats !== 'object' || seats === null) {
    throw new InternalServerErrorException('Seats debe ser un objeto válido');
  }
  const instance = plainToInstance(TemplateSeats, seats);
  const errors = validateSync(instance, { whitelist: true });

  if (errors.length > 0) {
    throw new InternalServerErrorException('El formato de seats es inválido');
  }
  return JSON.stringify(instance);
}
export function parseVehicleSeats(vehicle: Vehicle) {
  if (!vehicle) throw new InternalServerErrorException('No se paso vehiculo');

  if (typeof vehicle.seats !== 'string') {
    return vehicle;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const parsed = JSON.parse(vehicle.seats);
    const instance = plainToInstance(TemplateSeats, parsed);
    const errors = validateSync(instance, { whitelist: true });

    if (errors.length > 0) {
      throw new InternalServerErrorException('El JSON de seats es inválido');
    }

    // Si pasa validación, reemplazamos el valor
    vehicle.seats = instance;
    return vehicle;
  } catch {
    throw new InternalServerErrorException('No se pudo parsear seats');
  }
}
