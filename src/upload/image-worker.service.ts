import { UploadService } from '@/upload/upload.service';

// import { env } from '@/common/environment';
import { Injectable, OnModuleInit } from '@nestjs/common';
// import { Channel } from 'amqplib';

@Injectable()
export class ImageWorkerService implements OnModuleInit {
  constructor(
    // @Inject('RABBITMQ_CHANNEL') private readonly channel: Channel,
    private readonly uploadService: UploadService,
  ) {}

  async onModuleInit() {
    // await this.channel.consume(env.MESSAGE_IMAGE_SEND_S3_QUEUE, async (msg) => {
    //   if (!msg) return;
    //   console.log(msg.content.toString());
    //   const data: OutPut = JSON.parse(msg.content.toString());
    //   console.log('Received message:', data);
    //   // await this.uploadService.generateImage(
    //   //   data.title,
    //   //   data.nameImage,
    //   //   data.imagePicsumId,
    //   //   data.fill,
    //   //   data.fillFont,
    //   // );
    //   // this.channel.ack(msg);
    // });
  }
}

// interface OutPut {
//   title: string;
//   nameImage: string;
//   imagePicsumId: number;
//   fill: string;
//   fillFont: string;
// }
