import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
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

  @Patch('/thumb/:shortId')
  updateThumb(
    @Param('shortId') shortId: string,
    @Body() shortDetails: { titleLn: string },
    @Query()
    imagePicsum: { imagePicsumId: string; fill: string; fillFont: string },
  ) {
    return this.shortsService.updateThumb(
      shortId,
      shortDetails.titleLn,
      imagePicsum,
    );
  }
}
