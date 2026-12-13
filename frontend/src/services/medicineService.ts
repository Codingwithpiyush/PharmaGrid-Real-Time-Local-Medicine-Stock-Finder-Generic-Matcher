import { apiClient } from './api';
import type { Medicine, MedicineSearchResult, NearbyMedicineResponse, Pharmacy } from '../types/medicine';

export const medicineService = {
  // Fetch all medicines
  async getAllMedicines(): Promise<Medicine[]> {
    return apiClient<Medicine[]>('/api/medicines', {
      method: 'GET',
    });
  },

  // Comprehensive multi-field search
  async searchMedicines(params: {
    query?: string;
    name?: string;
    dosageForm?: string;
    category?: string;
  }): Promise<MedicineSearchResult[]> {
    return apiClient<MedicineSearchResult[]>('/api/medicines/search', {
      method: 'GET',
      params,
    });
  },

  // Search by name (legacy backward-compatible)
  async searchByName(name: string): Promise<Medicine[]> {
    return apiClient<Medicine[]>('/api/medicines/search', {
      method: 'GET',
      params: { name },
    });
  },

  // Search by active ingredient
  async searchByGeneric(ingredient: string): Promise<Medicine[]> {
    return apiClient<Medicine[]>('/api/medicines/generic', {
      method: 'GET',
      params: { ingredient },
    });
  },

  // Medicine nearby pharmacy availability
  async getNearbyStock(
    medicineId: number,
    latitude: number = 12.9784,
    longitude: number = 77.6408,
    radiusKm: number = 5
  ): Promise<NearbyMedicineResponse[]> {
    return apiClient<NearbyMedicineResponse[]>(`/api/medicines/${medicineId}/nearby`, {
      method: 'GET',
      params: { latitude, longitude, radiusKm },
    });
  },

  // Get active pharmacies
  async getActivePharmacies(): Promise<Pharmacy[]> {
    return apiClient<Pharmacy[]>('/api/pharmacies', {
      method: 'GET',
    });
  },

  // Generic alternative matching
  async getGenericMatches(medicineId: number): Promise<any[]> {
    return apiClient<any[]>(`/api/generic-medicines/match/${medicineId}`, {
      method: 'GET',
    });
  },

  // Live product counts per therapeutic category
  async getCategoryCounts(): Promise<Record<string, number>> {
    return apiClient<Record<string, number>>('/api/medicines/category-counts', {
      method: 'GET',
    });
  },
};
