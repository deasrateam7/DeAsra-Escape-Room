export interface Pavilion {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  themeColor: string;
  accentColor: string;
  icon: string;
  status: 'locked' | 'preview' | 'active';
  description: string;
  stations: string[];
  learningOutcomes: string[];
  durationMinutes: number;
}

export interface CarnivalMetadata {
  title: string;
  subtitle: string;
  tagline: string;
  introduction: string;
  totalPavilions: number;
  estimatedTime: string;
}

export declare const PAVILIONS_DATA: Pavilion[];
export declare const CARNIVAL_METADATA: CarnivalMetadata;
