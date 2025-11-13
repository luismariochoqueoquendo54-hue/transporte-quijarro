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
import { JwtAuthGuard } from '@/src/modules/auth/jwt-auth.guard';
import { DriverService } from '@/entities/driver/driver.service';
import { RolesGuard } from '@/modules/auth/roles.guard';
import { Roles } from '@/modules/auth/roles.decorator';
import { CreateDriverDto, UpdateDriverDto } from '@/entities/driver/driver.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'route_admin')
@Controller('driver')
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  @Get()
  async findAll() {
    return this.driverService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const driver = await this.driverService.findOne(id);
    if (!driver) throw new NotFoundException(`Driver with ID ${id} not found`);
    return driver;
  }

  @Post()
  async create(@Body() dto: CreateDriverDto) {
    return this.driverService.create(dto);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDriverDto,
  ) {
    await this.driverService.update(id, dto);
    return this.driverService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.driverService.remove(id);
    return { message: `Driver with ID ${id} has been deleted` };
  }
}
