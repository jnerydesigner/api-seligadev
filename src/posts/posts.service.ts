/* eslint-disable @typescript-eslint/no-unused-vars */
import { PrismaService } from '@/database/prisma.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Post as PostPrisma } from '@prisma/client';
import { PostPrismaDTO, PostRequestDTO } from './posts.dto';
import { AwsService } from '@/aws/aws.service';
import { convertSlug } from '@/utils/slug.util';

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly awsS3Service: AwsService,
  ) {}

  async createPost(post: PostRequestDTO): Promise<PostPrisma> {
    const user = await this.prisma.user.findFirst({
      where: {
        id: post.userId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not exists');
    }

    const createSlug = convertSlug(post.title);

    const postCreated = await this.prisma.post.create({
      data: {
        ...post,
        slug: createSlug,
      },
      include: {
        user: true,
      },
    });

    return postCreated;
  }

  async updateImagePost(
    file: Express.Multer.File,
    postId: string,
  ): Promise<PostPrisma> {
    const upload = await this.awsS3Service.uploadFile(file);
    const uploadResult = {
      name: upload.name,
      url: upload.url,
    };

    console.log(uploadResult);

    const updatePost = await this.prisma.post.update({
      where: {
        id: postId,
      },
      data: {
        imageUrl: uploadResult.url,
      },
    });

    return updatePost;
  }

  async fidOne(postId: string): Promise<PostPrisma> {
    const findPost = await this.prisma.post.findFirst({
      where: {
        id: postId,
      },
      include: {
        user: true,
      },
    });

    if (!findPost) {
      throw new NotFoundException('Post not exists');
    }

    return findPost;
  }

  async updatePost(postId: string, postUpdateData: PostRequestDTO) {
    const postFind = await this.prisma.post.findFirst({
      where: {
        id: postId,
      },
    });

    if (!postFind) {
      throw new NotFoundException('Post not exists');
    }

    const post: Omit<PostPrismaDTO, 'id'> = (({ id: _, ...rest }) => rest)({
      ...postFind,
      ...postUpdateData,
      imageUrl: postUpdateData.imageUrl ?? undefined,
      title: postUpdateData.title ? postUpdateData.title : postFind.title,
      slug: postUpdateData.title
        ? convertSlug(postUpdateData.title)
        : postFind.title,
    });

    const postUpdated = await this.prisma.post.update({
      where: {
        id: postId,
      },
      data: post,
    });

    return postUpdated;
  }

  async findAll() {
    return this.prisma.post.findMany();
  }
}
