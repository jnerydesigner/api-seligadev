import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory } from '@nestjs/microservices';
import { rabbitMQConfig } from './rabbitmq.config';

@Injectable()
export class RabbitmqProducerService implements OnModuleInit, OnModuleDestroy {
  private client: ClientProxy;

  constructor() {
    this.client = ClientProxyFactory.create(rabbitMQConfig());
  }

  async onModuleInit() {
    await this.client.connect();
  }

  async onModuleDestroy() {
    await this.client.close();
  }

  emit<TInput = any>(pattern: string, data: TInput) {
    console.log('Emitting to pattern:', pattern, 'with data:', data);
    return this.client.emit(pattern, data);
  }
}
