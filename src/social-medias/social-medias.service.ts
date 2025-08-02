import { PrismaService } from '@/database/prisma.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { SocialMediasRequestDTO } from './social-medias.dto';
import { SocialMedia } from '@prisma/client';
import { convertSlug } from '@/utils/slug.util';

@Injectable()
export class SocialMediasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(socialMedia: SocialMediasRequestDTO): Promise<SocialMedia> {
    const findAuthor = await this.prisma.user.findFirst({
      where: {
        id: socialMedia.userid,
      },
    });

    if (!findAuthor) {
      throw new NotFoundException('Author not exists');
    }

    const socialMediaCreated = await this.prisma.socialMedia.create({
      data: {
        name: socialMedia.name,
        url: socialMedia.url,
        slug: convertSlug(socialMedia.name),
        userId: findAuthor?.id,
      },
    });

    return socialMediaCreated;
  }
}
