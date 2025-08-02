import { FileInterceptor } from '@nestjs/platform-express';
import { PostRequestDTO } from './posts.dto';
import { PostsService } from './posts.service';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  createPost(@Body() post: PostRequestDTO) {
    return this.postsService.createPost(post);
  }

  @Patch('file/:idPost')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Param('idPost') idPost: string,
  ) {
    return await this.postsService.updateImagePost(file, idPost);
  }

  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  @Get('/:postId')
  findOne(@Param('postId') postId: string) {
    return this.postsService.fidOne(postId);
  }

  @Patch('/:postId')
  updateOne(@Param('postId') postId: string, @Body() post: PostRequestDTO) {
    return this.postsService.updatePost(postId, post);
  }
}
