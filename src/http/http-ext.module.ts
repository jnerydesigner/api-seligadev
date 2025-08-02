import { Global, Module } from '@nestjs/common';
import { HttpExtService } from './http-ext.service';
import { HttpModule } from '@nestjs/axios';

@Global()
@Module({
  imports: [HttpModule],
  providers: [HttpExtService],
  exports: [HttpExtService],
})
export class HttpExtModule {}
