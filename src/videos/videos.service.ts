import { PrismaService } from '@/database/prisma.service';
import { Injectable } from '@nestjs/common';
import { VideoRequestDTO } from './videos.dto';
import { convertSlug } from '@/utils/slug.util';
import { getYoutubeThumbnail } from '@/utils/get-thumb-video-youtube.util';

@Injectable()
export class VideosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.videos.findMany();
  }

  async create(body: VideoRequestDTO) {
    const slug = convertSlug(body.title);
    const imgThumb = getYoutubeThumbnail(body.url) as string;
    const videoFindTitleExists = await this.prisma.videos.findFirst({
      where: {
        slug,
      },
    });

    if (!imgThumb) {
      throw new Error('Thumb not exists');
    }

    if (videoFindTitleExists) {
      throw new Error('Videos exists');
    }

    const created = await this.prisma.videos.create({
      data: {
        ...body,
        slug,
        thumb: imgThumb,
      },
    });

    return created;
  }
}
