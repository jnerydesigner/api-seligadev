import { Global, Module } from '@nestjs/common';
import { RabbitmqProducerService } from './rabbitmq-producer.service';

@Global()
@Module({
  providers: [RabbitmqProducerService],
  exports: [RabbitmqProducerService],
})
export class RabbitmqModule {}
