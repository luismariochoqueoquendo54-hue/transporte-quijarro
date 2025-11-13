import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UserInfo } from '@/entities/user_info/user_info.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserInfo)
    private readonly userInfoRepository: Repository<UserInfo>,
  ) {}

  findAll() {
    return this.userRepository.find({ relations: ['info'] });
  }

  findOne(id: number) {
    return this.userRepository.findOne({
      where: { id },
      relations: ['info'],
    });
  }

  async create(data: Partial<User>) {
    if (!data.password) throw new NotFoundException(`Password was not given`);
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const info =
      (await this.userInfoRepository.findOneBy({ id: data.info?.id })) ??
      undefined;

    const entity = this.userRepository.create({
      ...data,
      password: hashedPassword,
      info: info,
    });
    return this.userRepository.save(entity);
  }

  async update(id: number, data: Partial<User>) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return this.userRepository.update(id, data);
  }

  remove(id: number) {
    return this.userRepository.delete(id);
  }

  async findByEmail(email: string) {
    return this.userRepository.findOne({
      where: { email },
      relations: ['info'],
    });
  }
}
