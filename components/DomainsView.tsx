
import React, { useState, useMemo } from 'react';
import { Activity, DOMAINS, DomainType, Goal } from '../types';
import { Plus, Trash2, Pencil, Target, X, Check, Link as LinkIcon, AlertCircle, BarChart3, Activity as ActivityIcon, History, Sparkles } from 'lucide-react';
import { generateId } from '../constants';

// مكون مخصص للرسوم التوضيحية الإبداعية لكل مجال
const DomainIllustration: React.FC<{ domain: DomainType; colorClass: string }> = ({ domain, colorClass }) => {
  const getIllustration = () => {
    switch (domain) {
      case 'مهني':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
            <rect x="20" y="30" width="60" height="50" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M30 40 h40 M30 55 h40 M30 70 h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="80" cy="20" r="10" fill="currentColor" fillOpacity="0.2" />
            <path d="M75 15 l10 10 M85 15 l-10 10" stroke="currentColor" strokeWidth="2" />
          </svg>
        );
      case 'علمي':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
            <circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" strokeWidth="2" />
            <ellipse cx="50" cy="50" rx="40" ry="15" fill="none" stroke="currentColor" strokeWidth="1" transform="rotate(45 50 50)" />
            <ellipse cx="50" cy="50" rx="40" ry="15" fill="none" stroke="currentColor" strokeWidth="1" transform="rotate(-45 50 50)" />
            <circle cx="50" cy="50" r="4" fill="currentColor" />
          </svg>
        );
      case 'صحي':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
            <path d="M20 50 q10 -30 30 -30 t30 30 t-30 30 t-30 -30" fill="none" stroke="currentColor" strokeWidth="3" />
            <path d="M10 50 h20 l5 -15 l10 40 l10 -55 l10 30 h25" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        );
      case 'عائلي':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
            <path d="M20 80 v-40 l30 -20 l30 20 v40 h-60" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="50" cy="55" r="10" fill="currentColor" fillOpacity="0.3" />
            <path d="M45 55 a5 5 0 0 1 10 0" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        );
      case 'اجتماعي':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
            <circle cx="30" cy="30" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="70" cy="30" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="50" cy="70" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M38 30 h24 M45 62 l-10 -25 M55 62 l10 -25" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" />
          </svg>
        );
      case 'مالي':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
            <path d="M20 80 l20 -40 l20 20 l25 -45" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <rect x="15" y="75" width="10" height="5" fill="currentColor" />
            <rect x="35" y="70" width="10" height="10" fill="currentColor" />
            <rect x="55" y="75" width="10" height="5" fill="currentColor" />
            <circle cx="85" cy="15" r="5" fill="currentColor" className="animate-pulse" />
          </svg>
        );
      case 'شخصي':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
            <path d="M50 20 l10 20 l20 10 l-20 10 l-10 20 l-10 -20 l-20 -10 l20 -10 z" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" />
          </svg>
        );
      case 'روحي':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full opacity-40">
            <circle cx="50" cy="50" r="12" fill="currentColor" fillOpacity="0.4" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
              <line key={deg} x1="50" y1="25" x2="50" y2="5" stroke="currentColor" strokeWidth="2" transform={`rotate(${deg} 50 50)`} />
            ))}
            <path d="M30 70 q20 20 40 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`absolute -top-4 -left-4 w-32 h-32 ${colorClass}`}>
      {getIllustration()}
    </div>
  );
};

