import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation } from './reservation.entity';
import { Route } from '@/entities/route/route.entity';
import { UserInfo } from '@/entities/user_info/user_info.entity';
import { RouteSeats, RouteSeatStatus } from '../route/seats.dto';
import { parseRouteSeats } from '../route/utils';
import { CreateReservationDto } from './reservation.dto';
import { Payment } from '../payment/payment.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ReservationService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,
    @InjectRepository(Route)
    private readonly routeRepository: Repository<Route>,
    @InjectRepository(UserInfo)
    private readonly userRepository: Repository<UserInfo>,
  ) {}
  async reserveSeatTemporarily(
    routeId: number,
    seatNumber: number,
  ): Promise<Route> {
    const route = await this.routeRepository.findOne({
      where: { id: routeId },
    });
    if (!route) throw new NotFoundException('Ruta no encontrada');

    const seats = parseRouteSeats(route).seats as RouteSeats;

    let seatFound = false;
    for (const floor of seats.floors) {
      for (const seat of floor.seats) {
        if (seat.n === seatNumber) {
          if (seat.status === RouteSeatStatus.OCCUPIED)
            throw new BadRequestException('El asiento ya está ocupado');

          seat.status =
            seat.status === RouteSeatStatus.RESERVING
              ? RouteSeatStatus.FREE
              : RouteSeatStatus.RESERVING;
          seatFound = true;
          break;
        }
      }
      if (seatFound) break;
    }

    if (!seatFound) throw new NotFoundException('Asiento no encontrado');

    route.seats = seats;
    return await this.routeRepository.save(route);
  }
  async releaseSeat(routeId: number, seatNumber: number): Promise<Route> {
    const route = await this.routeRepository.findOne({
      where: { id: routeId },
    });
    if (!route) throw new NotFoundException('Ruta no encontrada');

    const seats = route.seats as RouteSeats;

    for (const floor of seats.floors) {
      for (const seat of floor.seats) {
        if (
          seat.n === seatNumber &&
          seat.status === RouteSeatStatus.RESERVING
        ) {
          seat.status = RouteSeatStatus.FREE;
        }
      }
    }

    route.seats = seats;
    return await this.routeRepository.save(route);
  }
  findAll() {
    return this.reservationRepository.find({
      relations: ['route', 'user', 'employee'],
    });
  }

  findOne(id: number) {
    return this.reservationRepository.findOne({
      where: { id },
      relations: ['route', 'user', 'employee'],
    });
  }

  async create(data: CreateReservationDto) {
    const route = await this.routeRepository.findOne({
      where: { id: data.routeId },
      relations: ['vehicle'],
    });
    if (!route)
      throw new NotFoundException(
        `Reservation with id ${data.routeId} not found`,
      );
    const user = await this.userRepository.findOneBy({ id: data.userId });
    if (!user)
      throw new NotFoundException(
        `Reservation with id ${data.userId} not found`,
      );
    const employee =
      data.employeeId != undefined
        ? ((await this.userRepository.findOneBy({ id: data.employeeId })) ??
          undefined)
        : undefined;
    const requestedSeats = data.seats.split(',').map((i) => Number(i));
    const routeSeats = parseRouteSeats(route).seats as RouteSeats;
    const alreadyOccupied = requestedSeats.filter((seatNum) =>
      routeSeats.floors.some((f) =>
        f.seats.some(
          (s) => s.n === seatNum && s.status === RouteSeatStatus.OCCUPIED,
        ),
      ),
    );
    if (alreadyOccupied.length > 0) {
      throw new ConflictException(
        `Los siguientes asientos ya están ocupados: ${alreadyOccupied.join(', ')}`,
      );
    }
    let cumulatePrice = 0;
    routeSeats.floors.forEach((f) => {
      f.seats.forEach((s) => {
        if (s.n && requestedSeats.includes(s.n)) {
          s.status = RouteSeatStatus.OCCUPIED;
          cumulatePrice += f.price;
        }
      });
    });

    route.seats = JSON.stringify(routeSeats);
    await this.routeRepository.save(route);
    const entity = this.reservationRepository.create({
      ...data,
      route: route,
      user: user,
      employee: employee,
      state: 'pending',
    });
    const dt = await this.reservationRepository.save(entity);
    dt.route = parseRouteSeats(dt.route);
    const uuid = uuidv4();
    const payment = this.paymentRepository.create({
      amount: cumulatePrice,
      reservation: dt,
      qr: uuid,
    });
    const paymentDto = await this.paymentRepository.save(payment);
    const result = await this.paymentRepository.findOne({
      where: { id: paymentDto.id },
      relations: ['reservation'],
    });
    if (!result) throw new NotFoundException('No se guardo la instancia');
    return result;
  }

  update(id: number, data: Partial<Reservation>) {
    return this.reservationRepository.update(id, data);
  }

  remove(id: number) {
    return this.reservationRepository.delete(id);
  }
}
