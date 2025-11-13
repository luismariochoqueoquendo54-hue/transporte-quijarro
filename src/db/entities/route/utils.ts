import { InternalServerErrorException } from '@nestjs/common';
import { Route } from './route.entity';
import { plainToInstance } from 'class-transformer';
import {
  RouteFloor,
  RouteSeat,
  RouteSeats,
  RouteSeatStatus,
  RouteSeatType,
} from './seats.dto';
import { parseVehicleSeats as parseVehicleSeats } from '../vehicle/utils';
import { validateSync } from 'class-validator';
import { Vehicle } from '../vehicle/vehicle.entity';
import { FloorSpecialSeatType, TemplateSeats } from '../vehicle/seats.dto';
export function parseRouteSeats(route: Route): Route {
  if (!route || typeof route.seats !== 'string') {
    throw new InternalServerErrorException('Seats no llega como string');
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const parsed = JSON.parse(route.seats);
    const instance = plainToInstance(RouteSeats, parsed);
    const vehicle = parseVehicleSeats(route.vehicle);
    const errors = validateSync(instance, { whitelist: true });

    if (errors.length > 0) {
      throw new InternalServerErrorException('El JSON de seats es inválido');
    }
    route.vehicle = vehicle;
    route.seats = instance;
    return route;
  } catch {
    throw new InternalServerErrorException('No se pudo parsear route/seats');
  }
}

export function generateSeatsFromVehicle(
  vehicle: Vehicle,
  pricePerFloor = 100,
): RouteSeats {
  if (!vehicle || !vehicle.seats) {
    throw new InternalServerErrorException('Vehicle no tiene seats válidos');
  }

  const vehicleSeats: TemplateSeats =
    typeof vehicle.seats === 'string'
      ? (parseVehicleSeats(vehicle).seats as TemplateSeats)
      : vehicle.seats;

  const routeFloors: RouteFloor[] = [];

  vehicleSeats.floors.forEach((floor) => {
    const seats: RouteSeat[] = [];
    let seatNumber = 1;

    for (let row = 1; row <= floor.format.rows; row++) {
      for (let col = 1; col <= floor.format.cols; col++) {
        const isVoid =
          (floor.format.voidx ?? []).includes(col) ||
          (floor.format.voidy ?? []).includes(row);
        const special = (floor.special ?? []).find(
          (s) => s.x === col && s.y === row,
        );
        let type: RouteSeatType = RouteSeatType.SEAT;
        if (isVoid || (special && special.type === FloorSpecialSeatType.VOID))
          type = RouteSeatType.VOID;

        seats.push({
          x: col,
          y: row,
          n: type === RouteSeatType.SEAT ? seatNumber++ : null,
          type,
          status: RouteSeatStatus.FREE,
        });
      }
    }

    routeFloors.push({
      level: floor.level,
      price: pricePerFloor,
      seats,
      cols: floor.format.cols,
      rows: floor.format.rows,
    });
  });

  return { floors: routeFloors };
}
