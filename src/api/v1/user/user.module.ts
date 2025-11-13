import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@/entities/user/user.entity';
import { UserService } from '@/entities/user/user.service';
import { UserController } from './user.controller';
import { AuthModule } from '@/modules/auth/auth.module';
import { UserInfo } from '@/entities/user_info/user_info.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserInfo]), AuthModule],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
