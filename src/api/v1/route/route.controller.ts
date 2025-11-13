import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/modules/auth/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/roles.guard';
import { Roles } from '@/modules/auth/roles.decorator';
import { RouteService } from '@/entities/route/route.service';
import { CreateRouteDto, UpdateRouteDto } from '@/entities/route/route.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'route_admin')
@Controller('route')
export class RouteController {
  constructor(private readonly routeService: RouteService) {}

  @Roles('admin', 'route_admin', 'client', 'operator')
  @Get()
  async findAll(
    @Query('originId') originId?: string,
    @Query('destinationId') destinationId?: string,
    @Query('date') date?: string,
  ) {
    if (!originId && !destinationId && !date) {
      return this.routeService.findAll();
    }

    return this.routeService.findAllFiltered({
      originId: originId ? Number(originId) : undefined,
      destinationId: destinationId ? Number(destinationId) : undefined,
      date: date ? new Date(date) : undefined,
    });
  }

  @Roles('admin', 'route_admin', 'client', 'operator')
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const route = await this.routeService.findOne(id);
    if (!route) throw new NotFoundException(`Route with ID ${id} not found`);
    return route;
  }

  @Post()
  async create(@Body() dto: CreateRouteDto) {
    return this.routeService.create({
      ...dto,
      departureDate: new Date(dto.departureDate).toISOString(),
    });
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRouteDto,
  ) {
    await this.routeService.update(id, {
      ...dto,

      departureDate: dto.departureDate
        ? new Date(dto.departureDate).toISOString()
        : undefined,
    });
    return this.routeService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.routeService.remove(id);
    return { message: `Route with ID ${id} has been deleted` };
  }
}
