import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { AwsConfigService } from '@/aws/aws.config';
import { AwsService } from '@/aws/aws.service';
import { PrismaService } from '@/database/prisma.service';

import { HttpExtModule } from '@/http/http-ext.module';
import { RabbitmqModule } from '@/rabbitmq/rabbitmq.module';
import { RabbitMQChannelProvider } from '@/rabbitmq/rabbitmq.provider';
import { ImageWorkerService } from './image-worker.service';

@Module({
  imports: [HttpExtModule, RabbitmqModule],
  controllers: [UploadController],
  providers: [
    UploadService,
    AwsConfigService,
    AwsService,
    PrismaService,
    RabbitMQChannelProvider,
    ImageWorkerService,
  ],
})
export class UploadModule {}
