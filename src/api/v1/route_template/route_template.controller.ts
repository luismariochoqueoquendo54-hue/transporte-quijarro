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
import { RouteTemplateService } from '@/entities/route_template/route_template.service';
import {
  CreateRouteTemplateDto,
  UpdateRouteTemplateDto,
} from '@/entities/route_template/route_template.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'route_admin')
@Controller('route-template')
export class RouteTemplateController {
  constructor(private readonly routeTemplateService: RouteTemplateService) {}

  @Get()
  async findAll() {
    return this.routeTemplateService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const routeTemplate = await this.routeTemplateService.findOne(id);
    if (!routeTemplate)
      throw new NotFoundException(`RouteTemplate with ID ${id} not found`);
    return routeTemplate;
  }

  @Post()
  async create(@Body() dto: CreateRouteTemplateDto) {
    return this.routeTemplateService.create(dto);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRouteTemplateDto,
  ) {
    await this.routeTemplateService.update(id, dto);
    return this.routeTemplateService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.routeTemplateService.remove(id);
    return { message: `RouteTemplate with ID ${id} has been deleted` };
  }
}
