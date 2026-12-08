export type DiscountType = "percentage" | "flat";

export interface Promotion {
  _id: string;
  title: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
  banner: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PromotionPayload {
  title: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
  isActive?: boolean;
}

export interface PromotionResponse {
  success: boolean;
  message: string;
  data: Promotion | Promotion[];
}
