import { Body, Controller, Get, Post } from '@nestjs/common';
import { ShortsService } from './shorts.service';
import { ShortsRequestDTO } from './shorts.dto';

@Controller('shorts')
export class ShortsController {
  constructor(private readonly shortsService: ShortsService) {}

  @Get()
  findAll() {
    return this.shortsService.findAll();
  }

  @Post()
  createVideo(@Body() body: ShortsRequestDTO) {
    return this.shortsService.create(body);
  }
}
