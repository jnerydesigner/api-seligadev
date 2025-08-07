import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { SetupModule } from './setup/setup.module';
import { StaticHtmlModule } from './static-html/static-html.module';
import { VideosModule } from './videos/videos.module';
import { HostingerModule } from './hostinger/hostinger.module';
import { AwsModule } from './aws/aws.module';
import { UploadModule } from './upload/upload.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
import { SocialMediasModule } from './social-medias/social-medias.module';
import { ShortsModule } from './shorts/shorts.module';
import { ThumbnailModule } from './thumbnail/thumbnail.module';
import { HttpExtModule } from './http/http-ext.module';
import { RabbitmqModule } from './rabbitmq/rabbitmq.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    DatabaseModule,
    SetupModule,
    StaticHtmlModule,
    VideosModule,
    HostingerModule,
    AwsModule,
    UploadModule,
    UsersModule,
    PostsModule,
    SocialMediasModule,
    ShortsModule,
    ThumbnailModule,
    HttpExtModule,
    RabbitmqModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
