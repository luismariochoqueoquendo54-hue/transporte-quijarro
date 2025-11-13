import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RouteTemplate } from '@/entities/route_template/route_template.entity';
import { RouteTemplateService } from '@/entities/route_template/route_template.service';
import { RouteTemplateController } from './route_template.controller';
import { AuthModule } from '@/modules/auth/auth.module';
import { Location } from '@/entities/location/location.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RouteTemplate, Location]), AuthModule],
  controllers: [RouteTemplateController],
  providers: [RouteTemplateService],
})
export class RouteTemplateModule {}
