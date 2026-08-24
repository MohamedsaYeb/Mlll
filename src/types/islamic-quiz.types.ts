export type QuizCategory = 
  | 'seerah' 
  | 'sahaba' 
  | 'quran_sciences' 
  | 'fiqh_ibadat' 
  | 'hadith_sunnah';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  level: DifficultyLevel;
  question: string;
  options: [string, string, string, string]; // Exactly 4 options
  correctOptionIndex: 0 | 1 | 2 | 3;
  explanation: string;
  sourceReference: string; // e.g. "صحيح البخاري - حديث رقم 25"
  categoryArabic?: string;
}

export interface UserQuizProgress {
  totalScore: number;
  completedQuizzesCount: number;
  correctAnswersCount: number;
  currentStreakDays: number;
  lastActiveDate: string;
  unlockedBadgeIds: string[];
  categoryProficiency: Record<QuizCategory, number>; // Percentage 0-100
}

export interface KnowledgeBadge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  requiredScore: number;
  category?: QuizCategory;
}

export interface SeerahMilestone {
  id: string;
  era: 'birth_to_prophethood' | 'meccan_era' | 'hijrah_and_madinah' | 'battles_and_treaties' | 'farewell_and_demise';
  eraArabic: string;
  yearHijriOrGregorian: string;
  title: string;
  summary: string;
  detailedText: string;
  keyLessons: string[];
  quranicAyahOrHadith?: {
    text: string;
    source: string;
  };
}

export interface DailyKnowledgeCard {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  content: string;
  type: 'seerah_story' | 'hadith_insight' | 'quran_reflection' | 'golden_rule';
  hadithOrAyah?: {
    arabicText: string;
    reference: string;
  };
  beneficialPoints: string[];
}