// مكون الدائرة الإبداعية للنسبة
const CreativeCircularProgress: React.FC<{ percentage: number; colorClass: string; label: string }> = ({ percentage, colorClass, label }) => {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center group/circle cursor-default">
      <div className="relative w-24 h-24 md:w-28 md:h-28">
        {/* Background Glow */}
        <div className={`absolute inset-0 rounded-full blur-xl opacity-0 group-hover/circle:opacity-20 transition-opacity duration-700 ${colorClass.replace('text-', 'bg-')}`}></div>
        
        <svg className="w-full h-full -rotate-90 drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]" viewBox="0 0 100 100">
          {/* Background Track */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth="6"
            className="text-white/5"
          />
          {/* Progress Path */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`${colorClass} transition-all duration-1000 ease-out`}
          />
        </svg>
        
        {/* Centered Percentage */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg md:text-xl font-black text-white font-mono leading-none">{percentage}%</span>
          <span className="text-[7px] text-gray-500 font-bold uppercase mt-1">تخطيط</span>
        </div>
      </div>
      <span className={`mt-3 text-[10px] font-black uppercase tracking-widest ${colorClass}`}>{label}</span>
    </div>
  );
};

interface Props {
  week: number;
  year: number;
  activities: Activity[];
  setActivities: (val: Activity[]) => void;
  goals: Goal[];
}

const DomainsView: React.FC<Props> = ({ week, year, activities, setActivities, goals }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeDomain, setActiveDomain] = useState<DomainType | null>(null);
  const [activityToDelete, setActivityToDelete] = useState<Activity | null>(null);

  const [newActivity, setNewActivity] = useState<Partial<Activity>>({
    title: '',
    description: '',
    domain: 'مهني',
    assignedDays: [0, 1, 2, 3, 4, 5, 6],
    targetCount: 1,
    startTime: '',
    goalId: undefined
  });

  const suggestions = useMemo(() => {
    if (!newActivity.title || editingId) return [];
    const uniqueTitles: string[] = Array.from(new Set(activities.map(a => a.title)));
    return uniqueTitles
      .filter(t => t.toLowerCase().includes((newActivity.title || '').toLowerCase()) && t !== newActivity.title)
      .slice(0, 5);
  }, [activities, newActivity.title, editingId]);

  const currentWeekActivities = activities.filter(a => a.week === week && a.year === year);
  
  const totalWeeklyInstances = useMemo(() => {
    return currentWeekActivities.reduce((acc, act) => acc + act.assignedDays.length, 0);
  }, [currentWeekActivities]);

  const domainWorkloadStats = useMemo(() => {
    return DOMAINS.map(d => {
      const domainActs = currentWeekActivities.filter(a => a.domain === d.id);
      const instances = domainActs.reduce((acc, act) => acc + act.assignedDays.length, 0);
      const percentage = totalWeeklyInstances === 0 ? 0 : Math.round((instances / totalWeeklyInstances) * 100);
      return { ...d, instances, percentage };
    });
  }, [currentWeekActivities, totalWeeklyInstances]);

  const openAddModal = (domain: DomainType) => {
    setEditingId(null);
    setActiveDomain(domain);
    setNewActivity({
      title: '',
      description: '',
      domain: domain,
      assignedDays: [0, 1, 2, 3, 4, 5],
      targetCount: 1,
      startTime: '',
      goalId: undefined
    });
    setIsModalOpen(true);
  };

  const openEditModal = (activity: Activity) => {
    setEditingId(activity.id);
    setActiveDomain(null);
    setNewActivity({ ...activity });
    setIsModalOpen(true);
  };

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
        assignedDays: newActivity.assignedDays?.length ? newActivity.assignedDays : [0, 1, 2, 3, 4, 5, 6],
        targetCount: Number(newActivity.targetCount) || 1,
        completedDates: [],
        startTime: newActivity.startTime || '',
        goalId: newActivity.goalId
      };
      setActivities([...activities, activity]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-12 pb-24">
      <div className="overflow-x-auto pb-12 custom-scrollbar">
        <div className="flex min-w-max gap-8 px-6 items-start">
          {DOMAINS.map(domain => {
            const domainActs = currentWeekActivities.filter(a => a.domain === domain.id);
            return (
              <div key={domain.id} className="w-80 bg-[#16423C]/40 rounded-[3rem] border border-white/5 flex flex-col shadow-2xl backdrop-blur-md shrink-0 transition-all hover:border-white/10 relative overflow-hidden group/card">
                
                <DomainIllustration domain={domain.id} colorClass={domain.color} />
                
                <div className="p-8 border-b border-white/5 bg-black/20 relative z-10">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-right">
                      <h3 className={`font-black text-2xl tracking-tight ${domain.color}`}>{domain.id}</h3>
                      <span className="text-[10px] text-gray-500 mt-1 font-black uppercase tracking-widest">{domainActs.length} أنشطة</span>
                    </div>
                    <button onClick={() => openAddModal(domain.id)} className="w-12 h-12 flex items-center justify-center bg-white/5 text-white hover:bg-emerald-500 hover:text-black rounded-2xl transition-all shadow-xl active:scale-95 border border-white/5">
                      <Plus size={24} />
                    </button>
                  </div>
                </div>
                
                <div className="p-6 space-y-4 relative z-10">
                  {domainActs.length > 0 ? (
                    domainActs.map(act => (
                      <div key={act.id} className="group bg-slate-900/60 p-5 rounded-3xl border border-white/5 hover:border-white/20 transition-all relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all flex gap-2">
                          <button onClick={() => setActivityToDelete(act)} className="p-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"><Trash2 size={14}/></button>
                          <button onClick={() => openEditModal(act)} className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl hover:bg-emerald-500 hover:text-black transition-all"><Pencil size={14}/></button>
                        </div>
                        <div className="text-right pr-2">
                          <h4 className="text-sm font-black text-gray-100 mb-2 leading-snug">{act.title}</h4>
                          <div className="flex items-center justify-end gap-3">
                            {act.startTime && (
                              <span className="text-[9px] font-black text-gray-500 bg-black/40 px-2 py-0.5 rounded-lg border border-white/5">
                                {act.startTime}
                              </span>
                            )}
                            <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg bg-black/20 ${domain.color}`}>
                              {act.assignedDays.length} أيام
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-12 text-center opacity-10 flex flex-col items-center gap-3">
                       <ActivityIcon size={32} />
                       <span className="text-xs font-black uppercase tracking-[0.2em]">خالٍ من الأنشطة</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 📊 Creative Circular Workload Statistics */}
      <div className="px-6">
         <div className="bg-[#0b1b19]/40 backdrop-blur-2xl p-10 md:p-14 rounded-[4rem] border border-white/10 shadow-3xl">
            <div className="flex items-center justify-between mb-12 flex-row-reverse">
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <h3 className="text-2xl font-black text-white">توزيع الجهود الأسبوعية</h3>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">نسبة التخطيط لكل مجال من إجمالي الوقت</p>
                </div>
                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                  <BarChart3 size={24} />
                </div>
              </div>
              <div className="hidden md:flex items-center gap-2 text-[10px] font-black text-emerald-500 bg-emerald-500/5 px-4 py-2 rounded-full border border-emerald-500/10">
                <Sparkles size={14} className="animate-pulse" /> تحليل ذكي للأحمال
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-10 justify-items-center">
                {domainWorkloadStats.map(stat => (
                  <CreativeCircularProgress 
                    key={stat.id} 
                    percentage={stat.percentage} 
                    colorClass={stat.color} 
                    label={stat.id} 
                  />
                ))}
            </div>
         </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 animate-in fade-in duration-300">
          <div className="bg-[#1e293b] w-full max-w-lg rounded-[3.5rem] shadow-2xl border border-white/10 flex flex-col max-h-[90vh] overflow-hidden">
            <div className="p-10 text-center border-b border-white/5 bg-slate-900/50">
              <h2 className="text-3xl font-black text-white">{editingId ? 'تعديل النشاط' : 'صياغة نشاط جديد'}</h2>
              <p className="text-gray-500 text-xs mt-2 font-black uppercase tracking-[0.2em]">{activeDomain || newActivity.domain}</p>
            </div>
            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar text-right">
              <div className="space-y-3 relative">
                <label className="block text-sm font-black text-gray-500 uppercase tracking-widest pr-2">اسم النشاط</label>
                <div className="relative">
                  <input 
                    className="w-full bg-black/30 border-2 border-white/5 rounded-[1.5rem] p-5 text-white text-right focus:border-emerald-500 outline-none transition-all text-lg shadow-inner" 
                    value={newActivity.title} 
                    onChange={e => setNewActivity({...newActivity, title: e.target.value})} 
                    placeholder="ما هو النشاط الجديد؟" 
                  />
                  {suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 z-10 bg-[#0f172a] border border-white/10 rounded-[1.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-top-2">
                       <div className="p-3 bg-white/5 text-[9px] font-black text-emerald-500 flex items-center gap-2">
                         <History size={12}/> أنشطة سابقة مشابهة:
                       </div>
                       {suggestions.map(s => {
                         const pastAct = activities.find(a => a.title === s);
                         return (
                          <button 
                            key={s} 
                            onClick={() => setNewActivity({...newActivity, title: s, domain: pastAct?.domain})}
                            className="w-full p-4 text-right hover:bg-emerald-500/10 text-white text-sm border-t border-white/5 transition-colors flex items-center justify-between group"
                          >
                            <span className="text-[10px] text-gray-500 font-bold group-hover:text-emerald-400">{pastAct?.domain}</span>
                            <span className="font-bold">{s}</span>
                          </button>
                         );
                       })}
                    </div>
                  )}
                </div>
              </div>
              <div className="pt-4 flex flex-col gap-4">
                <button onClick={handleSaveActivity} disabled={!newActivity.title} className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-30 text-white py-6 rounded-3xl font-black text-xl transition-all shadow-xl active:scale-95">حفظ التغييرات</button>
                <button onClick={() => setIsModalOpen(false)} className="w-full text-gray-500 font-black py-4 hover:text-white uppercase tracking-widest text-[10px]">إلغاء</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activityToDelete && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-[#1a0505] w-full max-w-sm rounded-[3rem] border border-red-900/30 p-12 text-center space-y-10 shadow-2xl">
              <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto animate-pulse"><AlertCircle size={40} /></div>
              <h3 className="text-3xl font-black text-white tracking-tight">هل أنت متأكد؟</h3>
              <div className="flex flex-col gap-4">
                 <button onClick={() => { setActivities(activities.filter(a => a.id !== activityToDelete.id)); setActivityToDelete(null); }} className="w-full bg-red-600 text-white py-5 rounded-2xl font-black text-lg active:scale-95 shadow-xl">نعم، احذف النشاط</button>
                 <button onClick={() => setActivityToDelete(null)} className="w-full text-gray-600 font-black hover:text-white transition-all uppercase tracking-widest text-[10px]">تراجع عن الحذف</button>
              </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DomainsView;
