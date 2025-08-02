import { PrismaService } from '@/database/prisma.service';
import { Injectable } from '@nestjs/common';
import { SetupRequestDto } from './setup-request.dto';
import { Setup } from '@prisma/client';
import { SetupResponseDto } from './setup-response.dto';
import { SetupMapper } from '@/mappers/setup.mapper';
import { convertSlug } from '@/utils/slug.util';

@Injectable()
export class SetupService {
  constructor(private readonly prisma: PrismaService) {}

  async createSetup(setup: SetupRequestDto): Promise<Setup> {
    const slug = convertSlug(setup.name);
    const created = await this.prisma.setup.create({
      data: {
        name: setup.name,
        imageUrl: setup.imageUrl,
        price: setup.price,
        productUrl: setup.productUrl,
        nameFull: setup.nameFull,
        slug,
      },
    });

    return created;
  }

  async listAll(): Promise<SetupResponseDto[]> {
    return await this.prisma.setup.findMany();
  }

  async update(id: string, body: SetupRequestDto) {
    const setup = await this.prisma.setup.findFirst({
      where: {
        id,
      },
    });

    let slug: string;

    if (!setup) {
      throw new Error('Setup not find');
    }

    if (body.name !== undefined && body.name !== setup.name) {
      slug = convertSlug(body.name);
    } else {
      slug = convertSlug(setup.name);
    }

    console.log(slug);
    console.log(body.nameFull);
    const setupUpdateBody: SetupResponseDto = {
      ...setup,
      ...body,
      slug,
    };

    const setupUpdate = await this.prisma.setup.update({
      data: SetupMapper.toPersistent(setupUpdateBody),
      where: {
        id,
      },
    });

    return setupUpdate;
  }
}
