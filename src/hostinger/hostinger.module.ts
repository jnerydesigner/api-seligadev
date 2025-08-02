import { Module } from '@nestjs/common';
import { HostingerController } from './hostinger.controller';
import { HostingerService } from './hostinger.service';
import { PrismaService } from '@/database/prisma.service';

@Module({
  controllers: [HostingerController],
  providers: [HostingerService, PrismaService],
})
export class HostingerModule {}
