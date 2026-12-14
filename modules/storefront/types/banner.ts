export interface Banner {
  _id: string;
  image: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BannerResponse {
  success: boolean;
  message?: string;
  data: Banner[];
}

export interface SingleBannerResponse {
  success: boolean;
  message: string;
  data: Banner;
}
