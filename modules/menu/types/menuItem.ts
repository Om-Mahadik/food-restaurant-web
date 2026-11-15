export interface MenuItem {
  _id: string;

  name: string;

  description?: string;

  price: number;

  categoryId: string;

  image?: string;

  isVeg: boolean;

  isAvailable: boolean;

  sortOrder: number;

  createdAt?: string;

  updatedAt?: string;
}

export interface CreateMenuItemPayload {
  name: string;

  description?: string;

  price: number;

  categoryId: string;

  image?: string;

  isVeg?: boolean;

  isAvailable?: boolean;

  sortOrder?: number;
}

export interface UpdateMenuItemPayload {
  name?: string;

  description?: string;

  price?: number;

  categoryId?: string;

  image?: string;

  isVeg?: boolean;

  isAvailable?: boolean;

  sortOrder?: number;
}

export interface MenuItemsResponse {
  success: boolean;

  data: MenuItem[];
}

export interface MenuItemResponse {
  success: boolean;

  message?: string;

  data: MenuItem;
}
