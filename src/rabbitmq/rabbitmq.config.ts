import { env } from '@/common/environment';
import { Transport, RmqOptions } from '@nestjs/microservices';

export const rabbitMQConfig = (
  queue = env.MESSAGE_IMAGE_SEND_S3_QUEUE,
): RmqOptions => ({
  transport: Transport.RMQ,
  options: {
    urls: ['amqp://localhost:5672'],
    queue,
    queueOptions: {
      durable: true,
    },
  },
});
