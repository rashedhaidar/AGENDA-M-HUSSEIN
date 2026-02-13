import React, { useState, useMemo } from 'react';
import { Goal, DOMAINS, DomainType, Activity } from '../types';
import { generateId } from '../constants';
import { Plus, ChevronDown, ChevronUp, Trash2, X, Target, Calendar, CheckCircle2, Clock, ListChecks } from 'lucide-react';

interface Props {
  goals: Goal[];
  setGoals: (val: Goal[]) => void;
  activities: Activity[];
}

const GoalsView: React.FC<Props> = ({ goals, setGoals, activities }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null);

  // New Goal Form State
  const [newGoal, setNewGoal] = useState<Partial<Goal>>({
    title: '',
    description: '',
    domain: 'مهني',
    deadline: '',
  });

  const handleAddGoal = () => {
    if (!newGoal.title) return;
    const goal: Goal = {
      id: generateId(),
      title: newGoal.title,
      description: newGoal.description,
      domain: (newGoal.domain as DomainType) || 'مهني',
      deadline: newGoal.deadline,
      progress: 0,
      subTasks: []
    };
    setGoals([...goals, goal]);
    setNewGoal({ title: '', description: '', domain: 'مهني', deadline: '' });
    setIsModalOpen(false);
  };

  const deleteGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  return (
    <div className="space-y-12 pb-20 max-w-5xl mx-auto px-4 animate-in fade-in duration-700">
      {/* Strategic Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-8 bg-gradient-to-r from-slate-900 to-slate-800 p-8 rounded-[3rem] border border-white/5 shadow-2xl">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-yellow-500/10 rounded-3xl flex items-center justify-center text-yellow-500 shadow-xl border border-yellow-500/20">
            <Target size={36} />
          </div>
          <div className="text-right">
            <h2 className="text-4xl font-black text-white">رؤيتي الاستراتيجية</h2>
            <p className="text-gray-400 text-sm mt-1">تتبع المسار الطويل وتحقق من خطواتك الكبرى</p>
          </div>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-gradient-to-br from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black font-black px-10 py-4 rounded-[2rem] flex items-center gap-3 transition-all shadow-[0_10px_30px_rgba(234,179,8,0.3)] active:scale-95 text-xl"
        >
          <Plus size={24} />
          هدف جديد
        </button>
      </div>

      {/* Goals List */}
      <div className="grid grid-cols-1 gap-6">
        {goals.map(goal => {
          const linkedActs = activities.filter(a => a.goalId === goal.id);
          
          // Calculate Progress
          let totalAssignedInstances = 0;
          let totalCompletedInstances = 0;
          linkedActs.forEach(act => {
             totalAssignedInstances += act.assignedDays.length;
             totalCompletedInstances += act.completedDates.length;
          });
          const calculatedProgress = totalAssignedInstances === 0 ? 0 : Math.round((totalCompletedInstances / totalAssignedInstances) * 100);

          return (
            <div key={goal.id} className="bg-[#16423C]/30 backdrop-blur-xl rounded-[2.5rem] overflow-hidden border border-white/5 transition-all hover:border-white/10 shadow-xl">
              <div 
                className="p-8 flex flex-col md:flex-row items-center justify-between cursor-pointer gap-6 group"
                onClick={() => setExpandedGoal(expandedGoal === goal.id ? null : goal.id)}
              >
                 <div className="flex items-center gap-8 flex-1 text-right w-full">
                   <div className="w-20 h-20 rounded-[2rem] bg-black/40 flex items-center justify-center text-4xl shadow-inner border border-white/5 group-hover:scale-110 transition-transform duration-500">
                      <span>{DOMAINS.find(d => d.id === goal.domain)?.icon === 'briefcase' ? '📈' : '🔭'}</span>
                   </div>
                   <div className="flex-1 space-y-4">
                     <div className="flex items-center gap-3">
                       <h3 className="font-black text-3xl text-white group-hover:text-yellow-400 transition-colors">{goal.title}</h3>
                       <span className="text-[10px] bg-white/5 px-3 py-1 rounded-full text-gray-400 border border-white/5">{goal.domain}</span>
                     </div>
                     <div className="flex items-center gap-4 w-full">
                        <div className="flex-1 h-2 bg-black/50 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all duration-1000" style={{width: `${calculatedProgress}%`}}></div>
                        </div>
                        <span className="text-lg font-black text-emerald-400 font-mono">{calculatedProgress}%</span>
                     </div>
                   </div>
                 </div>
                 <div className="flex items-center gap-6">
                   <div className="hidden lg:flex flex-col items-center">
                      <span className="text-[10px] text-gray-500 uppercase tracking-tighter">الأنشطة المرتبطة</span>
                      <span className="text-xl font-black text-white">{linkedActs.length}</span>
                   </div>
                   <div className={`w-10 h-10 rounded-full border border-white/10 flex items-center justify-center transition-all ${expandedGoal === goal.id ? 'bg-white/10 rotate-180' : 'bg-transparent'}`}>
                      <ChevronDown size={20} className="text-gray-400"/>
                   </div>
                 </div>
              </div>

              {expandedGoal === goal.id && (
                <div className="bg-black/30 p-10 border-t border-white/5 space-y-10 animate-in slide-in-from-top-6 duration-500">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-4">
                        <h4 className="text-sm font-black text-yellow-500 uppercase flex items-center gap-2">
                           <Target size={16}/> الرؤية والوصف
                        </h4>
                        <p className="text-gray-300 text-lg leading-relaxed font-medium italic">"{goal.description || 'لا يوجد وصف متاح لهذا الهدف'}"</p>
                        {goal.deadline && (
                          <div className="inline-flex items-center gap-3 bg-white/5 px-4 py-2 rounded-xl text-orange-200 text-sm">
                            <Calendar size={16} />
                            <span>الموعد النهائي: {goal.deadline}</span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-6">
                        <h4 className="text-sm font-black text-emerald-500 uppercase flex items-center gap-2">
                           <ListChecks size={16}/> الأنشطة التنفيذية
                        </h4>
                        <div className="space-y-3">
                          {linkedActs.length === 0 ? (
                            <div className="text-center py-10 bg-white/5 rounded-3xl border border-dashed border-white/10 opacity-30 text-sm italic">لا توجد أنشطة مرتبطة بهذا الهدف في الأسبوع الحالي</div>
                          ) : (
                            linkedActs.map(act => (
                              <div key={act.id} className="flex items-center justify-between bg-black/20 p-5 rounded-2xl border border-white/5 hover:border-emerald-500/30 transition-all">
                                 <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
                                       {act.completedDates.length === act.assignedDays.length ? <CheckCircle2 size={20}/> : <Clock size={20}/>}
                                    </div>
                                    <div className="text-right">
                                       <div className="text-base font-black text-white">{act.title}</div>
                                       <div className="text-[10px] text-gray-500">{act.assignedDays.length} أيام في الأسبوع</div>
                                    </div>
                                 </div>
                                 <div className="text-right">
                                    <div className="text-xs font-black text-emerald-400 font-mono">{act.completedDates.length}/{act.assignedDays.length}</div>
                                    <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden mt-1">
                                       <div className="h-full bg-emerald-500" style={{width: `${(act.completedDates.length/act.assignedDays.length)*100}%`}}></div>
                                    </div>
                                 </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                   </div>

                   <div className="pt-8 border-t border-white/5 flex justify-between items-center">
                     <p className="text-[10px] text-gray-600">ID: {goal.id}</p>
                     <button 
                       onClick={(e) => { e.stopPropagation(); deleteGoal(goal.id); }}
                       className="group flex items-center gap-2 text-red-500/30 hover:text-red-500 text-xs transition-all p-3 rounded-xl hover:bg-red-500/5 font-bold"
                     >
                       <Trash2 size={16} className="group-hover:animate-shake" />
                       إلغاء الهدف
                     </button>
                   </div>
                </div>
              )}
            </div>
          );
        })}

        {goals.length === 0 && (
          <div className="text-center py-32 flex flex-col items-center gap-8 opacity-20">
            <Target size={120} strokeWidth={1}/>
            <div className="space-y-2">
              <p className="text-3xl font-black">ساحة الأهداف خالية</p>
              <p className="text-lg">ما هي قمة الجبل التي تريد الوصول إليها؟</p>
            </div>
          </div>
        )}
      </div>

      {/* Add Goal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 animate-in fade-in duration-500">
          <div className="bg-[#1e1b4b] w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border border-white/10 flex flex-col max-h-[90vh]">
            <div className="relative p-10 text-center border-b border-white/5 bg-gradient-to-r from-[#1e1b4b] via-[#2d2a5d] to-[#1e1b4b]">
              <h2 className="text-3xl font-black text-white">صياغة هدف استراتيجي</h2>
              <button onClick={() => setIsModalOpen(false)} className="absolute right-10 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors">
                <X size={32}/>
              </button>
            </div>

            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar text-right">
              <div className="space-y-3">
                <label className="block text-sm font-black text-gray-400">عنوان الهدف</label>
                <input autoFocus className="w-full bg-black/20 border-2 border-white/5 rounded-2xl p-6 text-white text-right placeholder-white/5 focus:border-yellow-500 outline-none transition-all text-xl" value={newGoal.title} onChange={e => setNewGoal({...newGoal, title: e.target.value})} placeholder="ما الذي تريد تحقيقه فعلياً؟" />
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-black text-gray-400">الوصف والقيم الدافعة</label>
                <textarea className="w-full bg-black/20 border-2 border-white/5 rounded-2xl p-6 text-white text-right placeholder-white/5 focus:border-yellow-500 outline-none transition-all min-h-[150px] resize-none text-base leading-relaxed" value={newGoal.description} onChange={e => setNewGoal({...newGoal, description: e.target.value})} placeholder="لماذا هذا الهدف محوري في حياتك؟" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="block text-sm font-black text-gray-400">مجال التركيز</label>
                  <select className="w-full bg-black/20 border-2 border-white/5 rounded-2xl p-6 text-white text-right outline-none focus:border-yellow-500 transition-all appearance-none cursor-pointer" value={newGoal.domain} onChange={e => setNewGoal({...newGoal, domain: e.target.value as DomainType})}>
                    {DOMAINS.map(d => <option key={d.id} value={d.id} className="bg-[#1e1b4b] text-white">{d.id}</option>)}
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="block text-sm font-black text-gray-400">تاريخ الإنجاز المتوقع</label>
                  <input type="date" className="w-full bg-black/20 border-2 border-white/5 rounded-2xl p-6 text-white text-right outline-none focus:border-yellow-500 transition-all [color-scheme:dark]" value={newGoal.deadline} onChange={e => setNewGoal({...newGoal, deadline: e.target.value})} />
                </div>
              </div>

              <button onClick={handleAddGoal} disabled={!newGoal.title} className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 disabled:opacity-30 text-black py-6 rounded-[2rem] font-black text-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-4 mt-4">
                <Plus size={30} strokeWidth={3}/>
                اعتماد الهدف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalsView;
