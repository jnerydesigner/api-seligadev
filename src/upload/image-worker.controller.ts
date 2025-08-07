import { Controller } from '@nestjs/common';
import { EventPattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { UploadService } from '@/upload/upload.service';
import { env } from '@/common/environment';

interface OutPut {
  title: string;
  nameImage: string;
  imagePicsumId: number;
  fill: string;
  fillFont: string;
}

@Controller()
export class ImageWorkerController {
  constructor(private readonly uploadService: UploadService) {}

  @EventPattern(env.MESSAGE_IMAGE_SEND_S3_QUEUE)
  async handleMessage(@Payload() data: OutPut, @Ctx() context: RmqContext) {
    const channel = context.getChannelRef();
    const message = context.getMessage();

    try {
      const image = await this.uploadService.generateImage(
        data.title,
        data.nameImage,
        data.imagePicsumId,
        data.fill,
        data.fillFont,
      );

      await this.uploadService.uploadImageS3(image, data.title);

      console.log('Image generated successfully:', image);

      channel.ack(message);
    } catch (error) {
      console.error('Error processing image:', error);
      channel.nack(message, false, false);
    }
  }
}
