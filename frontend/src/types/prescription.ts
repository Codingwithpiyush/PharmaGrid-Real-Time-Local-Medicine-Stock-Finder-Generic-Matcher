export interface PrescriptionItem {
  id: number;
  medicineName: string;
  activeIngredient: string;
  dosage: string;
  duration: string;
  quantity: number;
  confidenceScore: number;
  genericSubstituteAvailable: boolean;
  genericSubstituteName?: string;
  genericSavings?: string;
  estimatedPrice: number;
  inStockNearby: boolean;
}

export interface PrescriptionData {
  id: number;
  fileName: string;
  fileType: string;
  fileSize?: number;
  fileSizeFormatted: string;
  pagesDetected: number;
  status: string;
  doctorName?: string;
  patientName?: string;
  uploadedAt?: string;
  items: PrescriptionItem[];
  notes?: string;
  previewUrl?: string;
}
