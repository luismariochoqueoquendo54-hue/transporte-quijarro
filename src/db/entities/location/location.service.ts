import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Location } from './location.entity';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>,
  ) {}

  findAll() {
    return this.locationRepository.find();
  }

  findOne(id: number) {
    return this.locationRepository.findOneBy({ id });
  }

  create(location: Partial<Location>) {
    const entity = this.locationRepository.create(location);
    return this.locationRepository.save(entity);
  }

  update(id: number, location: Partial<Location>) {
    return this.locationRepository.update(id, location);
  }

  remove(id: number) {
    return this.locationRepository.delete(id);
  }
}
