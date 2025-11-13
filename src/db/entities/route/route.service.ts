import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Route } from './route.entity';
import { Driver } from '@/entities/driver/driver.entity';
import { Vehicle } from '@/entities/vehicle/vehicle.entity';
import { Location } from '@/entities/location/location.entity';
import { CreateRouteDto, UpdateRouteDto } from './route.dto';
import { parseVehicleSeats } from '../vehicle/utils';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import {
  RouteFloor,
  RouteSeat,
  RouteSeats,
  RouteSeatStatus,
  RouteSeatType,
} from './seats.dto';
import { FloorSpecialSeatType, TemplateSeats } from '../vehicle/seats.dto';
import { parseRouteSeats } from './utils';
interface FilterDto {
  originId?: number;
  destinationId?: number;
  date?: Date;
}
@Injectable()
export class RouteService {
  constructor(
    @InjectRepository(Route)
    private readonly routeRepository: Repository<Route>,
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>,
  ) {}
  private validateSeats(seats: unknown): string {
    if (typeof seats !== 'object' || seats === null) {
      throw new InternalServerErrorException('Seats debe ser un objeto válido');
    }
    const instance = plainToInstance(RouteSeats, seats);
    const errors = validateSync(instance, { whitelist: true });
    if (errors.length > 0) {
      throw new InternalServerErrorException('El formato de seats es inválido');
    }
    return JSON.stringify(instance);
  }

  private parseSeats(route: Route): Route {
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
      throw new InternalServerErrorException('No se pudo parsear seats');
    }
  }

  private generateSeatsFromVehicle(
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
            status: RouteSeatStatus.FREE, // siempre free por defecto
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
  async findAllFiltered(filters: FilterDto): Promise<Route[]> {
    const qb = this.routeRepository
      .createQueryBuilder('route')
      .leftJoinAndSelect('route.driver', 'driver')
      .leftJoinAndSelect('route.vehicle', 'vehicle')
      .leftJoinAndSelect('route.origin', 'origin')
      .leftJoinAndSelect('route.destination', 'destination');

    if (filters.originId) {
      qb.andWhere('origin.id = :originId', { originId: filters.originId });
    }

    if (filters.destinationId) {
      qb.andWhere('destination.id = :destinationId', {
        destinationId: filters.destinationId,
      });
    }

    if (filters.date) {
      // Compara solo la parte de fecha (ignora hora)
      const start = new Date(filters.date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(filters.date);
      end.setHours(23, 59, 59, 999);

      qb.andWhere('route.departureDate BETWEEN :start AND :end', {
        start,
        end,
      });
    }

    const routes = await qb.getMany();
    return routes.map((r) => {
      if (r.vehicle) r.vehicle = parseVehicleSeats(r.vehicle);
      if (r.seats) r.seats = parseRouteSeats(r).seats;
      return r;
    });
  }

  async findAll() {
    const routes = await this.routeRepository.find({
      relations: ['driver', 'vehicle', 'origin', 'destination'],
    });
    return routes.map((r) => this.parseSeats(r));
  }

  async findOne(id: number) {
    const route = await this.routeRepository.findOne({
      where: { id },
      relations: ['driver', 'vehicle', 'origin', 'destination'],
    });
    if (route && route.vehicle) this.parseSeats(route);
    return route;
  }

  async create(data: CreateRouteDto) {
    const driver = await this.driverRepository.findOneBy({ id: data.driverId });
    if (!driver)
      throw new NotFoundException(
        `Driver con id ${data.driverId} no encontrado`,
      );

    const vehicle = await this.vehicleRepository.findOneBy({
      id: data.vehicleId,
    });
    if (!vehicle)
      throw new NotFoundException(
        `Vehicle con id ${data.vehicleId} no encontrado`,
      );

    const origin = await this.locationRepository.findOneBy({
      id: data.originId,
    });
    if (!origin)
      throw new NotFoundException(
        `Origin con id ${data.originId} no encontrado`,
      );

    const destination = await this.locationRepository.findOneBy({
      id: data.destinationId,
    });
    if (!destination)
      throw new NotFoundException(
        `Destination con id ${data.destinationId} no encontrado`,
      );

    const seats = this.generateSeatsFromVehicle(vehicle);
    const seatsString = this.validateSeats(seats);

    const nSeats = seats.floors.reduce(
      (acc, floor) =>
        acc + floor.seats.filter((s) => s.type === RouteSeatType.SEAT).length,
      0,
    );

    const entity = this.routeRepository.create({
      ...data,
      driver,
      vehicle,
      origin,
      destination,
      seats: seatsString,
      nSeats,
    });
    entity.seats = seats;
    return this.routeRepository.save(entity);
  }

  async update(id: number, data: UpdateRouteDto) {
    const entity = await this.routeRepository.findOne({
      where: { id },
      relations: ['origin', 'destination', 'vehicle', 'driver', 'reservations'],
    });
    if (!entity)
      throw new NotFoundException(`Route con ID ${id} no encontrada`);
    if (entity.reservations?.length > 0)
      throw new BadRequestException(
        'No se puede modificar la ruta porque tiene reservas activas',
      );

    if (data.driverId) {
      const driver = await this.driverRepository.findOneBy({
        id: data.driverId,
      });
      if (!driver)
        throw new NotFoundException(
          `Driver con ID ${data.driverId} no encontrado`,
        );
      entity.driver = driver;
    }

    if (data.vehicleId) {
      const vehicle = await this.vehicleRepository.findOneBy({
        id: data.vehicleId,
      });
      if (!vehicle)
        throw new NotFoundException(
          `Vehicle con ID ${data.vehicleId} no encontrado`,
        );
      entity.vehicle = vehicle;

      const seats = this.generateSeatsFromVehicle(vehicle);
      entity.seats = this.validateSeats(seats);
      entity.nSeats = seats.floors.reduce(
        (acc, floor) =>
          acc + floor.seats.filter((s) => s.type === RouteSeatType.SEAT).length,
        0,
      );
    }

    if (data.originId) {
      const origin = await this.locationRepository.findOneBy({
        id: data.originId,
      });
      if (!origin)
        throw new NotFoundException(
          `Origin con ID ${data.originId} no encontrado`,
        );
      entity.origin = origin;
    }

    if (data.destinationId) {
      const destination = await this.locationRepository.findOneBy({
        id: data.destinationId,
      });
      if (!destination)
        throw new NotFoundException(
          `Destination con ID ${data.destinationId} no encontrado`,
        );
      entity.destination = destination;
    }

    return this.routeRepository.save(entity);
  }

  remove(id: number) {
    return this.routeRepository.delete(id);
  }
}
