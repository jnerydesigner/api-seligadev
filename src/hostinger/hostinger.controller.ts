import { Body, Controller, Post } from '@nestjs/common';
import { HostingerService } from './hostinger.service';
import { HostingerRequestPlan } from './hostinger.dto';

@Controller('hostinger')
export class HostingerController {
  constructor(private readonly hostingerService: HostingerService) {}

  @Post()
  create(@Body() body: HostingerRequestPlan) {
    return this.hostingerService.createPlan(body);
  }
}
