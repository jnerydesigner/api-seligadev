import { Body, Controller, Post } from '@nestjs/common';
import { SocialMediasService } from './social-medias.service';
import { SocialMediasRequestDTO } from './social-medias.dto';

@Controller('social-medias')
export class SocialMediasController {
  constructor(private readonly socialMediasService: SocialMediasService) {}

  @Post()
  create(@Body() socialMedia: SocialMediasRequestDTO) {
    return this.socialMediasService.create(socialMedia);
  }
}
