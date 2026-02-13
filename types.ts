export type DomainType = 'مهني' | 'علمي' | 'صحي' | 'عائلي' | 'اجتماعي' | 'مالي' | 'شخصي' | 'روحي';

export interface Activity {
  id: string;
  title: string;
  description?: string;
  domain: DomainType;
  targetCount: number;
  week: number;
  year: number;
  assignedDays: number[]; // 0=Monday, 1=Tuesday ... 6=Sunday
  completedDates: string[]; // ISO date strings 'YYYY-MM-DD'
  startTime?: string; // HH:mm format
  goalId?: string; // Linked strategic goal
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  domain: DomainType;
  progress: number; // 0-100
  deadline?: string;
  subTasks: { id: string; title: string; completed: boolean }[];
}

export interface FinancialRecord {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string; // e.g., 'Groceries', 'Salary'
  date: string;
  description?: string;
  week: number;
  year: number;
}

export interface WritingEntry {
  id: string;
  date: string; // YYYY-MM-DD
  blessings: string[];
  freeWriting: string;
  decisions: string[];
  positives: string[]; // Captured for evaluation
  week: number;
  year: number;
}

export interface AppData {
  activities: Activity[];
  goals: Goal[];
  financials: FinancialRecord[];
  writings: WritingEntry[];
}

export const DOMAINS: { id: DomainType; color: string; icon: string }[] = [
  { id: 'مهني', color: 'text-blue-400', icon: 'briefcase' },
  { id: 'علمي', color: 'text-yellow-400', icon: 'book' },
  { id: 'صحي', color: 'text-green-400', icon: 'heart' },
  { id: 'عائلي', color: 'text-red-400', icon: 'home' },
  { id: 'اجتماعي', color: 'text-orange-400', icon: 'users' },
  { id: 'مالي', color: 'text-emerald-400', icon: 'dollar-sign' },
  { id: 'شخصي', color: 'text-purple-400', icon: 'user' },
  { id: 'روحي', color: 'text-cyan-400', icon: 'sun' },
];

export const DAYS_OF_WEEK = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];