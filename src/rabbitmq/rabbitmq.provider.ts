import { Provider } from '@nestjs/common';
import { Channel, connect } from 'amqplib';

export const RabbitMQChannelProvider: Provider = {
  provide: 'RABBITMQ_CHANNEL',
  useFactory: async (): Promise<Channel> => {
    const connection = await connect('amqp://localhost');
    const channel = await connection.createChannel();
    await channel.assertQueue('generate_image_queue', { durable: true });
    return channel;
  },
};
