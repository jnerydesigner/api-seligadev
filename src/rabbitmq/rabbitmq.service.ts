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
import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private imageCreateClient: ClientProxy;
  private imageSendS3Client: ClientProxy;
  private connection: AmqpConnectionManager;
  private channel: ChannelWrapper;
  private logger: Logger;
  constructor() {
    this.logger = new Logger(RabbitMQService.name);
    this.imageCreateClient = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: ['amqp://localhost:5672'],
        queue: env.MESSAGE_IMAGE_CREATE_QUEUE,
        queueOptions: {
          durable: true,
        },
      },
    });

    this.imageSendS3Client = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: ['amqp://localhost:5672'],
        queue: env.MESSAGE_IMAGE_SEND_S3_QUEUE,
        queueOptions: {
          durable: true,
        },
      },
    });

    this.logger.log('Cliente RabbitMQ conectado.');
  }

  async onModuleInit() {
    this.connection = connect(['amqp://localhost:5672']);
    this.channel = this.connection.createChannel({
      json: true,
      setup: async (channel) => {
        const queuesToAssert = [
          env.MESSAGE_IMAGE_CREATE_QUEUE,
          env.MESSAGE_IMAGE_SEND_S3_QUEUE,
        ];

        for (const queue of queuesToAssert) {
          await channel.assertQueue(queue, { durable: true });
          this.logger.log(`Fila '${queue}' inicializada.`);
        }
      },
    });

    await this.channel.waitForConnect();
    this.logger.log('RabbitMQ conectado.');
  }

  sendToQueue<T>(queue: string, message: T) {
    this.logger.log(`Enviando mensagem para a fila '${queue}':`, message);
    this.channel.emit(queue, message);
  }

  sendToQueueS3<T>(message: T) {
    this.logger.log(
      `Enviando mensagem para a fila '${env.MESSAGE_IMAGE_SEND_S3_QUEUE}':`,
      message,
    );
    this.imageSendS3Client.emit(env.MESSAGE_IMAGE_SEND_S3_QUEUE, message);
  }

  async consume<T>(queue: string, onMessage: (msg: T) => void) {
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
