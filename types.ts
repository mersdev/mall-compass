export interface ParkingSession {
  id: string;
  timestamp: number;
  image?: string; // Base64 string, now optional
  manualLocation?: string; // Text input for parking number/zone
  analysis?: ParkingAnalysis;
  isAnalyzing: boolean;
}

export interface ParkingAnalysis {
  floor: 'LG' | 'G' | '1F' | 'Unknown';
  zone: string;
  nearestShops: string[];
  nearestLift: string;
  description: string;
}

export enum ViewState {
  HOME = 'HOME',
  CAMERA = 'CAMERA',
  RESULT = 'RESULT',
}