export interface ShortsRequestDTO {
  title: string;
  url: string;
  urlThumb: string;
  titleLn: string;
}

export interface ShortsRequestMapperDTO {
  title: string;
  url: string;
  urlThumb: string;
  slug: string;
}

export interface ShortsResponseDTO {
  id: string;
  title: string;
  thumb: string;
  url: string;
  createdAt: Date;
}
