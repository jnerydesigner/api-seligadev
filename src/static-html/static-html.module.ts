import { Module } from '@nestjs/common';
import { StaticHtmlService } from './static-html.service';

@Module({
  providers: [StaticHtmlService],
})
export class StaticHtmlModule {}
