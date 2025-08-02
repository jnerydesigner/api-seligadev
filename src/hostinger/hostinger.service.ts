import { PrismaService } from '@/database/prisma.service';
import { Injectable } from '@nestjs/common';
import { HostingerRequestPlan } from './hostinger.dto';

@Injectable()
export class HostingerService {
  constructor(private readonly prisma: PrismaService) {}

  async createPlan(body: HostingerRequestPlan) {
    const planCreated = await this.prisma.hostinger.create({
      data: {
        ...body,
        description: body.description,
        discountSubDescription: body.discountSubDescription,
      },
    });

    return planCreated;
  }
}
