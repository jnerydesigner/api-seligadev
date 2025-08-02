import { AwsService } from '@/aws/aws.service';
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { PrismaService } from '@/database/prisma.service';
import { Injectable, Logger } from '@nestjs/common';

import { convertSlug } from '@/utils/slug.util';
import { ShortsRequestDTO } from './shorts.dto';
import { ShortsMapper, ShortsOutputType } from '@/mappers/shorts.mapper';
import { UploadService } from '@/upload/upload.service';

@Injectable()
export class ShortsService {
  private logger: Logger;
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
    private readonly awsService: AwsService,
  ) {
    this.logger = new Logger(ShortsService.name);
  }

  async findAll(): Promise<ShortsOutputType[]> {
    const shorts = await this.prisma.shorts.findMany();
    return shorts.map(
      (short): ShortsOutputType => ShortsMapper.toResponse(short),
    );
  }

  async create(body: ShortsRequestDTO): Promise<ShortsOutputType | undefined> {
    const slug = convertSlug(body.title);
    const videoFindTitleExists = await this.prisma.shorts.findFirst({
      where: {
        slug,
      },
    });

    if (videoFindTitleExists) {
      throw new Error('Shorts exists');
    }

    const file = await this.uploadService.generateImage(body.titleLn, slug);
    const fileName = `${slug}.png`;

    const imageUploadResponse = await this.awsService.uploadBufferFile(
      file,
      fileName,
    );

    this.logger.log(JSON.stringify(imageUploadResponse));

    const created = await this.prisma.shorts.create({
      data: ShortsMapper.toPersistent(body, imageUploadResponse.url),
    });

    return ShortsMapper.toResponse(created);
  }
}
