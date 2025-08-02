import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Query,
  Res,
} from '@nestjs/common';
import { ThumbnailService } from './thumbnail.service';
import { Response } from 'express';

@Controller('thumbnail')
export class ThumbnailController {
  constructor(private readonly thumbnailService: ThumbnailService) {}

  @Get('generate')
  async getThumbnail(@Query('url') url: string, @Res() res: Response) {
    if (!url) {
      return res.status(400).send('URL do vídeo é obrigatória.');
    }
    const filename = 'thumbnail.png';

    try {
      const buffer = await this.thumbnailService.generateThumbnail(url);
      res.set({
        'Content-Type': 'image/png',
        'Content-Length': buffer.length,
        'Content-Disposition': `attachment; filename="${filename}"`,
      });
      res.send(buffer);
    } catch (error) {
      console.error('Erro ao gerar thumbnail:', error);
      throw new HttpException(
        'Não foi possível gerar a thumbnail.',
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
