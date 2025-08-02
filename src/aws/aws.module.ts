import { Module } from '@nestjs/common';
import { AwsController } from './aws.controller';
import { AwsConfigService } from './aws.config';
import { AwsService } from './aws.service';

@Module({
  controllers: [AwsController],
  providers: [AwsConfigService, AwsService],
})
export class AwsModule {}
