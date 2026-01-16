
export enum ScanMode {
  DOCUMENT = 'DOCUMENT',
  RECEIPT = 'RECEIPT',
  BUSINESS_CARD = 'BUSINESS_CARD',
  NOTE = 'NOTE'
}

export interface ScannedPage {
  id: string;
  originalImage: string;
  processedImage: string;
  ocrText?: string;
  timestamp: number;
}

export interface Document {
  id: string;
  name: string;
  pages: ScannedPage[];
  createdAt: number;
  passwordProtected: boolean;
  password?: string;
}

export interface ProcessingSettings {
  brightness: number;
  contrast: number;
  noiseReduction: boolean;
  mode: ScanMode;
}
