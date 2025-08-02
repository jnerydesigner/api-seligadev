import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { PrismaService } from '@/database/prisma.service';
import { AwsConfigService } from '@/aws/aws.config';
import { AwsService } from '@/aws/aws.service';

@Module({
  controllers: [PostsController],
  providers: [PostsService, PrismaService, AwsConfigService, AwsService],
})
export class PostsModule {}
