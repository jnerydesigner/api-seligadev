export interface VideoRequestDTO {
  title: string;
  content?: string;
  url: string;
}

export interface VideoResponseDTO {
  id: string;
  title: string;
  content: string;
  thumb: string;
  url: string;
  createdAt: Date;
}
