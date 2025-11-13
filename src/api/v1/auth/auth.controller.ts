import {
  Controller,
  Post,
  Body,
  UnauthorizedException,
  UseGuards,
  ValidationPipe,
  Get,
  Request as RequestP,
} from '@nestjs/common';
import { AuthService } from '@/modules/auth/auth.service';
import { LoginDto, RegisterAdminDto, RegisterClientDto } from './auth.dto';
import { JwtAuthGuard } from '@/modules/auth/jwt-auth.guard';
import { Roles } from '@/modules/auth/roles.decorator';
import { RolesGuard } from '@/modules/auth/roles.guard';
import { ApiBody } from '@nestjs/swagger';
import { type Request } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(JwtAuthGuard)
  @Get('role')
  getRole(@RequestP() req: Request) {
    console.log(req.user);
    return req.user;
  }
  @ApiBody({ type: LoginDto, description: 'Datos del producto a crear' })
  @Post('login')
  async login(@Body(new ValidationPipe()) dto: LoginDto) {
    const user = await this.authService.validateUser(dto.email, dto.password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    return this.authService.login(user);
  }
  @Post('register/client')
  async registerClient(@Body(new ValidationPipe()) dto: RegisterClientDto) {
    return this.authService.registerClient(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'operator')
  @Post('register/admin')
  async registerAdmin(@Body(new ValidationPipe()) dto: RegisterAdminDto) {
    return this.authService.registerAdmin(dto);
  }
}
