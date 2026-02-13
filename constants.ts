import { format, getISOWeek, getYear, startOfWeek, addDays, startOfMonth } from 'date-fns';
import { ar } from 'date-fns/locale';

export const getCurrentWeek = () => getISOWeek(new Date());
export const getCurrentYear = () => getYear(new Date());

export const ARABIC_MONTHS = [
  "كانون الثاني", 
  "شباط", 
  "آذار", 
  "نيسان", 
  "أيار", 
  "حزيران",
  "تموز", 
  "آب", 
  "أيلول", 
  "تشرين الأول", 
  "تشرين الثاني", 
  "كانون الأول"
];

export const getWeekDateRange = (week: number, year: number) => {
  // ISO Week calculation logic
  const simpleDate = new Date(year, 0, 1 + (week - 1) * 7); 
  const start = startOfWeek(simpleDate, { weekStartsOn: 1 }); // Changed to 1 (Monday)
  
  const days = [];
  for (let i = 0; i < 7; i++) {
    days.push(addDays(start, i));
  }
  return days;
};

export const getMonthFromWeek = (week: number, year: number) => {
  const date = new Date(year, 0, 1 + (week - 1) * 7);
  return date.getMonth(); // 0-indexed
};

export const getFirstWeekOfMonth = (month: number, year: number) => {
  const date = startOfMonth(new Date(year, month, 1));
  return getISOWeek(date);
};

export const formatDateArabic = (date: Date) => {
  const d = date.getDate();
  const m = ARABIC_MONTHS[date.getMonth()];
  const y = date.getFullYear();
  return `${d} ${m} ${y}`;
};

export const formatDayMonthArabic = (date: Date) => {
  const d = date.getDate();
  const m = ARABIC_MONTHS[date.getMonth()];
  return `${d} ${m}`;
};

export const getDayName = (date: Date) => {
  return format(date, 'EEEE', { locale: ar });
};

export const generateId = () => Math.random().toString(36).substr(2, 9);