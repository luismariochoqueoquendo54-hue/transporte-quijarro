import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserInfo } from './user_info.entity';
import { User } from '@/entities/user/user.entity';

@Injectable()
export class UserInfoService {
  constructor(
    @InjectRepository(UserInfo)
    private readonly userInfoRepository: Repository<UserInfo>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  findAll() {
    return this.userInfoRepository.find({ relations: ['user', 'operator'] });
  }

  findOne(id: number) {
    return this.userInfoRepository.findOne({
      where: { id },
      relations: ['user', 'operator'],
    });
  }
  async findOneByCIAndOperator(
    ci: string,
    operatorId: number,
  ): Promise<UserInfo> {
    const userInfo = await this.userInfoRepository.findOne({
      where: {
        ci,
        operator: { id: operatorId }, // solo registros creados por este operador
      },
    });

    if (!userInfo) {
      throw new NotFoundException(
        `UserInfo with CI "${ci}" not found for operator ${operatorId}`,
      );
    }

    return userInfo;
  }
  async create(data: Partial<UserInfo>) {
    const operator =
      (await this.userRepository.findOneBy({
        id: data.operator?.id,
      })) ?? undefined;

    const entity = this.userInfoRepository.create({ ...data, operator });
    return this.userInfoRepository.save(entity);
  }
  async createByOperator(data: Partial<UserInfo>, operatorId: number) {
    const operator = await this.userRepository.findOneBy({
      id: operatorId,
    });
    if (!operator) {
      throw new NotFoundException('No se encontro el operator');
    }
    const entity = this.userInfoRepository.create({ ...data, operator });
    return this.userInfoRepository.save(entity);
  }

  update(id: number, data: Partial<UserInfo>) {
    return this.userInfoRepository.update(id, data);
  }

  remove(id: number) {
    return this.userInfoRepository.delete(id);
  }

  async findByCi(ci: string) {
    return this.userInfoRepository.find({ where: { ci } });
  }
}
