import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@/entities/user/user.entity';
import { UserInfo } from '@/entities/user_info/user_info.entity';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import {
  RegisterAdminDto,
  RegisterClientDto,
} from '@/src/api/v1/auth/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(UserInfo)
    private readonly infoRepo: Repository<UserInfo>,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.userRepo.findOne({
      where: { email },
      relations: ['info'],
    });
    if (!user) return null;
    const valid = await bcrypt.compare(pass, user.password);
    return valid ? user : null;
  }

  login(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return { access_token: this.jwtService.sign(payload) };
  }

  async registerClient(data: RegisterClientDto) {
    const exists = await this.userRepo.findOne({
      where: { email: data.email },
    });
    if (exists) throw new ConflictException('Email already registered');

    const hashed = await bcrypt.hash(data.password, 10);

    const info = this.infoRepo.create({
      ci: data.ci,
      names: data.names,
      lastnames: data.lastnames,
      phone: data.phone,
      email: data.email,
    });
    await this.infoRepo.save(info);

    const user = this.userRepo.create({
      email: data.email,
      password: hashed,
      role: 'client',
      info,
    });
    await this.userRepo.save(user);

    return this.login(user);
  }

  async registerAdmin(data: RegisterAdminDto) {
    const exists = await this.userRepo.findOne({
      where: { email: data.email },
    });
    if (exists) throw new ConflictException('Email already registered');

    const hashed = await bcrypt.hash(data.password, 10);

    const info = this.infoRepo.create({
      ci: data.ci,
      names: data.names,
      lastnames: data.lastnames,
      phone: data.phone,
      email: data.email,
    });
    await this.infoRepo.save(info);

    const user = this.userRepo.create({
      email: data.email,
      password: hashed,
      role: data.role,
      info,
    });
    await this.userRepo.save(user);

    return { message: 'Admin/operator user created successfully' };
  }
}
