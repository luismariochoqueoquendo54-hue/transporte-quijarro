import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Driver } from './driver.entity';

@Injectable()
export class DriverService {
  constructor(
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
  ) {}

  findAll() {
    return this.driverRepository.find();
  }

  findOne(id: number) {
    return this.driverRepository.findOneBy({ id });
  }

  create(driver: Partial<Driver>) {
    const entity = this.driverRepository.create(driver);
    return this.driverRepository.save(entity);
  }

  update(id: number, driver: Partial<Driver>) {
    return this.driverRepository.update(id, driver);
  }

  remove(id: number) {
    return this.driverRepository.delete(id);
  }
}
