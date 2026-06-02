import { delay } from './client';
import { mockProperties } from '../data/mockProperties';
import type { Property, PropertyCategory } from '../types';

export interface SearchFilters {
  query?: string;
  category?: PropertyCategory | 'All';
  maxPrice?: number;
  minGuests?: number;
}

/**
 * Pretend we're hitting GET /properties — instead we resolve local mock data
 * with a small artificial delay so loading states are visible in the UI.
 */
export const fetchProperties = async (): Promise<Property[]> => {
  await delay(350);
  return mockProperties;
};

export const fetchFeaturedProperties = async (): Promise<Property[]> => {
  await delay(250);
  return mockProperties.filter((p) => p.featured);
};

export const fetchPropertyById = async (id: string): Promise<Property | undefined> => {
  await delay(200);
  return mockProperties.find((p) => p.id === id);
};

export const searchProperties = async (filters: SearchFilters): Promise<Property[]> => {
  await delay(300);
  const q = filters.query?.trim().toLowerCase() ?? '';
  return mockProperties.filter((p) => {
    if (filters.category && filters.category !== 'All' && p.category !== filters.category) {
      return false;
    }
    if (typeof filters.maxPrice === 'number' && p.pricePerNight > filters.maxPrice) {
      return false;
    }
    if (typeof filters.minGuests === 'number' && p.maxGuests < filters.minGuests) {
      return false;
    }
    if (q.length > 0) {
      const haystack = `${p.name} ${p.city} ${p.country} ${p.location} ${p.category}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
};
