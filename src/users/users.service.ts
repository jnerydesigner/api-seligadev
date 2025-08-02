import { PrismaService } from '@/database/prisma.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRequestDTO } from './users.dto';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(user: UserRequestDTO): Promise<User> {
    const userCreated = await this.prisma.user.create({
      data: user,
    });

    return userCreated;
  }

  async findAll() {
    return this.prisma.user.findMany({
      include: {
        socialMedias: true,
      },
    });
  }

  async findOne(userId: string): Promise<User> {
    const findUser = await this.prisma.user.findFirst({
      where: {
        id: userId,
      },
      include: {
        socialMedias: true,
      },
    });

    if (!findUser) {
      throw new NotFoundException('User Not Found');
    }

    return findUser;
  }
}
