import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { map, Observable } from 'rxjs';
import { AxiosResponse } from 'axios';

@Injectable()
export class HttpExtService {
  constructor(private readonly httpService: HttpService) {}
  getData<T>(id: number): Observable<T> {
    return this.httpService
      .get(`https://picsum.photos/id/${id}/info`)
      .pipe(map((response: AxiosResponse) => response.data));
  }

  getBufferImage(imageUrl: string): Observable<AxiosResponse<ArrayBuffer>> {
    return this.httpService.get(imageUrl, {
      responseType: 'arraybuffer',
    });
  }
}
