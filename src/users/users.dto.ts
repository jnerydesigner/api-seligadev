export interface UserRequestDTO {
  name: string;
  email: string;
  avatarUrl: string;
}

export interface UserResponseDTO {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  createdAt: Date;
}
