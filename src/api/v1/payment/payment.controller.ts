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
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/modules/auth/jwt-auth.guard';
import { RolesGuard } from '@/modules/auth/roles.guard';
import { Roles } from '@/modules/auth/roles.decorator';
import { PaymentService } from '@/entities/payment/payment.service';
import {
  CreatePaymentDto,
  UpdatePaymentDto,
} from '@/entities/payment/payment.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'route_admin')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get()
  async findAll() {
    return this.paymentService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const payment = await this.paymentService.findOne(id);
    if (!payment)
      throw new NotFoundException(`Payment with ID ${id} not found`);
    return payment;
  }
  @Roles('admin', 'route_admin', 'operator')
  @Get('/qr/:id/:uuid')
  async verifyQR(
    @Param('id', ParseIntPipe) id: number,
    @Param('uuid') uuid: string,
  ) {
    const payment = await this.paymentService.findOne(id);
    if (!payment)
      throw new NotFoundException(`Payment with ID ${id} not found`);
    const paymentResult = await this.paymentService.verifyQR(id, uuid);
    return paymentResult;
  }

  @Post()
  async create(@Body() dto: CreatePaymentDto) {
    return this.paymentService.create(dto);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePaymentDto,
  ) {
    await this.paymentService.update(id, dto);
    return this.paymentService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.paymentService.remove(id);
    return { message: `Payment with ID ${id} has been deleted` };
  }
}
