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
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/modules/auth/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/roles.guard';
import { Roles } from '@/modules/auth/roles.decorator';
import { UserInfoService } from '@/entities/user_info/user_info.service';
import {
  CreateUserInfoDto,
  UpdateUserInfoDto,
} from '@/entities/user_info/user_info.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { type Request } from 'express';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'route_admin')
@Controller('user-info')
export class UserInfoController {
  constructor(private readonly userInfoService: UserInfoService) {}

  @Get()
  async findAll() {
    return this.userInfoService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const userInfo = await this.userInfoService.findOne(id);
    if (!userInfo)
      throw new NotFoundException(`UserInfo with ID ${id} not found`);
    return userInfo;
  }
  @Roles('admin', 'route_admin', 'operator')
  @Get('/operator/:ci')
  async findOneByOperator(@Param('ci') ci: string, @Req() req: Request) {
    const operatorId = req.user!.id;
    return this.userInfoService.findOneByCIAndOperator(ci, operatorId);
  }

  @Post()
  async create(@Body() dto: CreateUserInfoDto) {
    return this.userInfoService.create(dto);
  }

  @Roles('admin', 'route_admin', 'operator')
  @Post('/operator')
  async createByOperator(@Body() dto: CreateUserInfoDto, @Req() req: Request) {
    const operatorId = req.user!.id;
    return this.userInfoService.createByOperator(dto, operatorId);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserInfoDto,
  ) {
    await this.userInfoService.update(id, dto);
    return this.userInfoService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.userInfoService.remove(id);
    return { message: `UserInfo with ID ${id} has been deleted` };
  }
}
