export interface Medicine {
  id: number;
  name: string;
  brandName?: string;
  activeIngredient: string;
  strength?: string;
  dosageForm?: string;
  manufacturer?: string;
  category?: string;
  prescriptionRequired: boolean;
  createdAt?: string;
}

export interface MedicineSearchResult {
  id: number;
  name: string;
  brandName?: string;
  activeIngredient: string;
  strength?: string;
  dosageForm?: string;
  manufacturer?: string;
  category?: string;
  prescriptionRequired: boolean;
  availablePharmaciesCount?: number;
  standardPrice?: number;
  packaging?: string;
  imageUrl?: string;
}

export interface NearbyMedicineResponse {
  medicineId: number;
  medicineName: string;
  pharmacyId: number;
  pharmacyName: string;
  address: string;
  phone: string;
  quantity: number;
  price: number;
  available: boolean;
  distanceKm: number;
}

export interface Pharmacy {
  id: number;
  pharmacyName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phoneNumber: string;
  latitude: number;
  longitude: number;
  licenseNumber?: string;
  verified: boolean;
  active: boolean;
  openingHours?: string;
}
