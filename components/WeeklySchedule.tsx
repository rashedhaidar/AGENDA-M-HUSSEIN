
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Activity, DOMAINS, DomainType, Goal } from '../types';
import { getWeekDateRange, generateId, formatDayMonthArabic } from '../constants';
import { Plus, Check, Search, X, Clock, Trash2, Target, Pencil, AlertCircle, Calendar, Filter, CheckCircle2, Circle, Sparkles, History, AlignRight, Hash, Link as LinkIcon, ChevronDown, ChevronUp, ChevronRight, ChevronLeft, Eye, EyeOff, Layers, Zap, CalendarDays } from 'lucide-react';
import { format, isSameDay, addDays, startOfWeek } from 'date-fns';

interface Props {
  week: number;
  year: number;
  activities: Activity[];
  setActivities: (val: Activity[]) => void;
  goals: Goal[];
  setWeek: (w: number) => void;
  setYear: (y: number) => void;
}

const WeeklySchedule: React.FC<Props> = ({ week, year, activities, setActivities, goals, setWeek, setYear }) => {
  const days = useMemo(() => getWeekDateRange(week, year), [week, year]);
  const dayRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeDayIndex, setActiveDayIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<DomainType | 'الكل'>('الكل');
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activityToDelete, setActivityToDelete] = useState<Activity | null>(null);
  
  const [showGoalGrouping, setShowGoalGrouping] = useState(true);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const [newActivity, setNewActivity] = useState<Partial<Activity>>({
    title: '',
    description: '',
    domain: 'مهني',
    assignedDays: [0, 1, 2, 3, 4, 5],
    targetCount: 1,
    startTime: '',
    goalId: undefined
  });

  // 🔍 Universal Search Results across ALL weeks and all data
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    // Sort by most recent first
    return activities
      .filter(a => 
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => (b.year * 100 + b.week) - (a.year * 100 + a.week))
      .slice(0, 10);
  }, [activities, searchQuery]);

  // 💡 Smart suggestions from unique past activity patterns
  const suggestions = useMemo(() => {
    if (!newActivity.title || editingId) return [];
    
    // Get unique titles and their most common metadata
    const titleMap = new Map<string, Activity>();
    activities.forEach(a => {
      if (!titleMap.has(a.title)) titleMap.set(a.title, a);
    });

    return Array.from(titleMap.values())
      .filter(a => 
        a.title.toLowerCase().includes(newActivity.title!.toLowerCase()) && 
        a.title.toLowerCase() !== newActivity.title!.toLowerCase()
      )
      .slice(0, 5);
  }, [activities, newActivity.title, editingId]);

  const currentWeekActivities = useMemo(() => 
    activities.filter(a => a.week === week && a.year === year), 
  [activities, week, year]);

  const filteredGoals = useMemo(() => {
    return goals.filter(g => g.domain === newActivity.domain);
  }, [goals, newActivity.domain]);

  useEffect(() => {
    const today = new Date();
    const todayIdx = days.findIndex(day => isSameDay(day, today));
    if (todayIdx !== -1 && dayRefs.current[todayIdx]) {
      setTimeout(() => {
        dayRefs.current[todayIdx]?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      }, 300);
    }
  }, [week, year, days]);

  const handleSaveActivity = () => {
    if (!newActivity.title) return;
    if (editingId) {
      setActivities(activities.map(a => a.id === editingId ? { ...a, ...newActivity } as Activity : a));
    } else {
      const activity: Activity = {
        id: generateId(),
        title: newActivity.title || '',
        description: newActivity.description || '',
        domain: (newActivity.domain as DomainType) || 'مهني',
        week,
        year,
        assignedDays: newActivity.assignedDays || [0, 1, 2, 3, 4, 5],
        targetCount: Number(newActivity.targetCount) || 1,
        completedDates: [],
        startTime: newActivity.startTime || '',
        goalId: newActivity.goalId
      };
      setActivities([...activities, activity]);
    }
    setIsModalOpen(false);
  };

  const toggleDay = (idx: number) => {
    const current = newActivity.assignedDays || [];
    if (current.includes(idx)) {
      setNewActivity({ ...newActivity, assignedDays: current.filter(d => d !== idx) });
    } else {
      setNewActivity({ ...newActivity, assignedDays: [...current, idx] });
    }
  };

  const toggleGroupCollapse = (key: string) => {
    setCollapsedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const dayNames = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];

  // Helper to get formatted date string for search results
  const getDisplayDateForActivity = (a: Activity, dayIdx: number) => {
    const simpleDate = new Date(a.year, 0, 1 + (a.week - 1) * 7);
    const start = startOfWeek(simpleDate, { weekStartsOn: 1 });
    const targetDate = addDays(start, dayIdx); 
    return formatDayMonthArabic(targetDate);
  };

  return (
    <div className="space-y-6 relative min-h-[600px] pb-32">
      {/* Universal Search Header */}
      <div className="mx-2 relative z-[110]">
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-[2.5rem] blur-xl"></div>
        <div className="relative bg-[#0d1b1a]/90 backdrop-blur-2xl p-5 md:p-7 rounded-[2.5rem] shadow-2xl border border-white/10 space-y-4">
          <div className="relative">
            <div className="relative group">
              <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-emerald-400/40" size={20} />
              <input
                type="text"
                placeholder="ابحث في كافة المدونات والأسابيع..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/5 rounded-full pr-14 pl-12 py-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all text-white placeholder-white/20"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-all p-1">
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Comprehensive Search Results */}
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-3 bg-[#0d1b1a]/95 backdrop-blur-3xl border border-emerald-500/30 rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-4 bg-emerald-500/10 flex items-center justify-between border-b border-white/5">
                   <div className="flex items-center gap-2">
                      <Zap size={14} className="text-emerald-400 animate-pulse" />
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">تاريخ الأنشطة الشامل</span>
                   </div>
                   <span className="text-[9px] font-bold text-white/20">الأسبوع {week} ({year})</span>
                </div>
                <div className="divide-y divide-white/5 max-h-[450px] overflow-y-auto custom-scrollbar">
                  {searchResults.map(res => {
                    const domainData = DOMAINS.find(d => d.id === res.domain);
                    return (
                      <button 
                        key={res.id} 
                        onClick={() => {
                          setYear(res.year);
                          setWeek(res.week);
                          setSearchQuery('');
                          setTimeout(() => {
                            const firstAssignedDay = res.assignedDays[0];
                            if (firstAssignedDay !== undefined) {
                              dayRefs.current[firstAssignedDay]?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
                            }
                          }, 100);
                        }}
                        className="w-full p-5 flex flex-col items-end hover:bg-white/5 transition-all group relative text-right"
                      >
                         <div className="flex items-center justify-between w-full mb-3">
                            <div className="flex items-center gap-2 order-2">
                               <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-lg bg-black/40 ${domainData?.color || 'text-emerald-400'}`}>{res.domain}</span>
                               <span className="text-sm font-black text-white group-hover:text-emerald-400 transition-colors">{res.title}</span>
                            </div>
                            <div className="flex flex-col items-start order-1">
                               <div className="flex items-center gap-1 text-emerald-500/60 font-black text-[9px]">
                                 <Calendar size={10} />
                                 <span>الأسبوع {res.week} - {res.year}</span>
                               </div>
                               <ChevronLeft size={16} className="text-white/10 group-hover:text-emerald-500 transition-all group-hover:-translate-x-1" />
                            </div>
                         </div>
                         
                         {/* Specific Dates in Search Result */}
                         <div className="flex flex-wrap flex-row-reverse gap-1.5 w-full justify-start pr-2">
                            {res.assignedDays.map(dayIdx => (
                              <div key={dayIdx} className="flex items-center gap-1 bg-white/5 border border-white/5 px-2 py-1 rounded-lg">
                                 <span className="text-[9px] font-black text-emerald-400/50">{dayNames[dayIdx].substring(0, 2)}</span>
                                 <span className="text-[9px] font-bold text-gray-400">{getDisplayDateForActivity(res, dayIdx)}</span>
                              </div>
                            ))}
                         </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          
          {/* Domain Filter */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
             <button onClick={() => setDomainFilter('الكل')} className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all border ${domainFilter === 'الكل' ? 'bg-emerald-500 text-black border-emerald-400 shadow-lg' : 'bg-white/5 text-gray-400 border-white/5'}`}>الكل</button>
             {DOMAINS.map(d => (
               <button key={d.id} onClick={() => setDomainFilter(d.id)} className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all border ${domainFilter === d.id ? 'bg-white text-black border-white' : 'bg-black/30 text-gray-500 border-white/5'}`}>{d.id}</button>
             ))}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex md:grid md:grid-cols-7 gap-4 overflow-x-auto pb-6 no-scrollbar snap-x px-4 md:px-0">
        {days.map((day, dayIdx) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const isToday = isSameDay(day, new Date());
          const dayActivities = currentWeekActivities.filter(a => 
            a.assignedDays.includes(dayIdx) && 
            (domainFilter === 'الكل' || a.domain === domainFilter) &&
            (a.title.toLowerCase().includes(searchQuery.toLowerCase()))
          );

          // Calculate Day Progress
          const totalActs = dayActivities.length;
          const completedActs = dayActivities.filter(a => a.completedDates.includes(dateStr)).length;
          const progressPct = totalActs === 0 ? 0 : Math.round((completedActs / totalActs) * 100);

          const groupedByGoal: Record<string, Activity[]> = {};
          const unlinkedActivities: Activity[] = [];

          dayActivities.forEach(act => {
            if (showGoalGrouping && act.goalId) {
              if (!groupedByGoal[act.goalId]) groupedByGoal[act.goalId] = [];
              groupedByGoal[act.goalId].push(act);
            } else {
              unlinkedActivities.push(act);
            }
          });

          return (
            <div key={dateStr} ref={el => dayRefs.current[dayIdx] = el} className={`snap-center shrink-0 w-[85vw] md:w-auto bg-[#16423C]/90 rounded-[2.5rem] border transition-all duration-500 flex flex-col h-[600px] shadow-2xl overflow-hidden ${isToday ? 'border-emerald-400/40 ring-1 ring-emerald-400/20' : 'border-white/5'}`}>
              <div className="p-5 bg-black/20 border-b border-white/5 space-y-5">
                 <div className="flex items-center justify-between">
                    <div className="w-9 h-9 flex items-center justify-center">
                       {isToday && (
                         <div className="flex items-center gap-1.5 px-2 py-0.5 bg-red-500/10 rounded-full border border-red-500/20 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                            <span className="relative flex h-2 w-2">
                               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                               <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                            </span>
                            <span className="text-[6px] font-black text-red-400 tracking-tighter">LIVE</span>
                         </div>
                       )}
                    </div>
                    <div className="flex flex-col text-center flex-1">
                        <h3 className={`font-black text-xl leading-tight transition-all duration-700 ${isToday ? 'text-white drop-shadow-[0_0_10px_rgba(16,185,129,0.6)] scale-110' : 'text-emerald-100'}`}>
                          {dayNames[dayIdx]}
                        </h3>
                        <span className={`text-[10px] font-bold ${isToday ? 'text-emerald-500/40' : 'text-white/20'}`}>{formatDayMonthArabic(day)}</span>
                    </div>
                    <button onClick={() => { setEditingId(null); setActiveDayIndex(dayIdx); setNewActivity({ title: '', description: '', domain: 'مهني', assignedDays: [dayIdx], targetCount: 1, startTime: '', goalId: undefined }); setIsModalOpen(true); }} className={`w-9 h-9 flex items-center justify-center rounded-xl border transition-all active:scale-90 ${isToday ? 'bg-emerald-500 text-black border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}><Plus size={18}/></button>
                 </div>
                 
                 {/* 📊 Creative Micro Progress Bar - Full Width and Centered Pct */}
                 <div className="space-y-1">
                    <div className="flex justify-center">
                       <span className={`text-[9px] font-black font-mono tracking-widest ${isToday ? 'text-emerald-400' : 'text-emerald-500/80'}`}>{progressPct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden border border-white/5 relative group/progress">
                        <div 
                          className={`h-full bg-gradient-to-r ${isToday ? 'from-emerald-400 via-emerald-300 to-emerald-400 animate-shimmer' : 'from-emerald-600 via-teal-400 to-emerald-400'} transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(16,185,129,0.5)]`}
                          style={{ width: `${progressPct}%` }}
                        />
                    </div>
                 </div>
              </div>
              
              <div className="p-4 overflow-y-auto flex-1 space-y-4 custom-scrollbar">
                {showGoalGrouping ? (
                  <>
                    {Object.entries(groupedByGoal).map(([goalId, acts]) => {
                      const goal = goals.find(g => g.id === goalId);
                      const groupKey = `${dateStr}-${goalId}`;
                      const isCollapsed = collapsedGroups[groupKey];
                      const completedCount = acts.filter(a => a.completedDates.includes(dateStr)).length;
                      
                      return (
                        <div key={goalId} className="space-y-2">
                           <button onClick={() => toggleGroupCollapse(groupKey)} className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all ${isCollapsed ? 'bg-black/20 border-white/5' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
                             <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-yellow-500/10 text-yellow-500 rounded-lg flex items-center justify-center"><Target size={14} /></div>
                                <div className="text-right">
                                   <p className="text-[9px] font-black text-white/80 truncate max-w-[100px]">{goal?.title || 'هدف مرتبط'}</p>
                                   <p className="text-[7px] text-emerald-400 font-bold">{completedCount}/{acts.length} منجز</p>
                                </div>
                             </div>
                             {isCollapsed ? <ChevronDown size={14} className="text-gray-600" /> : <ChevronUp size={14} className="text-emerald-500" />}
                           </button>
                           {!isCollapsed && (
                             <div className="space-y-2 pr-2 border-r border-white/10 animate-in slide-in-from-top-2 duration-300">
                               {acts.map(act => (
                                 <ActivityCard key={act.id} act={act} dateStr={dateStr} setActivities={setActivities} activities={activities} openEditModal={(a) => { setEditingId(a.id); setNewActivity(a); setIsModalOpen(true); }} setActivityToDelete={setActivityToDelete} />
                               ))}
                             </div>
                           )}
                        </div>
                      );
                    })}
                    {unlinkedActivities.map(act => (
                      <ActivityCard key={act.id} act={act} dateStr={dateStr} setActivities={setActivities} activities={activities} openEditModal={(a) => { setEditingId(a.id); setNewActivity(a); setIsModalOpen(true); }} setActivityToDelete={setActivityToDelete} />
                    ))}
                  </>
                ) : (
                  dayActivities.map(act => (
                    <ActivityCard key={act.id} act={act} dateStr={dateStr} setActivities={setActivities} activities={activities} openEditModal={(a) => { setEditingId(a.id); setNewActivity(a); setIsModalOpen(true); }} setActivityToDelete={setActivityToDelete} />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100]">
         <button onClick={() => setShowGoalGrouping(!showGoalGrouping)} className={`group flex items-center justify-center w-10 h-10 rounded-full border shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all active:scale-95 ${showGoalGrouping ? 'bg-emerald-500 border-emerald-400 text-black shadow-emerald-500/30' : 'bg-[#0d1b1a] border-white/10 text-gray-500'}`}>
           {showGoalGrouping ? <Target size={18} strokeWidth={3} /> : <Layers size={18} />}
           <div className="absolute bottom-full mb-3 scale-0 group-hover:scale-100 transition-all origin-bottom bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/5 pointer-events-none">
              <span className="text-[10px] font-black text-white whitespace-nowrap">{showGoalGrouping ? 'إخفاء الربط' : 'إظهار الربط'}</span>
           </div>
         </button>
      </div>

      {/* Activity Modal with Intelligent Suggestions */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 animate-in fade-in duration-300">
          <div className="bg-[#1e293b] w-full max-w-xl rounded-[3rem] shadow-2xl border border-white/10 flex flex-col max-h-[95vh] overflow-hidden">
            <div className="p-8 text-center border-b border-white/5 bg-slate-900/50 relative">
               <h2 className="text-2xl font-black text-white">{editingId ? 'تعديل النشاط' : 'إضافة نشاط جديد'}</h2>
               <button onClick={() => setIsModalOpen(false)} className="absolute left-8 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-all"><X size={24}/></button>
            </div>

            <div className="p-8 space-y-6 overflow-y-auto custom-scrollbar text-right">
              <div className="space-y-2 relative">
                <div className="flex items-center justify-end gap-2 text-gray-500 mb-1">
                   <span className="text-[10px] font-black uppercase tracking-widest">عنوان النشاط</span>
                   <AlignRight size={14}/>
                </div>
                <div className="relative">
                  <input className="w-full bg-black/40 border-2 border-white/5 rounded-2xl p-4 text-white text-right focus:border-emerald-500 outline-none transition-all text-base shadow-inner" value={newActivity.title} onChange={e => setNewActivity({...newActivity, title: e.target.value})} placeholder="ماذا ستنجز؟" />
                  
                  {/* Smart Suggestions List */}
                  {suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-3 bg-[#0d1b1a] border border-emerald-500/30 rounded-[1.5rem] shadow-2xl overflow-hidden z-20 animate-in slide-in-from-top-2">
                      <div className="p-2.5 bg-emerald-500/5 flex items-center gap-2 border-b border-white/5">
                        <History size={12} className="text-emerald-400" />
                        <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">من أنشطتك السابقة</span>
                      </div>
                      <div className="divide-y divide-white/5">
                        {suggestions.map(s => (
                          <button key={s.id} onClick={() => setNewActivity({...newActivity, title: s.title, domain: s.domain, description: s.description, targetCount: s.targetCount, goalId: s.goalId})} className="w-full p-4 flex items-center justify-between hover:bg-emerald-500/10 transition-colors">
                             <span className="text-[9px] font-black text-emerald-500/40 uppercase bg-emerald-500/5 px-2 py-0.5 rounded-md">{s.domain}</span>
                             <span className="text-sm text-white font-bold">{s.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-end gap-2 text-gray-500 mb-1">
                   <span className="text-[10px] font-black uppercase tracking-widest">وصف النشاط</span>
                   <AlignRight size={14}/>
                </div>
                <textarea className="w-full bg-black/40 border-2 border-white/5 rounded-2xl p-4 text-white text-right focus:border-emerald-500 outline-none transition-all text-sm resize-none h-20" value={newActivity.description} onChange={e => setNewActivity({...newActivity, description: e.target.value})} placeholder="تفاصيل إضافية..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-end gap-2 text-gray-500 mb-1">
                     <span className="text-[10px] font-black uppercase tracking-widest">العدد المستهدف</span>
                     <Hash size={14}/>
                  </div>
                  <input type="number" min="1" className="w-full bg-black/40 border-2 border-white/5 rounded-2xl p-4 text-white text-center outline-none" value={newActivity.targetCount} onChange={e => setNewActivity({...newActivity, targetCount: Number(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-end gap-2 text-gray-500 mb-1">
                     <span className="text-[10px] font-black uppercase tracking-widest">توقيت النشاط</span>
                     <Clock size={14}/>
                  </div>
                  <input type="time" className="w-full bg-black/40 border-2 border-white/5 rounded-2xl p-4 text-white text-center outline-none [color-scheme:dark]" value={newActivity.startTime} onChange={e => setNewActivity({...newActivity, startTime: e.target.value})} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-black text-gray-500 uppercase pr-2">المجال</label>
                <div className="grid grid-cols-4 gap-2">
                   {DOMAINS.map(d => (
                     <button key={d.id} onClick={() => setNewActivity({...newActivity, domain: d.id, goalId: undefined})} className={`text-[9px] py-3 rounded-xl border font-black transition-all ${newActivity.domain === d.id ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg' : 'bg-black/30 border-white/5 text-gray-500'}`}>{d.id}</button>
                   ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-end gap-2 text-gray-500 mb-1">
                   <span className="text-[10px] font-black uppercase tracking-widest">اختر الهدف المرتبط</span>
                   <LinkIcon size={14}/>
                </div>
                <select className="w-full bg-black/40 border-2 border-white/5 rounded-2xl p-4 text-white text-right outline-none focus:border-emerald-500 appearance-none cursor-pointer" value={newActivity.goalId || ''} onChange={e => setNewActivity({...newActivity, goalId: e.target.value || undefined})}>
                  <option value="" className="bg-[#1e293b]">بدون هدف محدد</option>
                  {filteredGoals.map(g => (
                    <option key={g.id} value={g.id} className="bg-[#1e293b]">{g.title}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                   <button onClick={() => setNewActivity({...newActivity, assignedDays: [0, 1, 2, 3, 4, 5]})} className="text-[10px] font-black text-emerald-400 bg-emerald-500/5 px-3 py-1.5 rounded-lg border border-emerald-500/10 hover:bg-emerald-500/10 transition-all">تحديد الكل ما عدا الأحد</button>
                   <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">أيام النشاط</span>
                </div>
                <div className="flex flex-row-reverse gap-2 overflow-x-auto no-scrollbar pb-2">
                  {dayNames.map((day, idx) => (
                    <button key={day} onClick={() => toggleDay(idx)} className={`shrink-0 w-14 h-14 flex flex-col items-center justify-center rounded-2xl border transition-all ${newActivity.assignedDays?.includes(idx) ? 'bg-emerald-500 text-black border-emerald-400 shadow-xl' : 'bg-black/40 border-white/5 text-gray-500'}`}>
                       <span className="text-[8px] font-black uppercase mb-1">{day}</span>
                       {newActivity.assignedDays?.includes(idx) ? <Check size={14} strokeWidth={4}/> : <div className="w-3 h-3 border border-white/20 rounded-sm"/>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-white/5">
                <button onClick={handleSaveActivity} disabled={!newActivity.title} className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-5 rounded-[2rem] font-black text-xl transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3">
                  <Check size={24} strokeWidth={3}/> حفظ النشاط
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activityToDelete && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-[#1a0505] w-full max-sm rounded-[3rem] border border-red-900/30 p-10 text-center space-y-8 shadow-2xl">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto animate-bounce"><AlertCircle size={32}/></div>
              <h3 className="text-xl font-black text-white">حذف النشاط؟</h3>
              <div className="flex flex-col gap-3">
                 <button onClick={() => { setActivities(activities.filter(a => a.id !== activityToDelete.id)); setActivityToDelete(null); }} className="w-full bg-red-600 text-white py-4 rounded-2xl font-black active:scale-95">حذف</button>
                 <button onClick={() => setActivityToDelete(null)} className="w-full text-gray-500 font-bold">تراجع</button>
              </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ActivityCard = ({ act, dateStr, toggleCompletion, openEditModal, setActivityToDelete, setActivities, activities }: any) => {
  const isDone = act.completedDates.includes(dateStr);
  const domainColor = DOMAINS.find(d => d.id === act.domain)?.color || 'text-emerald-400';
  
  const handleToggle = () => {
    setActivities(activities.map((a: Activity) => 
      a.id === act.id 
        ? { ...a, completedDates: a.completedDates.includes(dateStr) 
            ? a.completedDates.filter(d => d !== dateStr) 
            : [...a.completedDates, dateStr] } 
        : a
    ));
  };

  return (
    <div className={`group p-4 rounded-[1.5rem] border transition-all cursor-pointer ${isDone ? 'bg-emerald-900/30 border-emerald-500/40' : 'bg-black/30 border-white/5 hover:bg-black/50'}`} onClick={handleToggle}>
      <div className="flex items-center justify-between gap-3">
         <div className="flex flex-col gap-3 opacity-0 group-hover:opacity-100 transition-all">
           <button onClick={(e) => { e.stopPropagation(); setActivityToDelete(act); }} className="text-red-500/30 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
           <button onClick={(e) => { e.stopPropagation(); openEditModal(act); }} className="text-gray-600 hover:text-emerald-400 transition-colors"><Pencil size={14} /></button>
         </div>
         <div className="flex-1 text-right">
            <div className="flex items-center justify-end gap-2">
               {act.startTime && <span className="text-[8px] font-mono text-gray-500">{act.startTime}</span>}
               <span className={`text-[8px] font-black uppercase tracking-widest ${domainColor}`}>{act.domain}</span>
            </div>
            <p className={`text-sm font-bold mt-1 ${isDone ? 'line-through text-emerald-500/30 font-medium' : 'text-gray-100'}`}>{act.title}</p>
         </div>
         <div className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all ${isDone ? 'bg-emerald-500 border-emerald-400 shadow-lg scale-110' : 'border-white/10'}`}>
            {isDone && <Check size={16} className="text-black" strokeWidth={4} />}
         </div>
      </div>
    </div>
  );
};

export default WeeklySchedule;
