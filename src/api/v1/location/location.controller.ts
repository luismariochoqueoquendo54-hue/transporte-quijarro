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
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/modules/auth/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/roles.guard';
import { Roles } from '@/modules/auth/roles.decorator';
import { LocationService } from '@/entities/location/location.service';
import {
  CreateLocationDto,
  UpdateLocationDto,
} from '@/entities/location/location.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'route_admin')
@Controller('location')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Roles('admin', 'route_admin', 'operator', 'client')
  @Get()
  async findAll() {
    return this.locationService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const location = await this.locationService.findOne(id);
    if (!location)
      throw new NotFoundException(`Location with ID ${id} not found`);
    return location;
  }

  @Post()
  async create(@Body() dto: CreateLocationDto) {
    return this.locationService.create(dto);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLocationDto,
  ) {
    await this.locationService.update(id, dto);
    return this.locationService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.locationService.remove(id);
    return { message: `Location with ID ${id} has been deleted` };
  }
}
