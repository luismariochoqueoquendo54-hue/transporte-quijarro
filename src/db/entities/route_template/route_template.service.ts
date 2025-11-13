import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RouteTemplate } from './route_template.entity';
import { Location } from '@/entities/location/location.entity';
import {
  CreateRouteTemplateDto,
  UpdateRouteTemplateDto,
} from './route_template.dto';

@Injectable()
export class RouteTemplateService {
  constructor(
    @InjectRepository(RouteTemplate)
    private readonly routeTemplateRepository: Repository<RouteTemplate>,
    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>,
  ) {}

  findAll() {
    return this.routeTemplateRepository.find({
      relations: ['origin', 'destination'],
    });
  }

  findOne(id: number) {
    return this.routeTemplateRepository.findOne({
      where: { id },
      relations: ['origin', 'destination'],
    });
  }

  async create(data: CreateRouteTemplateDto) {
    const origin = await this.locationRepository.findOneBy({
      id: data.originId,
    });
    if (!origin)
      throw new NotFoundException(`Origin with id ${data.originId} not found`);
    const destination = await this.locationRepository.findOneBy({
      id: data.destinationId,
    });
    if (!destination)
      throw new NotFoundException(
        `Destination with id ${data.destinationId} not found`,
      );
    const entity = this.routeTemplateRepository.create({
      ...data,
      origin,
      destination,
    });
    return this.routeTemplateRepository.save(entity);
  }

  async update(id: number, data: UpdateRouteTemplateDto) {
    const entity = await this.routeTemplateRepository.findOne({
      where: { id },
      relations: ['origin', 'destination'],
    });
    if (!entity)
      throw new NotFoundException(`RouteTemplate with ID ${id} not found`);

    if (data.originId) {
      const origin = await this.locationRepository.findOneBy({
        id: data.originId,
      });
      if (!origin)
        throw new NotFoundException(
          `Origin with ID ${data.originId} not found`,
        );
      entity.origin = origin;
    }

    if (data.destinationId) {
      const destination = await this.locationRepository.findOneBy({
        id: data.destinationId,
      });
      if (!destination)
        throw new NotFoundException(
          `Destination with ID ${data.destinationId} not found`,
        );
      entity.destination = destination;
    }

    if (data.hrs !== undefined) entity.hrs = data.hrs;
    if (data.distance !== undefined) entity.distance = data.distance;

    return this.routeTemplateRepository.save(entity);
  }

  remove(id: number) {
    return this.routeTemplateRepository.delete(id);
  }
}
