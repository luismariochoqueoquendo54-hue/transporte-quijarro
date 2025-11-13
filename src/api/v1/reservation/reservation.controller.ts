import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/modules/auth/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/roles.guard';
import { Roles } from '@/modules/auth/roles.decorator';
import { ReservationService } from '@/entities/reservation/reservation.service';
import {
  CreateReservationDto,
  UpdateReservationDto,
} from '@/entities/reservation/reservation.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'route_admin', 'operator')
@Controller('reservation')
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  @Get()
  async findAll() {
    return this.reservationService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const reservation = await this.reservationService.findOne(id);
    if (!reservation)
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    return reservation;
  }

  @Post()
  async create(@Body() dto: CreateReservationDto) {
    return this.reservationService.create(dto);
  }
  @Post('seat/reserve')
  async toggleSeatReserve(
    @Body() body: { routeId: number; seatNumber: number },
  ) {
    if (!body.routeId || !body.seatNumber)
      throw new BadRequestException('routeId y seatNumber son obligatorios');

    const route = await this.reservationService.reserveSeatTemporarily(
      body.routeId,
      body.seatNumber,
    );
    return route;
  }
  @Post('seat/release')
  async releaseSeat(@Body() body: { routeId: number; seatNumber: number }) {
    const route = await this.reservationService.releaseSeat(
      body.routeId,
      body.seatNumber,
    );
    return route;
  }
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReservationDto,
  ) {
    await this.reservationService.update(id, dto);
    return this.reservationService.findOne(id);
  }

  @Roles('admin')
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.reservationService.remove(id);
    return { message: `Reservation with ID ${id} has been deleted` };
  }
}
