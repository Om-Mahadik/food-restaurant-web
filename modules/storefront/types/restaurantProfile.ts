export interface DayHours {
  open: string;
  close: string;
  isClosed: boolean;
}

export interface RestaurantProfile {
  _id?: string;
  description: string;
  photos: string[];

  contact: {
    phone: string;
    email: string;
    whatsapp: string;
  };

  location: {
    address: string;
    googleMapsUrl: string;
  };

  socialLinks: {
    instagram: string;
    facebook: string;
    youtube: string;
    website: string;
  };

  openingHours: {
    monday: DayHours;
    tuesday: DayHours;
    wednesday: DayHours;
    thursday: DayHours;
    friday: DayHours;
    saturday: DayHours;
    sunday: DayHours;
  };
}

export interface UpdateRestaurantProfilePayload {
  description?: string;
  contact?: Partial<RestaurantProfile["contact"]>;
  location?: Partial<RestaurantProfile["location"]>;
  socialLinks?: Partial<RestaurantProfile["socialLinks"]>;
  openingHours?: Partial<RestaurantProfile["openingHours"]>;
}

export interface RestaurantProfileResponse {
  success: boolean;
  message?: string;
  data: RestaurantProfile;
}
