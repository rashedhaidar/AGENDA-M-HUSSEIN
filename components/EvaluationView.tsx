import React, { useRef, useState, useMemo } from 'react';
import { Activity, WritingEntry, FinancialRecord, DOMAINS, AppData, DomainType } from '../types';
import { 
  X, LayoutList, CalendarDays, Filter, Globe, Zap, 
  AlertTriangle, Database, FileUp, FileDown, RotateCcw, 
  ClipboardPaste, BookOpen, Heart, Sparkles, 
  MessageCircle, Gem, Rocket, Trophy, ShieldCheck, 
  TrendingUp, Star, Target, ArrowLeftRight, CheckCircle2, ListChecks
} from 'lucide-react';
import { getMonthFromWeek, ARABIC_MONTHS, formatDayMonthArabic, getDayName } from '../constants';
import { parseISO } from 'date-fns';

interface Props {
  week: number;
  year: number;
  activities: Activity[];
  writings: WritingEntry[];
  financials: FinancialRecord[];
  onExport: () => void;
  onImport: (data: AppData) => void;
  onReset: () => void;
}

type FilterType = 'week' | 'month' | 'all';

const EvaluationView: React.FC<Props> = ({ week, year, activities, writings, financials, onExport, onImport, onReset }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isLegacyModalOpen, setIsLegacyModalOpen] = useState(false);
  const [legacyDataRaw, setLegacyDataRaw] = useState('');
  const [timeFilter, setTimeFilter] = useState<FilterType>('week');
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  
  const currentMonthIdx = useMemo(() => getMonthFromWeek(week, year), [week, year]);

  const filteredData = useMemo(() => {
    let acts = activities;
    let wrts = [...writings];

    if (timeFilter === 'week') {
      acts = activities.filter(a => a.week === week && a.year === year);
      wrts = writings.filter(w => w.week === week && w.year === year);
    } else if (timeFilter === 'month') {
      acts = activities.filter(a => a.year === year && getMonthFromWeek(a.week, a.year) === currentMonthIdx);
      wrts = writings.filter(w => {
        const d = parseISO(w.date);
        return d.getFullYear() === year && d.getMonth() === currentMonthIdx;
      });
    }

    return { 
      acts, 
      wrts: wrts.sort((a, b) => a.date.localeCompare(b.date))
    };
  }, [activities, writings, timeFilter, week, year, currentMonthIdx]);

  const blessingsWrts = useMemo(() => filteredData.wrts.filter(w => w.blessings.some(b => b && b.trim() !== '')), [filteredData.wrts]);
  const decisionsWrts = useMemo(() => filteredData.wrts.filter(w => w.decisions.some(d => d && d.trim() !== '')), [filteredData.wrts]);
  const positivesWrts = useMemo(() => filteredData.wrts.filter(w => w.positives.some(p => p && p.trim() !== '')), [filteredData.wrts]);

  const domainStats = useMemo(() => {
    return DOMAINS.map(d => {
      const acts = filteredData.acts.filter(a => a.domain === d.id);
      let planned = 0;
      let executed = 0;
      
      acts.forEach(a => {
        planned += a.assignedDays.length;
        executed += a.completedDates.length;
      });

      return {
        ...d,
        planned,
        executed,
        percentage: planned === 0 ? 0 : Math.round((executed / planned) * 100),
        activities: acts
      };
    });
  }, [filteredData.acts]);

  const summaryStats = useMemo(() => {
    let totalPlanned = 0, totalExecuted = 0;
    domainStats.forEach(s => { 
      totalPlanned += s.planned; 
      totalExecuted += s.executed; 
    });
    const percentage = totalPlanned === 0 ? 0 : Math.round((totalExecuted / totalPlanned) * 100);
    return { totalPlanned, totalExecuted, percentage };
  }, [domainStats]);

  const handleDomainClick = (id: string) => {
    setSelectedDomain(id === selectedDomain ? null : id);
    if (id !== selectedDomain) {
      setTimeout(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  };

  const handleLegacyMigration = () => {
    try {
      const raw = JSON.parse(legacyDataRaw);
      onImport(raw);
      setIsLegacyModalOpen(false);
      alert("تم استيراد البيانات بنجاح");
    } catch (e) { alert("خطأ في تحليل النص المستورد."); }
  };

  const periodLabel = timeFilter === 'week' ? `(للأسبوع ${week})` : timeFilter === 'month' ? `(لشهر ${ARABIC_MONTHS[currentMonthIdx]})` : '(السجل الكامل)';

  return (
    <div className="space-y-16 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      
      {/* 🏆 Analytics Master Dashboard Hero */}
      <div className="relative mx-2">
        <div className="absolute -inset-4 bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-blue-500/20 rounded-[4rem] blur-3xl opacity-50"></div>
        <div className="relative bg-[#0d1b1a]/80 backdrop-blur-3xl p-10 md:p-16 rounded-[3.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
          
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
            <div className="text-center lg:text-right space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/10 text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">
                <ShieldCheck size={14} /> لوحة التحكم التحليلية
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-white leading-tight">
                مركز <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-blue-400">الإنجاز</span>
              </h1>
              <p className="text-gray-400 font-medium max-w-lg">مرحبًا بك في مساحة التقييم الخاصة بك. هنا تتحول الأرقام إلى رؤى والخطوات إلى مسار نجاح.</p>
            </div>
            
            <div className="flex flex-col items-center gap-8">
               <div className="flex flex-col md:flex-row gap-4 items-center">
                  {/* المخطط الإجمالي */}
                  <div className="relative bg-black/40 px-6 py-5 rounded-[2rem] border border-white/5 shadow-xl flex flex-col items-center min-w-[120px]">
                    <ListChecks size={20} className="text-blue-400 mb-2" />
                    <span className="text-[8px] text-gray-500 font-black uppercase tracking-widest">المخطط الإجمالي</span>
                    <span className="text-2xl font-black text-white font-mono">{summaryStats.totalPlanned}</span>
                  </div>

                  {/* المنفذ الإجمالي */}
                  <div className="relative bg-black/40 px-6 py-5 rounded-[2rem] border border-white/5 shadow-xl flex flex-col items-center min-w-[120px]">
                    <CheckCircle2 size={20} className="text-teal-400 mb-2" />
                    <span className="text-[8px] text-gray-500 font-black uppercase tracking-widest">المنفذ الإجمالي</span>
                    <span className="text-2xl font-black text-emerald-400 font-mono">{summaryStats.totalExecuted}</span>
                  </div>

                  {/* معدل الإنجاز */}
                  <div className="relative group">
                    <div className="absolute -inset-2 bg-emerald-500/20 rounded-[2.5rem] blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
                    <div className="relative bg-black/60 px-10 py-8 rounded-[2.5rem] border border-emerald-500/20 shadow-2xl flex flex-col items-center min-w-[180px]">
                      <Trophy size={32} className="text-yellow-500 mb-3" />
                      <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">معدل الإنجاز</span>
                      <span className="text-5xl font-black text-emerald-400 font-mono">{summaryStats.percentage}%</span>
                    </div>
                  </div>
               </div>
               
               <div className="bg-[#0b1615]/90 backdrop-blur-2xl p-2 rounded-full border border-white/10 flex items-center gap-1 shadow-2xl">
                 {[ 
                   { id: 'week', label: 'الأسبوع', icon: CalendarDays }, 
                   { id: 'month', label: `شهر ${ARABIC_MONTHS[currentMonthIdx]}`, icon: Filter }, 
                   { id: 'all', label: 'السجل الكامل', icon: Globe } 
                 ].map((f) => (
                   <button 
                     key={f.id} 
                     onClick={() => setTimeFilter(f.id as FilterType)} 
                     className={`flex items-center gap-2 px-6 py-4 rounded-full text-[10px] font-black transition-all duration-500 ${timeFilter === f.id ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-[0_10px_20px_rgba(16,185,129,0.3)] scale-110' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
                   >
                     <f.icon size={16} />
                     <span>{f.label}</span>
                   </button>
                 ))}
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* 🚀 Domain Performance Matrix */}
      <div className="space-y-8 px-2">
         <div className="flex items-center justify-between px-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-yellow-400/10 rounded-xl flex items-center justify-center text-yellow-400 border border-yellow-400/20"><Zap size={20} /></div>
              <h2 className="text-2xl font-black text-white uppercase tracking-wider">مصفوفة أداء المجالات</h2>
            </div>
            <div className="text-[10px] font-black text-emerald-500 bg-emerald-500/5 px-4 py-2 rounded-full border border-emerald-500/10 uppercase tracking-widest">تحليل دقيق</div>
         </div>
         
         <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {domainStats.map(stat => (
              <button 
                key={stat.id} 
                onClick={() => handleDomainClick(stat.id)}
                className={`group relative p-8 rounded-[3rem] border transition-all duration-700 flex flex-col items-center gap-6 overflow-hidden ${selectedDomain === stat.id ? 'bg-emerald-500/10 border-emerald-500/50 scale-105 shadow-[0_20px_40px_rgba(16,185,129,0.2)]' : 'bg-black/40 border-white/5 hover:border-white/20 hover:bg-black/60'}`}
              >
                <div className={`absolute -top-10 -right-10 w-24 h-24 blur-3xl rounded-full opacity-20 ${stat.color.replace('text-', 'bg-')}`}></div>
                <div className={`text-[11px] font-black uppercase tracking-[0.3em] ${stat.color}`}>{stat.id}</div>
                <div className="relative">
                  <span className="text-4xl font-black text-white font-mono">{stat.percentage}%</span>
                  <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-white/10 rounded-full overflow-hidden">
                    <div className={`h-full ${stat.color.replace('text-', 'bg-')} transition-all duration-1000`} style={{ width: `${stat.percentage}%` }}></div>
                  </div>
                </div>
                <div className="flex justify-between w-full text-[9px] font-bold text-gray-500 border-t border-white/5 pt-4">
                   <div className="flex flex-col items-center">
                     <span>{stat.executed}</span>
                     <span className="opacity-50">نُفذ</span>
                   </div>
                   <div className="w-px h-6 bg-white/5"></div>
                   <div className="flex flex-col items-center">
                     <span>{stat.planned}</span>
                     <span className="opacity-50">خُطط</span>
                   </div>
                </div>
              </button>
            ))}
         </div>
      </div>

      {/* 📊 Detailed Domain Analysis */}
      {selectedDomain && (
        <div ref={detailRef} className="mx-2 bg-[#0b1b19]/90 backdrop-blur-3xl rounded-[3.5rem] border border-emerald-500/20 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-700 scroll-mt-32">
           <div className="p-10 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 to-transparent">
              <div className="flex items-center gap-6">
                 <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 shadow-2xl border border-emerald-500/30"><Target size={32}/></div>
                 <div className="text-right">
                    <h3 className="text-3xl font-black text-white">تفاصيل مجال {selectedDomain}</h3>
                    <p className="text-[10px] text-emerald-500/60 font-black uppercase tracking-widest mt-2">مراجعة أداء الأنشطة الفردية</p>
                 </div>
              </div>
              <button onClick={() => setSelectedDomain(null)} className="w-12 h-12 flex items-center justify-center bg-white/5 rounded-2xl hover:bg-red-500/10 text-white/30 hover:text-red-500 transition-all border border-white/5"><X size={24}/></button>
           </div>
           <div className="overflow-x-auto">
              <table className="w-full text-right" dir="rtl">
                 <thead>
                    <tr className="bg-black/60 text-[10px] font-black text-gray-500 uppercase tracking-widest border-b border-white/5">
                       <th className="px-12 py-8 text-right">النشاط التنفيذي</th>
                       <th className="px-12 py-8 text-center">التكرار المخطط</th>
                       <th className="px-12 py-8 text-center">الإنجاز الفعلي</th>
                       <th className="px-12 py-8 text-right">مستوى التقدم</th>
                       <th className="px-12 py-8 text-center">التقييم</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-white/5">
                    {domainStats.find(s => s.id === selectedDomain)?.activities.map(act => {
                       const p = act.assignedDays.length;
                       const e = act.completedDates.length;
                       const pct = p === 0 ? 0 : Math.round((e / p) * 100);
                       return (
                          <tr key={act.id} className="hover:bg-white/5 transition-all group">
                             <td className="px-12 py-8 text-right">
                                <div className="font-black text-white group-hover:text-emerald-400 transition-colors text-lg flex items-center gap-3">
                                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 group-hover:scale-150 transition-transform"></div>
                                   {act.title}
                                </div>
                             </td>
                             <td className="px-12 py-8 text-center font-black font-mono text-gray-400 text-lg">{p}</td>
                             <td className="px-12 py-8 text-center font-black font-mono text-emerald-400 text-lg">{e}</td>
                             <td className="px-12 py-8 text-right">
                                <div className="flex items-center gap-6 flex-row-reverse">
                                   <div className="flex-1 h-2.5 min-w-[150px] bg-black/60 rounded-full overflow-hidden border border-white/5 shadow-inner">
                                      <div className="h-full bg-gradient-to-r from-emerald-600 to-teal-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]" style={{ width: `${pct}%` }}></div>
                                   </div>
                                   <span className="text-sm font-black text-white font-mono">{pct}%</span>
                                </div>
                             </td>
                             <td className="px-12 py-8 text-center">
                                {pct >= 100 ? (
                                   <div className="flex items-center justify-center gap-2 text-emerald-400">
                                      <Star size={14} className="fill-emerald-400" />
                                      <span className="text-[10px] font-black uppercase">مثالي</span>
                                   </div>
                                ) : pct > 50 ? (
                                   <div className="flex items-center justify-center gap-2 text-blue-400">
                                      <TrendingUp size={14} />
                                      <span className="text-[10px] font-black uppercase">جيد</span>
                                   </div>
                                ) : (
                                   <div className="flex items-center justify-center gap-2 text-red-500/60">
                                      <AlertTriangle size={14} />
                                      <span className="text-[10px] font-black uppercase">يحتاج تطوير</span>
                                   </div>
                                )}
                             </td>
                          </tr>
                       );
                    })}
                 </tbody>
              </table>
           </div>
        </div>
      )}

      {/* 🔮 Self-Awareness Insight Logs */}
      <div className="space-y-12 px-2" dir="rtl">
        
        {filteredData.wrts.length > 0 ? (
          <div className="space-y-16">
            
            {/* 💎 Blessings & Gratitude - The First Gem */}
            {blessingsWrts.length > 0 && (
              <div className="group relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-[3.5rem] blur-xl opacity-0 group-hover:opacity-100 transition duration-1000"></div>
                <div className="relative bg-[#1a160d] rounded-[3.5rem] border border-yellow-500/10 overflow-hidden shadow-2xl">
                   <div className="p-10 flex items-center justify-between border-b border-white/5">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-yellow-400/10 rounded-2xl flex items-center justify-center text-yellow-500 shadow-2xl border border-yellow-400/20 animate-pulse"><Gem size={32} /></div>
                        <h3 className="text-3xl font-black text-white">كنز الامتنان <span className="text-yellow-400/30 text-lg mr-2 font-medium">{periodLabel}</span></h3>
                      </div>
                      <Heart size={28} className="text-yellow-500/20" />
                   </div>
                   <div className="overflow-x-auto custom-scrollbar">
                      <table className="w-full text-right border-collapse" dir="rtl">
                         <thead>
                            <tr className="bg-black/40">
                               {blessingsWrts.map(w => (
                                  <th key={w.id} className="p-8 border-l border-white/5 text-center min-w-[220px]">
                                     <div className="flex flex-col items-center">
                                        <span className="text-lg font-black text-white">{getDayName(parseISO(w.date))}</span>
                                        <span className="text-[10px] font-bold text-yellow-500/40 mt-2 uppercase tracking-widest">{formatDayMonthArabic(parseISO(w.date))}</span>
                                     </div>
                                  </th>
                               ))}
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-white/5">
                            <tr>
                               {blessingsWrts.map(w => (
                                  <td key={w.id} className="p-8 border-l border-white/5 align-top">
                                     <div className="space-y-4">
                                        {w.blessings.filter(b => b && b.trim() !== '').map((b, i) => (
                                           <div key={i} className="flex flex-row-reverse items-start gap-3 text-right bg-white/5 p-4 rounded-2xl border border-white/5">
                                              <Star size={12} className="text-yellow-500 mt-1 shrink-0" />
                                              <span className="text-xs font-bold text-gray-200 leading-relaxed">{b}</span>
                                           </div>
                                        ))}
                                     </div>
                                  </td>
                               ))}
                            </tr>
                         </tbody>
                      </table>
                   </div>
                </div>
              </div>
            )}

            {/* 🛡️ Strategic Decisions - The Shield */}
            {decisionsWrts.length > 0 && (
              <div className="group relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 rounded-[3.5rem] blur-xl opacity-0 group-hover:opacity-100 transition duration-1000"></div>
                <div className="relative bg-[#0d1624] rounded-[3.5rem] border border-blue-500/10 overflow-hidden shadow-2xl">
                   <div className="p-10 flex items-center justify-between border-b border-white/5">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-blue-400/10 rounded-2xl flex items-center justify-center text-blue-400 shadow-2xl border border-blue-400/20"><Rocket size={32} /></div>
                        <h3 className="text-3xl font-black text-white">بوصلة القرارات <span className="text-blue-400/30 text-lg mr-2 font-medium">{periodLabel}</span></h3>
                      </div>
                      <ShieldCheck size={28} className="text-blue-500/20" />
                   </div>
                   <div className="overflow-x-auto custom-scrollbar">
                      <table className="w-full text-right border-collapse" dir="rtl">
                         <thead>
                            <tr className="bg-black/40">
                               {decisionsWrts.map(w => (
                                  <th key={w.id} className="p-8 border-l border-white/5 text-center min-w-[220px]">
                                     <div className="flex flex-col items-center">
                                        <span className="text-lg font-black text-white">{getDayName(parseISO(w.date))}</span>
                                        <span className="text-[10px] font-bold text-blue-500/40 mt-2 uppercase tracking-widest">{formatDayMonthArabic(parseISO(w.date))}</span>
                                     </div>
                                  </th>
                               ))}
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-white/5">
                            <tr>
                               {decisionsWrts.map(w => (
                                  <td key={w.id} className="p-8 border-l border-white/5 align-top min-h-[150px]">
                                     <div className="space-y-4">
                                        {w.decisions.filter(d => d && d.trim() !== '').map((d, i) => (
                                           <div key={i} className="bg-gradient-to-br from-blue-500/10 to-transparent p-5 rounded-2xl border border-blue-500/10 text-center">
                                              <p className="text-xs font-black text-blue-100 leading-relaxed italic">"{d}"</p>
                                           </div>
                                        ))}
                                     </div>
                                  </td>
                               ))}
                            </tr>
                         </tbody>
                      </table>
                   </div>
                </div>
              </div>
            )}

            {/* ✨ Positive Victories - The Sparkle */}
            {positivesWrts.length > 0 && (
              <div className="group relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-pink-500/20 to-rose-500/20 rounded-[3.5rem] blur-xl opacity-0 group-hover:opacity-100 transition duration-1000"></div>
                <div className="relative bg-[#1f1016] rounded-[3.5rem] border border-pink-500/10 overflow-hidden shadow-2xl">
                   <div className="p-10 flex items-center justify-between border-b border-white/5">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-pink-400/10 rounded-2xl flex items-center justify-center text-pink-400 shadow-2xl border border-pink-400/20"><Sparkles size={32} /></div>
                        <h3 className="text-3xl font-black text-white">سجل الانتصارات <span className="text-pink-400/30 text-lg mr-2 font-medium">{periodLabel}</span></h3>
                      </div>
                      <Trophy size={28} className="text-pink-500/20" />
                   </div>
                   <div className="overflow-x-auto custom-scrollbar">
                      <table className="w-full text-right border-collapse" dir="rtl">
                         <thead>
                            <tr className="bg-black/40">
                               {positivesWrts.map(w => (
                                  <th key={w.id} className="p-8 border-l border-white/5 text-center min-w-[220px]">
                                     <div className="flex flex-col items-center">
                                        <span className="text-lg font-black text-white">{getDayName(parseISO(w.date))}</span>
                                        <span className="text-[10px] font-bold text-pink-500/40 mt-2 uppercase tracking-widest">{formatDayMonthArabic(parseISO(w.date))}</span>
                                     </div>
                                  </th>
                               ))}
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-white/5">
                            <tr>
                               {positivesWrts.map(w => (
                                  <td key={w.id} className="p-8 border-l border-white/5 align-top">
                                     <ul className="space-y-4">
                                        {w.positives.filter(p => p && p.trim() !== '').map((p, i) => (
                                           <li key={i} className="flex flex-row-reverse items-center gap-4 text-right group/item">
                                              <div className="w-10 h-10 rounded-full bg-pink-500/10 flex items-center justify-center text-pink-400 group-hover/item:scale-110 transition-all shrink-0"><Star size={16} /></div>
                                              <span className="text-xs font-bold text-gray-200 leading-relaxed">{p}</span>
                                           </li>
                                        ))}
                                     </ul>
                                  </td>
                               ))}
                            </tr>
                         </tbody>
                      </table>
                   </div>
                </div>
              </div>
            )}

            {/* 📖 Free Writing - The Open Book */}
            {filteredData.wrts.some(w => w.freeWriting && w.freeWriting.trim()) && (
              <div className="bg-[#0b1b19]/40 backdrop-blur-3xl rounded-[3.5rem] border border-emerald-500/10 overflow-hidden shadow-2xl">
                 <div className="p-10 border-b border-white/5 flex items-center gap-6">
                    <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400 shadow-2xl border border-emerald-500/20"><BookOpen size={32} /></div>
                    <h3 className="text-3xl font-black text-white">تأملات الكتابة الحرة <span className="text-emerald-400/30 text-lg mr-2 font-medium">{periodLabel}</span></h3>
                 </div>
                 <div className="divide-y divide-white/5">
                    {filteredData.wrts.filter(w => w.freeWriting && w.freeWriting.trim()).map(w => (
                       <div key={w.id} className="p-10 hover:bg-white/5 transition-all text-right group">
                          <div className="flex items-center gap-4 mb-6 flex-row-reverse">
                             <div className="w-10 h-10 rounded-xl bg-black/40 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-black transition-all"><CalendarDays size={18} /></div>
                             <div className="flex flex-col">
                                <span className="text-lg font-black text-white">{getDayName(parseISO(w.date))}</span>
                                <span className="text-[10px] text-emerald-500/60 font-bold uppercase tracking-[0.2em]">{formatDayMonthArabic(parseISO(w.date))}</span>
                             </div>
                          </div>
                          <div className="relative pr-8 border-r-2 border-emerald-500/20 group-hover:border-emerald-500 transition-colors">
                             <p className="text-gray-300 leading-relaxed text-lg whitespace-pre-wrap font-medium">{w.freeWriting}</p>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mx-2 py-40 bg-[#0b1b19]/60 rounded-[4rem] border border-dashed border-white/10 flex flex-col items-center justify-center gap-10 group hover:border-emerald-500/30 transition-all duration-1000">
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full animate-pulse"></div>
              <div className="relative w-32 h-32 bg-white/5 rounded-full flex items-center justify-center border border-white/10 shadow-2xl">
                <BookOpen size={64} strokeWidth={1} className="text-gray-600 group-hover:text-emerald-500 transition-all duration-700" />
              </div>
            </div>
            <div className="text-center space-y-4">
              <p className="text-4xl font-black text-white">سجل الوعي بانتظار تدويناتك</p>
              <p className="text-lg text-gray-500 max-w-sm mx-auto leading-relaxed">
                لم نجد أي مدخلات تحليلية للفترة المحددة. 
                ابدأ رحلة التدوين اليوم لتبني رؤية واضحة لحياتك.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 🛠️ System Administration Tools */}
      <div className="flex flex-col items-center gap-10 px-4 pt-16">
        <div className="bg-[#0b1b19]/90 p-10 md:p-16 rounded-[4rem] border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.5)] w-full max-w-5xl text-center space-y-12">
           <div className="space-y-4">
              <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center text-emerald-400 mx-auto shadow-2xl border border-emerald-500/20"><Database size={40}/></div>
              <h3 className="text-3xl font-black text-white tracking-tight">إدارة قاعدة البيانات</h3>
              <p className="text-gray-500 text-sm font-medium italic">بياناتك هي أصلك الأكثر قيمة، نمنحك التحكم الكامل في تصديرها واستعادتها بأمان.</p>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <button onClick={onExport} className="p-10 bg-emerald-500/5 hover:bg-emerald-500 rounded-[2.5rem] border border-emerald-500/20 text-emerald-400 hover:text-black transition-all duration-500 flex flex-col items-center gap-6 group shadow-xl">
                 <div className="w-16 h-16 rounded-2xl bg-black/40 flex items-center justify-center group-hover:bg-white/20 transition-all"><FileDown size={32} /></div>
                 <span className="text-[12px] font-black uppercase tracking-[0.2em]">تصدير كامل (JSON)</span>
              </button>
              
              <button onClick={() => fileInputRef.current?.click()} className="p-10 bg-blue-500/5 hover:bg-blue-500 rounded-[2.5rem] border border-blue-500/20 text-blue-400 hover:text-black transition-all duration-500 flex flex-col items-center gap-6 group shadow-xl">
                 <div className="w-16 h-16 rounded-2xl bg-black/40 flex items-center justify-center group-hover:bg-white/20 transition-all"><FileUp size={32} /></div>
                 <span className="text-[12px] font-black uppercase tracking-[0.2em]">استيراد ملف (JSON)</span>
              </button>
              
              <button onClick={() => setIsLegacyModalOpen(true)} className="p-10 bg-purple-500/5 hover:bg-purple-500 rounded-[2.5rem] border border-purple-500/20 text-purple-400 hover:text-black transition-all duration-500 flex flex-col items-center gap-6 group shadow-xl">
                 <div className="w-16 h-16 rounded-2xl bg-black/40 flex items-center justify-center group-hover:bg-white/20 transition-all"><ClipboardPaste size={32} /></div>
                 <span className="text-[12px] font-black uppercase tracking-[0.2em]">استيراد نص ذكي</span>
              </button>
           </div>
           
           <div className="pt-10 border-t border-white/5 flex flex-col items-center gap-4">
              <button onClick={() => setIsResetModalOpen(true)} className="text-red-500/40 hover:text-red-500 font-black text-[12px] flex items-center gap-3 mx-auto uppercase tracking-[0.3em] active:scale-95 transition-all p-4 rounded-2xl hover:bg-red-500/5"><RotateCcw size={16}/> تصفير كلي للنظام</button>
              <div className="flex items-center gap-2 text-gray-700 text-[10px] font-black uppercase tracking-tighter">
                <ShieldCheck size={12} /> نظام مشفر محلياً بنسبة 100%
              </div>
           </div>
           
           <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                 const reader = new FileReader();
                 reader.onload = (ev) => { try { onImport(JSON.parse(ev.target?.result as string)); } catch(e) { alert("خطأ في قراءة الملف"); } };
                 reader.readAsText(file);
              }
           }} />
        </div>
      </div>

      {/* 🔘 Modals System */}
      {isLegacyModalOpen && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/98 backdrop-blur-2xl p-4 animate-in fade-in duration-500">
           <div className="bg-[#1e293b] w-full max-w-3xl rounded-[4rem] border border-white/10 shadow-[0_50px_100px_rgba(0,0,0,0.8)] flex flex-col max-h-[90vh]">
              <div className="p-12 text-center border-b border-white/5 bg-slate-900/50">
                <h3 className="text-4xl font-black text-white">المستورد الذكي</h3>
                <p className="text-gray-500 text-lg mt-4 font-medium">قم بلصق كود البيانات الخاص بك لاستعادة بيئتك بالكامل.</p>
              </div>
              <div className="p-10 flex-1 overflow-hidden flex flex-col gap-8">
                <textarea 
                  className="flex-1 w-full bg-black/40 border-2 border-white/5 rounded-[2.5rem] p-10 text-emerald-400 font-mono text-xs focus:border-emerald-500 outline-none resize-none custom-scrollbar leading-relaxed"
                  placeholder='{ "activities": [...], "goals": [...] }'
                  value={legacyDataRaw}
                  onChange={(e) => setLegacyDataRaw(e.target.value)}
                />
                <div className="flex gap-6">
                  <button onClick={handleLegacyMigration} className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-6 rounded-[2rem] font-black text-2xl shadow-2xl active:scale-95 transform hover:-translate-y-1 transition-all">مزامنة البيانات الآن</button>
                  <button onClick={() => setIsLegacyModalOpen(false)} className="px-12 text-gray-500 font-black hover:text-white transition-colors uppercase tracking-widest text-[12px]">إغلاق</button>
                </div>
              </div>
           </div>
        </div>
      )}

      {isResetModalOpen && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/98 backdrop-blur-xl p-4 animate-in fade-in duration-500">
           <div className="bg-[#1a0505] w-full max-w-md rounded-[4rem] border border-red-900/30 p-12 text-center space-y-10 shadow-[0_50px_100px_rgba(153,27,27,0.4)]">
              <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto animate-pulse shadow-[0_0_30px_rgba(239,68,68,0.2)] border border-red-500/20"><AlertTriangle size={48}/></div>
              <div className="space-y-4">
                <h3 className="text-3xl font-black text-white">حذف كافة البيانات؟</h3>
                <p className="text-red-900/60 text-sm font-black leading-relaxed">ستقوم هذه العملية بتدمير كافة الأهداف والأنشطة والمدونات للأبد. لا يمكن التراجع.</p>
              </div>
              <div className="flex flex-col gap-4">
                 <button onClick={() => { onReset(); setIsResetModalOpen(false); }} className="w-full bg-red-600 hover:bg-red-500 text-white py-5 rounded-[2rem] font-black text-xl active:scale-95 shadow-2xl shadow-red-900/40 transition-all">تدمير شامل للبيانات</button>
                 <button onClick={() => setIsResetModalOpen(false)} className="w-full text-gray-500 font-black hover:text-white transition-colors uppercase tracking-widest text-[12px]">تراجع عن القرار</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default EvaluationView;