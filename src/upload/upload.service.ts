import { AwsService } from '@/aws/aws.service';
import { PrismaService } from '@/database/prisma.service';
import { Injectable, Logger } from '@nestjs/common';
import * as sharp from 'sharp';
import * as path from 'path';

import { promises as fsPromises } from 'fs';
import { HttpExtService } from '@/http/http-ext.service';
import { firstValueFrom } from 'rxjs';
import { LorenPicsumDto } from './lorem-picsum.dto';

import { RabbitmqProducerService } from '@/rabbitmq/rabbitmq-producer.service';
import { convertSlug } from '@/utils/slug.util';
import { Readable } from 'stream';

export interface UploadOutput {
  name: string;
  url: string;
  id: number;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class UploadService {
  private width = 1080;
  private height = 1920;
  private spacingBetweenLines = 40;
  private logger: Logger = new Logger(UploadService.name);

  constructor(
    private readonly awsS3Service: AwsService,
    private readonly prisma: PrismaService,
    private readonly httpExtService: HttpExtService,
    private readonly rabbitmqProducerService: RabbitmqProducerService,
  ) {}

  sendToQueue(queue: string, data: any) {
    this.rabbitmqProducerService.emit(queue, {
      title: data.title,
      nameImage: data.nameImage,
      imagePicsumId: data.imagePicsumId,
      fill: data.fill,
      fillFont: data.fillFont,
    });
  }

  async uploadFile(
    file: Express.Multer.File,
    postId: string,
  ): Promise<{ name: string; url: string }> {
    const uploadResult = await this.awsS3Service.uploadFile(file);
    const post = await this.prisma.post.findFirst({ where: { id: postId } });

    console.log(post);

    return {
      name: uploadResult.name,
      url: uploadResult.url,
    };
  }

  async uploadImageS3(imageGenerateBuffer: Buffer, title: string) {
    console.log('Uploading image to S3...');
    console.log(imageGenerateBuffer);

    const titleSlugImage = convertSlug(
      title
        .split('\n')
        .flatMap((line) => line.split(' '))
        .join(' '),
    );

    const simulatedFile: Express.Multer.File = {
      fieldname: 'file',
      originalname: `${titleSlugImage}.png`,
      encoding: '7bit',
      mimetype: 'image/png',
      size: imageGenerateBuffer.length,
      buffer: imageGenerateBuffer,
      stream: Readable.from(imageGenerateBuffer),
      destination: '',
      filename: '',
      path: '',
    };

    const uploadResult =
      await this.awsS3Service.uploadFileGenerate(simulatedFile);

    console.log('Title Slug Image:', uploadResult);
  }

  async generateImage(
    title: string,
    nameImage: string,
    idImage = 1,
    fill: string,
    fillFont: string,
  ): Promise<Buffer> {
    try {
      const imageInfo = await firstValueFrom(
        this.httpExtService.getData<LorenPicsumDto>(idImage),
      );

      console.log('Image Info:', imageInfo);
      this.logger.log(
        `Generating image with title: ${title}, name: ${nameImage}, id: ${idImage}, fill: ${fill}, fillFont: ${fillFont}`,
      );

      const imageBuffer = await this.fetchImageBuffer(imageInfo.download_url);
      const baseImagePath = this.getAssetPath('img.jpg');

      await this.prepareLogo(this.getImgLogo());

      await this.saveToDisk(baseImagePath, imageBuffer);

      const resizedImage = await this.prepareBackground(baseImagePath);
      const blurredImage = await this.applyBlur(resizedImage);
      const svgOverlay = this.generateSVG(title, fill, fillFont);

      const finalImage = await this.composeImage(blurredImage, svgOverlay);
      const outputImagePath = this.getAssetPath(`${nameImage}.png`);

      await this.saveToDisk(outputImagePath, finalImage);

      return finalImage;
    } catch (error) {
      this.logger.error('Error generating image:', error);
      throw new Error(`Failed to generate image: ${error.message}`);
    }
  }

  private async fetchImageBuffer(url: string): Promise<Buffer> {
    const response = await firstValueFrom(
      this.httpExtService.getBufferImage(url),
    );
    return Buffer.from(response.data);
  }

  private async saveToDisk(path: string, buffer: Buffer): Promise<void> {
    await fsPromises.writeFile(path, buffer);
  }

  private getAssetPath(filename: string): string {
    return path.join(process.cwd(), 'src', 'assets', filename);
  }

  private getImgLogo(): string {
    return path.join(process.cwd(), 'src', 'assets', 'logo.png');
  }

  private async prepareLogo(imagePathLogo: string): Promise<Buffer> {
    return await fsPromises.readFile(imagePathLogo);
  }

  private async prepareBackground(imagePath: string): Promise<Buffer> {
    const original = await fsPromises.readFile(imagePath);
    return sharp(original)
      .resize(this.width, this.height, { fit: 'cover', position: 'center' })
      .toBuffer();
  }

  private async applyBlur(image: Buffer): Promise<Buffer> {
    return sharp(image).blur(10).toBuffer();
  }

  private async composeImage(
    baseImage: Buffer,
    svgOverlay: string,
  ): Promise<Buffer> {
    const logo = await this.prepareLogo(this.getImgLogo());

    const resizedLogo = await sharp(logo).resize({ width: 400 }).toBuffer();

    return sharp(baseImage)
      .composite([
        {
          input: resizedLogo,
          top: 50,
          left: Math.floor((this.width - 400) / 2),
        },
        {
          input: Buffer.from(svgOverlay),
          top: 0,
          left: 0,
        },
      ])
      .png()
      .toBuffer();
  }

  private generateSVG(text: string, fill: string, fillFont: string): string {
    const fontSize = 80;
    const paddingX = 20;
    const paddingY = 20;
    const borderRadius = 16;
    const maxLineWidth = 20;

    const rawLines = text.split('\n');
    const lines: string[] = [];

    for (const rawLine of rawLines) {
      const words = rawLine.trim().split(' ');
      let line = '';

      for (const word of words) {
        if ((line + word).length <= maxLineWidth) {
          line += `${word} `;
        } else {
          lines.push(line.trim());
          line = `${word} `;
        }
      }
      if (line.trim()) {
        lines.push(line.trim());
      }
    }

    console.log('Lines:', lines);

    const bgHeight = fontSize + paddingY * 2;
    const totalHeight =
      lines.length * bgHeight + (lines.length - 1) * this.spacingBetweenLines;

    const yStart = (this.height - totalHeight) / 2;

    const textSvg = lines
      .map((lineText, index) => {
        const textWidthEstimate = lineText.length * (fontSize * 0.6);
        const bgWidth = textWidthEstimate + paddingX * 2;
        const x = this.width / 2 - bgWidth / 2;
        const y = yStart + index * (bgHeight + this.spacingBetweenLines);

        return `
          <g>
            <rect 
              x="${x}" 
              y="${y}" 
              width="${bgWidth}" 
              height="${bgHeight}" 
              rx="${borderRadius}" 
              ry="${borderRadius}" 
              fill="${fill}" />
            <text 
              x="50%" 
              y="${y + bgHeight / 2}" 
              text-anchor="middle"
              dominant-baseline="middle"
              font-size="${fontSize}"
              font-family="Arial, sans-serif"
              font-weight="bold"
              fill="${fillFont}">
              ${lineText}
            </text>
          </g>
        `;
      })
      .join('');

    return `
      <svg width="${this.width}" height="${this.height}" xmlns="http://www.w3.org/2000/svg">
        ${textSvg}
      </svg>
    `;
  }
}
