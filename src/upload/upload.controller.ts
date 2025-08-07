import {
  Body,
  Controller,
  Get,
  Header,
  Post,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express/multer/interceptors/file.interceptor';
import { Response } from 'express';
import * as path from 'path';
import { createReadStream } from 'fs';

import { UploadService } from './upload.service';
import { CreateImageDto } from './create-image.dto';
import { env } from '@/common/environment';
import { RabbitmqProducerService } from '@/rabbitmq/rabbitmq-producer.service';

@Controller('upload')
export class UploadController {
  constructor(
    private readonly uploadService: UploadService,
    private readonly rabbitmqProducerService: RabbitmqProducerService,
  ) {}

  @Post('file')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { postId: string },
  ) {
    return await this.uploadService.uploadFile(file, body.postId);
  }

  @Post('generate')
  @Header('Content-Type', 'image/png')
  async createImage(
    @Body() createImageDto: CreateImageDto,
    @Res() res: Response,
    @Query()
    imagePicsum: { imagePicsumId: string; fill: string; fillFont: string },
  ) {
    const nameImage = createImageDto.nameImage ?? 'no-name-image';
    const image = await this.uploadService.generateImage(
      createImageDto.title,
      nameImage,
      parseInt(imagePicsum.imagePicsumId),
      imagePicsum.fill,
      imagePicsum.fillFont,
    );
    res.setHeader('Content-Disposition', 'attachment; filename=thumbnail.png');
    res.send(image);
  }

  @Post('generate/queue')
  generateImageQueued(
    @Body() createImageDto: CreateImageDto,
    @Query()
    imagePicsum: { imagePicsumId: string; fill: string; fillFont: string },
  ) {
    const { fill, fillFont, imagePicsumId } = imagePicsum;
    const nameImage = createImageDto.nameImage ?? 'no-name-image';

    const payload = {
      title: createImageDto.title,
      nameImage,
      imagePicsumId: parseInt(imagePicsumId),
      fill,
      fillFont,
    };

    this.rabbitmqProducerService.emit(env.MESSAGE_IMAGE_SEND_S3_QUEUE, payload);

    return { status: 'queued', payload };
  }

  @Get('view')
  getImage(@Res() res: Response) {
    const imagePath = path.join(
      process.cwd(),
      'src',
      'assets',
      'no-name-image.png',
    );
    const fileStream = createReadStream(imagePath);
    res.setHeader('Content-Type', 'image/png');
    fileStream.pipe(res);
  }
}
