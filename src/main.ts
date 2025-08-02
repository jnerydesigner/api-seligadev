import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { engine } from 'express-handlebars';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = new ConfigService();
  const logger = new Logger();
  const PORT = config.get<number>('SERVER_PORT', 3000);
  app.enableCors({
    origin: '*',
  });

  app.engine(
    'hbs',
    engine({
      extname: '.hbs',
      layoutsDir: join(process.cwd(), 'src', 'views', 'layouts'),
      defaultLayout: 'layout', // layout.hbs
      partialsDir: join(process.cwd(), 'src', 'views', 'partials'),
      helpers: {
        year: () => new Date().getFullYear(),
      },
    }),
  );
  await app.listen(PORT, () => {
    logger.log(`Server running in port: ${PORT}`);
  });
}
bootstrap();
