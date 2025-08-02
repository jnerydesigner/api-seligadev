import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { SetupService } from './setup.service';
import { SetupRequestDto } from './setup-request.dto';

@Controller('setup')
export class SetupController {
  constructor(private readonly setupService: SetupService) {}

  @Post()
  create(@Body() setup: SetupRequestDto) {
    return this.setupService.createSetup(setup);
  }

  @Get()
  listAll() {
    return this.setupService.listAll();
  }

  @Patch('/:id')
  update(@Param('id') id: string, @Body() body: SetupRequestDto) {
    return this.setupService.update(id, body);
  }
}
