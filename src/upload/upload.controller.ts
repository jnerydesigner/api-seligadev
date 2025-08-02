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
import { UploadService } from './upload.service';
import { Response } from 'express';
import { CreateImageDto } from './create-image.dto';
import { env } from '@/common/environment';
import * as path from 'path';
import { createReadStream } from 'fs';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}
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
    imagePicsum: {
      imagePicsumId: string;
    },
  ) {
    let nameImage = '';
    if (!createImageDto.nameImage || createImageDto.nameImage === undefined) {
      nameImage = 'no-name-image';
    } else {
      nameImage = createImageDto.nameImage;
    }
    const image = await this.uploadService.generateImage(
      createImageDto.title,
      nameImage,
      parseInt(imagePicsum.imagePicsumId),
    );
    res.setHeader('Content-Disposition', 'attachment; filename=thumbnail.png');
    res.send(image);
  }

  @Post('generate/create-queue')
  async createImageQueue(
    @Body() createImageDto: CreateImageDto,
    @Query() imagePicsum: { imagePicsumId: string },
  ) {
    const nameImage =
      !createImageDto.nameImage || createImageDto.nameImage === undefined
        ? 'no-name-image'
        : createImageDto.nameImage;

    return this.uploadService.generateImage(
      createImageDto.title,
      nameImage,
      parseInt(imagePicsum.imagePicsumId),
    );
  }

  @Post('enqueue')
  enqueueImageGeneration(
    @Body() createImageDto: CreateImageDto,
    @Query() imagePicsum: { imagePicsumId: string },
  ) {
    const nameImage = createImageDto.nameImage ?? 'no-name-image';

    this.uploadService.sendToQueue(env.MESSAGE_IMAGE_CREATE_QUEUE, {
      title: createImageDto.title,
      nameImage,
      imagePicsumId: parseInt(imagePicsum.imagePicsumId),
    });

    return { status: 'queued' };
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
