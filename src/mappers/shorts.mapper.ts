import { ShortsRequestDTO } from '@/shorts/shorts.dto';
import { convertSlug } from '@/utils/slug.util';
import { Shorts } from '@prisma/client';

export class ShortsMapper {
  static toPersistent(
    shortInput: ShortsRequestDTO,
    shortUrlThumb: string,
  ): ShortsInputType {
    return {
      slug: convertSlug(shortInput.title),
      thumb: shortUrlThumb,
      title: shortInput.title,
      url: shortInput.url,
    };
  }

  static toResponse(short: Shorts): ShortsOutputType {
    return {
      id: short.id,
      title: short.title,
      url: short.url,
      thumb: short.thumb,
      slug: short.slug,
      createdAt: short.createdAt,
    };
  }
}

export type ShortsInputType = {
  title: string;
  slug: string;
  url: string;
  thumb: string;
};

export type ShortsOutputType = {
  id: string;
  title: string;
  slug: string;
  url: string;
  thumb: string;
  createdAt: Date;
};
