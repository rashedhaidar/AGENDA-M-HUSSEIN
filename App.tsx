
import React, { useState, useEffect, useMemo } from 'react';
import { Layout, Calendar, PieChart, DollarSign, BookOpen, Target, ChevronDown } from 'lucide-react';
import { AppData, Activity, Goal, FinancialRecord, WritingEntry } from './types';
import { getCurrentWeek, getCurrentYear, ARABIC_MONTHS, getMonthFromWeek, getFirstWeekOfMonth } from './constants';
import WeeklySchedule from './components/WeeklySchedule';
import DomainsView from './components/DomainsView';
import EvaluationView from './components/EvaluationView';
import FinancialView from './components/FinancialView';
import GoalsView from './components/GoalsView';
import WritingsView from './components/WritingsView';

const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
};

const App: React.FC = () => {
  const [currentWeek, setCurrentWeek] = useState(getCurrentWeek());
  const [currentYear, setCurrentYear] = useState(getCurrentYear());
  const [activeTab, setActiveTab] = useState<'days' | 'domains' | 'eval' | 'finance' | 'goals' | 'writings'>('days');

  const [activities, setActivities] = useLocalStorage<Activity[]>('activities', []);
  const [goals, setGoals] = useLocalStorage<Goal[]>('goals', []);
  const [financials, setFinancials] = useLocalStorage<FinancialRecord[]>('financials', []);
  const [writings, setWritings] = useLocalStorage<WritingEntry[]>('writings', []);

  const currentMonthIdx = useMemo(() => getMonthFromWeek(currentWeek, currentYear), [currentWeek, currentYear]);

  const exportAllData = () => {
    try {
      const data: AppData = { activities, goals, financials, writings };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ProductivityHub_Backup_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Export failed", e);
      alert("حدث خطأ أثناء تصدير البيانات.");
    }
  };

  const importData = (data: AppData) => {
    try {
      // Validate structure loosely
      if (data.activities) setActivities(data.activities);
      if (data.goals) setGoals(data.goals);
      if (data.financials) setFinancials(data.financials);
      if (data.writings) setWritings(data.writings);
      
      // Forces re-render and ensures local storage sync
      setTimeout(() => {
        alert("✅ تم استيراد كافة البيانات بنجاح وبدقة عالية!");
      }, 100);
    } catch (e) {
      console.error("Import failed", e);
      alert("خطأ في معالجة الملف المستورد.");
    }
  };

  const resetAllData = () => {
    setActivities([]);
    setGoals([]);
    setFinancials([]);
    setWritings([]);
    window.localStorage.clear();
  };

  const navItems = [
    { id: 'goals', label: 'الأهداف', icon: Target },
    { id: 'writings', label: 'مدوّنات', icon: BookOpen },
    { id: 'finance', label: 'المالية', icon: DollarSign },
    { id: 'domains', label: 'المجالات', icon: Layout },
    { id: 'days', label: 'الأيام', icon: Calendar },
    { id: 'eval', label: 'التقييم', icon: PieChart },
  ] as const;

  const handleMonthChange = (monthIdx: number) => {
    const week = getFirstWeekOfMonth(monthIdx, currentYear);
    setCurrentWeek(week);
  };

  return (
    <div className="min-h-screen bg-[#0f2c28] text-gray-100 pb-24 md:pb-32 font-cairo overflow-x-hidden">
      <header className="sticky top-0 z-[100] bg-[#0f2c28]/95 backdrop-blur-xl border-b border-white/10 shadow-2xl">
        <div className="container mx-auto px-2">
          <div className="flex justify-between md:justify-center items-center gap-1 md:gap-4 py-3 overflow-x-auto no-scrollbar scroll-smooth">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`flex flex-col items-center justify-center min-w-[65px] md:min-w-[85px] px-2 py-3 rounded-2xl transition-all duration-500 shrink-0 ${
                  activeTab === item.id
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] scale-105'
                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon size={22} className="mb-1" />
                <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 mt-6 mb-8 max-w-4xl">
        <div className="bg-[#0b1b19]/80 backdrop-blur-2xl p-2 md:p-3 rounded-[2.5rem] flex items-center justify-between border border-white/10 shadow-2xl">
          <button 
            onClick={() => setCurrentWeek(prev => prev > 1 ? prev - 1 : 52)}
            className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-white/5 hover:bg-emerald-500/20 rounded-full text-emerald-400 transition-all active:scale-90 border border-white/5"
          >
            ❮
          </button>
          
          <div className="flex items-center gap-2 md:gap-4 overflow-x-auto no-scrollbar py-1">
            <div className="relative group shrink-0">
              <select 
                value={currentYear}
                onChange={(e) => setCurrentYear(Number(e.target.value))}
                className="appearance-none bg-white/5 border border-white/10 text-gray-300 px-3 md:px-5 py-2 pr-8 rounded-2xl text-[10px] md:text-xs font-black focus:outline-none focus:border-emerald-500 transition-all cursor-pointer"
              >
                {[getCurrentYear() - 1, getCurrentYear(), getCurrentYear() + 1].map(y => (
                  <option key={y} value={y} className="bg-[#0f2c28] text-white">{y}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" />
            </div>

            <div className="relative group shrink-0">
              <select 
                value={currentMonthIdx}
                onChange={(e) => handleMonthChange(Number(e.target.value))}
                className="appearance-none bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 md:px-5 py-2 pr-8 rounded-2xl text-[10px] md:text-xs font-black focus:outline-none focus:border-emerald-500 transition-all cursor-pointer"
              >
                {ARABIC_MONTHS.map((m, i) => (
                  <option key={i} value={i} className="bg-[#0f2c28] text-white">{m}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" />
            </div>

            <div className="relative group shrink-0">
              <select 
                value={currentWeek}
                onChange={(e) => setCurrentWeek(Number(e.target.value))}
                className="appearance-none bg-gradient-to-br from-emerald-500 to-teal-600 text-white px-3 md:px-5 py-2 pr-8 rounded-2xl text-[10px] md:text-xs font-black focus:outline-none shadow-lg cursor-pointer"
              >
                {Array.from({length: 52}, (_, i) => i + 1).map(w => (
                  <option key={w} value={w} className="bg-[#0f2c28] text-white">الأسبوع {w}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white pointer-events-none" />
            </div>
          </div>

          <button 
             onClick={() => setCurrentWeek(prev => prev < 52 ? prev + 1 : 1)}
             className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-white/5 hover:bg-emerald-500/20 rounded-full text-emerald-400 transition-all active:scale-90 border border-white/5"
          >
            ❯
          </button>
        </div>
      </div>

      <main className="container mx-auto px-4 md:px-6">
        {activeTab === 'days' && (
          <WeeklySchedule 
            week={currentWeek} 
            year={currentYear} 
            activities={activities} 
            setActivities={setActivities}
            goals={goals}
            setWeek={setCurrentWeek}
            setYear={setCurrentYear}
          />
        )}
        {activeTab === 'domains' && (
          <DomainsView 
            week={currentWeek} 
            year={currentYear} 
            activities={activities} 
            setActivities={setActivities}
            goals={goals}
          />
        )}
        {activeTab === 'eval' && (
          <EvaluationView 
            week={currentWeek} 
            year={currentYear} 
            activities={activities}
            writings={writings}
            financials={financials}
            onExport={exportAllData}
            onImport={importData}
            onReset={resetAllData}
          />
        )}
        {activeTab === 'finance' && (
          <FinancialView 
             week={currentWeek}
             year={currentYear}
             records={financials}
             setRecords={setFinancials}
          />
        )}
        {activeTab === 'goals' && (
          <GoalsView 
            goals={goals}
            setGoals={setGoals}
            activities={activities}
          />
        )}
        {activeTab === 'writings' && (
          <WritingsView 
            week={currentWeek}
            year={currentYear}
            writings={writings}
            setWritings={setWritings}
          />
        )}
      </main>

      <footer className="text-center mt-12 mb-8 text-gray-600 text-[10px] font-black uppercase tracking-[0.3em]">
        <p>تصميم وتطوير: محمد حسين علي فرحات</p>
      </footer>
    </div>
  );
};

export default App;
