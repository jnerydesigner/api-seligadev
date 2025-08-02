export interface PostRequestDTO {
  title: string;
  content: string;
  newsSource: string;
  newsSourceUrl: string;
  imageUrl?: string;
  userId: string;
}

export interface PostResponseDTO {
  id: string;
  title: string;
  content: string;
  newsSource: string;
  newsSourceUrl: string;
  userId: string;
  createdAt: Date;
}

export type PostPrismaDTO = {
  content?: string;
  imageUrl?: string;
  newsSource?: string;
  newsSourceUrl?: string;
};
