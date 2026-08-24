export type NuskType = 'umrah' | 'hajj_tamattu' | 'hajj_qiran' | 'hajj_ifrad';

export type RitualStage = 
  | 'ihram' 
  | 'tawaf' 
  | 'sai' 
  | 'tahallul' 
  | 'mina_tarwiyah' 
  | 'arafah' 
  | 'muzdalifah' 
  | 'ramy_aqabah' 
  | 'nahr' 
  | 'tawaf_ifadah' 
  | 'tashreeq_days' 
  | 'tawaf_wada';

export interface AuthenticDua {
  title: string;
  arabicText: string;
  reference: string;
  transliteration?: string;
  repetitions?: number;
  note?: string;
}

export interface RitualStep {
  id: string;
  nusk: NuskType[];
  stage: RitualStage;
  dayNumber?: number; // 8, 9, 10, 11, 12, 13
  dayNameArabic?: string;
  title: string;
  summary: string;
  ruling: 'ركن' | 'واجب' | 'سنة مستحبة';
  detailedSteps: string[];
  authenticDuas: AuthenticDua[];
  commonMistakes: string[];
  practicalTips: string[];
}

export interface TawafSessionState {
  currentLap: number; // 1 to 7
  isCompleted: boolean;
  startTime: number;
  elapsedSeconds: number;
  isScreenLocked: boolean;
  historyLaps: { lap: number; timestamp: number }[];
}

export interface SaiSessionState {
  currentLap: number; // 1 to 7
  fromLocation: 'الصفا' | 'المروة';
  toLocation: 'المروة' | 'الصفا';
  isCompleted: boolean;
  startTime: number;
  elapsedSeconds: number;
  isScreenLocked: boolean;
  historyLaps: { lap: number; from: string; to: string; timestamp: number }[];
}

export interface HajjChecklistItem {
  id: string;
  category: 'documents' | 'ihram_clothes' | 'medical' | 'electronics' | 'spiritual';
  title: string;
  description?: string;
  checked: boolean;
  isCrucial: boolean;
}

export interface CommonMistakeItem {
  id: string;
  category: 'ihram' | 'tawaf' | 'sai' | 'arafah' | 'muzdalifah' | 'ramy' | 'general';
  mistakeTitle: string;
  mistakeDescription: string;
  correction: string;
  evidence: string;
}
