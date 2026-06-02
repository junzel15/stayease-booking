export type PropertyCategory = 'Hotels' | 'Apartments' | 'Villas' | 'Cabins';

export interface Property {
  id: string;
  name: string;
  location: string;
  city: string;
  country: string;
  pricePerNight: number;
  currency: string;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  gallery: string[];
  amenities: string[];
  category: PropertyCategory;
  beds: number;
  baths: number;
  maxGuests: number;
  description: string;
  host: string;
  featured: boolean;
}

export interface Booking {
  id: string;
  propertyId: string;
  propertyName: string;
  propertyImage: string;
  location: string;
  checkIn: string; // ISO date
  checkOut: string; // ISO date
  guests: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  nights: number;
  subtotal: number;
  serviceFee: number;
  taxes: number;
  total: number;
  createdAt: string; // ISO datetime
}

export interface User {
  id: string;
  name: string;
  email: string;
  memberSince: string; // ISO date
  avatarUrl?: string;
}

export type RootStackParamList = {
  Tabs: undefined;
  PropertyDetail: { propertyId: string };
  Booking: { propertyId: string };
};

export type HomeStackParamList = {
  Home: undefined;
  PropertyDetail: { propertyId: string };
  Booking: { propertyId: string };
};

export type SearchStackParamList = {
  Search: undefined;
  PropertyDetail: { propertyId: string };
  Booking: { propertyId: string };
};

export type TabParamList = {
  HomeTab: undefined;
  SearchTab: undefined;
  BookingsTab: { justBooked?: boolean } | undefined;
  ProfileTab: undefined;
};
