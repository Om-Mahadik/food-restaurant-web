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

// FormData is used for create/update requests.
// Keep these interfaces for the form's field structure.
export interface CreateMenuItemPayload {
  name: string;
  description?: string;
  price: number;
  categoryId: string;
  isVeg?: boolean;
  isAvailable?: boolean;
  sortOrder?: number;
}

export interface UpdateMenuItemPayload {
  name?: string;
  description?: string;
  price?: number;
  categoryId?: string;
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
