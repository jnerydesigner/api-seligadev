import { Module } from '@nestjs/common';
import { ShortsController } from './shorts.controller';

import { PrismaService } from '@/database/prisma.service';
import { ShortsService } from './shorts.service';
import { UploadService } from '@/upload/upload.service';
import { AwsService } from '@/aws/aws.service';
import { AwsConfigService } from '@/aws/aws.config';
import { HttpExtService } from '@/http/http-ext.service';
import { HttpModule } from '@nestjs/axios';
import { RabbitMQChannelProvider } from '@/rabbitmq/rabbitmq.provider';

@Module({
  imports: [HttpModule],
  controllers: [ShortsController],
  providers: [
    ShortsService,
    PrismaService,
    UploadService,
    AwsService,
    AwsConfigService,
    HttpExtService,
    RabbitMQChannelProvider,
  ],
})
export class ShortsModule {}
