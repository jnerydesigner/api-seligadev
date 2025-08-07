import { AwsService } from '@/aws/aws.service';

import { PrismaService } from '@/database/prisma.service';
import { Injectable, Logger } from '@nestjs/common';

import { convertSlug } from '@/utils/slug.util';
import { ShortsRequestDTO } from './shorts.dto';
import { ShortsMapper, ShortsOutputType } from '@/mappers/shorts.mapper';
import { UploadService } from '@/upload/upload.service';
import { env } from 'process';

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

    if (body.fillFont === undefined || body.fill === undefined) {
      throw new Error('Shorts exists');
    }

    const file = await this.uploadService.generateImage(
      body.titleLn,
      slug,
      1,
      body.fill,
      body.fillFont,
    );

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

  async updateThumb(
    shortId: string,
    titleLn: string,
    imagePicsum: { imagePicsumId: string; fill: string; fillFont: string },
  ) {
    const shortDetails = await this.prisma.shorts.findFirst({
      where: { id: shortId },
    });

    if (!shortDetails) {
      throw new Error('Short not found');
    }

    await this.awsService.deleteThumb(shortDetails.thumb);

    if (
      env.MESSAGE_IMAGE_CREATE_QUEUE === undefined ||
      env.MESSAGE_IMAGE_SEND_S3_QUEUE === undefined
    ) {
      throw new Error('Message queue is not defined');
    }

    this.uploadService.sendToQueue(env.MESSAGE_IMAGE_CREATE_QUEUE, {
      title: titleLn,
      nameImage: shortDetails.slug,
      imagePicsumId: parseInt(imagePicsum.imagePicsumId),
      fill: imagePicsum.fill,
      fillFont: imagePicsum.fillFont,
    });

    return shortDetails;
  }
}
