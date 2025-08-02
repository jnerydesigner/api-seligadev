import { AwsService } from '@/aws/aws.service';
import { PrismaService } from '@/database/prisma.service';
import { Inject, Injectable } from '@nestjs/common';
import * as sharp from 'sharp';
import * as path from 'path';

import { promises as fsPromises } from 'fs';
import { HttpExtService } from '@/http/http-ext.service';
import { firstValueFrom } from 'rxjs';
import { LorenPicsumDto } from './lorem-picsum.dto';

import { Channel } from 'amqplib';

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

  constructor(
    private readonly awsS3Service: AwsService,
    private readonly prisma: PrismaService,
    private readonly httpExtService: HttpExtService,
    @Inject('RABBITMQ_CHANNEL') private readonly channel: Channel,
  ) {}

  sendToQueue(queue: string, data: any) {
    this.channel.sendToQueue(queue, Buffer.from(JSON.stringify(data)), {
      persistent: true,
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

  async generateImage(
    title: string,
    nameImage: string,
    idImage = 1,
  ): Promise<Buffer> {
    const imageInfo = await firstValueFrom(
      this.httpExtService.getData<LorenPicsumDto>(idImage),
    );

    const imageBuffer = await this.fetchImageBuffer(imageInfo.download_url);
    const baseImagePath = this.getAssetPath('img.jpg');

    const logo = await this.prepareLogo(this.getImgLogo());

    console.log(logo);

    await this.saveToDisk(baseImagePath, imageBuffer);

    const resizedImage = await this.prepareBackground(baseImagePath);
    const blurredImage = await this.applyBlur(resizedImage);
    const svgOverlay = this.generateSVG(title);

    const finalImage = await this.composeImage(blurredImage, svgOverlay);
    const outputImagePath = this.getAssetPath(`${nameImage}.png`);

    await this.saveToDisk(outputImagePath, finalImage);

    return finalImage;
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

  private generateSVG(text: string): string {
    const fontSize = 80;
    const paddingX = 20;
    const paddingY = 20;
    const borderRadius = 16;
    const maxLineWidth = 20;

    const words = text.split(' ');
    const lines: string[] = [];
    let line = '';

    for (const word of words) {
      if ((line + word).length <= maxLineWidth) {
        line += `${word} `;
      } else {
        lines.push(line.trim());
        line = `${word} `;
      }
    }
    lines.push(line.trim());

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
              fill="black" />
            <text 
              x="50%" 
              y="${y + bgHeight / 2}" 
              text-anchor="middle"
              dominant-baseline="middle"
              font-size="${fontSize}"
              font-family="Arial, sans-serif"
              font-weight="bold"
              fill="white">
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
