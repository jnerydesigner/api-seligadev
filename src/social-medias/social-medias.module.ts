import { Module } from '@nestjs/common';
import { SocialMediasController } from './social-medias.controller';
import { SocialMediasService } from './social-medias.service';
import { PrismaService } from '@/database/prisma.service';

@Module({
  controllers: [SocialMediasController],
  providers: [SocialMediasService, PrismaService],
})
export class SocialMediasModule {}
