/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { env } from '@/common/environment';
import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import {
  AmqpConnectionManager,
  ChannelWrapper,
  connect,
} from 'amqp-connection-manager';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private connection: AmqpConnectionManager;
  private channel: ChannelWrapper;
  private logger: Logger;
  constructor() {
    this.logger = new Logger(RabbitMQService.name);
  }

  async onModuleInit() {
    this.connection = connect(['amqp://localhost:5672']);
    this.channel = this.connection.createChannel({
      json: true,
      setup: async (channel) => {
        await channel.assertQueue(env.MESSAGE_IMAGE_CREATE_QUEUE, {
          durable: true,
        });
      },
    });

    await this.channel.waitForConnect();
    this.logger.log('RabbitMQ conectado.');
  }

  async sendToQueue(queue: string, message: any) {
    this.logger.log(message);
    await this.channel.sendToQueue(
      queue,
      Buffer.from(JSON.stringify(message)),
      { persistent: true } as any,
    );
  }

  async consume(queue: string, onMessage: (msg: any) => void) {
    await this.channel.addSetup(async (channel) => {
      await channel.consume(queue, (msg) => {
        if (msg !== null) {
          const content = JSON.parse(msg.content.toString());
          onMessage(content);
          channel.ack(msg);
        }
      });
    });
  }

  async onModuleDestroy() {
    await this.channel.close();
    await this.connection.close();
  }
}
