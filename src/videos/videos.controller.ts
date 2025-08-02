import { Body, Controller, Get, Post } from '@nestjs/common';
import { VideosService } from './videos.service';
import { VideoRequestDTO } from './videos.dto';

@Controller('videos')
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Get()
  findAll() {
    return this.videosService.findAll();
  }

  @Post()
  createVideo(@Body() body: VideoRequestDTO) {
    return this.videosService.create(body);
  }
}
