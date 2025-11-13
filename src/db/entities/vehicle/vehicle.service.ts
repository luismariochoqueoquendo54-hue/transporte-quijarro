import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from './vehicle.entity';
import { FloorSpecialSeatType, TemplateSeats } from './seats.dto';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { CreateVehicleDto, UpdateVehicleDto } from './vehicle.dto';

@Injectable()
export class VehicleService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
  ) {}
  private countSeats(seats: TemplateSeats): number {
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
  private validateSeats(seats: unknown): string {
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
  private parseSeats(vehicle: Vehicle) {
    if (!vehicle || typeof vehicle.seats !== 'string') {
      throw new InternalServerErrorException('Seats no llega como string');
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

  async findAll() {
    const vehicles = await this.vehicleRepository.find();
    return vehicles.map((v) => this.parseSeats(v));
  }

  async findOne(id: number) {
    const vehicle = await this.vehicleRepository.findOneBy({ id });
    if (!vehicle)
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    return this.parseSeats(vehicle);
  }

  async create(data: CreateVehicleDto) {
    const seatsString = this.validateSeats(data.seats);
    const nSeats = this.countSeats(data.seats);
    const entity = this.vehicleRepository.create({
      ...data,
      capacity_total: nSeats,
      seats: seatsString,
    });
    const saved = await this.vehicleRepository.save(entity);
    return this.parseSeats(saved);
  }

  async update(id: number, data: UpdateVehicleDto) {
    const vehicle = await this.vehicleRepository.findOneBy({ id });
    if (!vehicle)
      throw new NotFoundException(`Vehicle with ID ${id} not found`);

    const seatsString =
      data.seats !== undefined ? this.validateSeats(data.seats) : vehicle.seats;
    Object.assign(vehicle, {
      ...data,
      seats: seatsString,
      capacity_total:
        data.seats !== undefined
          ? this.countSeats(data.seats)
          : vehicle.capacity_total,
    });

    const updated = await this.vehicleRepository.save(vehicle);
    return this.parseSeats(updated);
  }

  async remove(id: number) {
    return this.vehicleRepository.delete(id);
  }
}
