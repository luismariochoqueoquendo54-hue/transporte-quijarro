import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserInfo } from '@/entities/user_info/user_info.entity';
import { UserInfoService } from '@/entities/user_info/user_info.service';
import { UserInfoController } from './user_info.controller';
import { AuthModule } from '@/modules/auth/auth.module';
import { User } from '@/entities/user/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserInfo, User]), AuthModule],
  controllers: [UserInfoController],
  providers: [UserInfoService],
})
export class UserInfoModule {}
