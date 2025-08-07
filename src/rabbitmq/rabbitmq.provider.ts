import { env } from '@/common/environment';
import { Provider } from '@nestjs/common';
import { Channel, connect } from 'amqplib';

export const RabbitMQChannelProvider: Provider = {
  provide: 'RABBITMQ_CHANNEL',
  useFactory: async (): Promise<Channel> => {
    const connection = await connect('amqp://localhost');
    const channelImage = await connection.createChannel();
    await channelImage.assertQueue(env.MESSAGE_IMAGE_SEND_S3_QUEUE, {
      durable: true,
    });
    return channelImage;
  },
};
