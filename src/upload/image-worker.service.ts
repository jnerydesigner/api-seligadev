import { UploadService } from '@/upload/upload.service';
/* eslint-disable @typescript-eslint/no-misused-promises */

import { env } from '@/common/environment';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { Channel } from 'amqplib';

@Injectable()
export class ImageWorkerService implements OnModuleInit {
  constructor(
    @Inject('RABBITMQ_CHANNEL') private readonly channel: Channel,
    private readonly uploadService: UploadService,
  ) {}

  async onModuleInit() {
    await this.channel.consume(env.MESSAGE_IMAGE_CREATE_QUEUE, async (msg) => {
      if (!msg) return;

      console.log(msg);

      const data: OutPut = JSON.parse(msg.content.toString());

      await this.uploadService.generateImage(
        data.title,
        data.nameImage,
        data.imagePicsumId,
      );

      this.channel.ack(msg);
    });
  }
}

interface OutPut {
  title: string;
  nameImage: string;
  imagePicsumId: number;
}
