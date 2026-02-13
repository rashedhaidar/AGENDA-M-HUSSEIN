import React, { useState, useMemo } from 'react';
import { WritingEntry } from '../types';
import { generateId, getWeekDateRange, formatDateArabic } from '../constants';
import { format, isSameDay } from 'date-fns';
import { Calendar, Sparkles, Heart, Footprints, MessageSquare, Plus, Trash2, X } from 'lucide-react';

interface Props {
  week: number;
  year: number;
  writings: WritingEntry[];
  setWritings: (val: WritingEntry[]) => void;
}

const WritingsView: React.FC<Props> = ({ week, year, writings, setWritings }) => {
  // Monday to Sunday
  const weekDays = useMemo(() => getWeekDateRange(week, year), [week, year]);
  
  const [selectedDateIdx, setSelectedDateIdx] = useState(() => {
    const today = new Date();
    const idx = weekDays.findIndex(day => isSameDay(day, today));
    return idx === -1 ? 0 : idx;
  });
  
  const activeDate = weekDays[selectedDateIdx];
  const activeDateStr = format(activeDate, 'yyyy-MM-dd');

  const entry = writings.find(w => w.date === activeDateStr) || {
    id: generateId(),
    date: activeDateStr,
    week,
    year,
    blessings: ['', '', '', '', ''],
    freeWriting: '',
    decisions: [],
    positives: []
  };

  const updateEntry = (updatedFields: Partial<WritingEntry>) => {
    const newEntry = { ...entry, ...updatedFields };
    const index = writings.findIndex(w => w.date === activeDateStr);
    
    if (index >= 0) {
      const newWritings = [...writings];
      newWritings[index] = newEntry;
      setWritings(newWritings);
    } else {
      setWritings([...writings, newEntry]);
    }
  };

  const handleArrayUpdate = (field: 'decisions' | 'positives' | 'blessings', index: number, val: string) => {
    const arr = [...(entry[field] || [])];
    arr[index] = val;
    updateEntry({ [field]: arr });
  };

  const addField = (field: 'decisions' | 'positives' | 'blessings') => {
    const arr = [...(entry[field] || []), ''];
    updateEntry({ [field]: arr });
  };

  const removeField = (field: 'decisions' | 'positives' | 'blessings', index: number) => {
    const arr = (entry[field] || []).filter((_, i) => i !== index);
    updateEntry({ [field]: arr });
  };

  const dayNames = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];

  return (
    <div className="max-w-6xl mx-auto pb-20 space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/5 shadow-2xl overflow-x-auto no-scrollbar">
        <div className="flex justify-between items-center gap-4 min-w-max md:min-w-0">
          {weekDays.map((day, idx) => {
            const isSelected = selectedDateIdx === idx;
            const hasData = writings.some(w => w.date === format(day, 'yyyy-MM-dd') && (w.freeWriting || w.blessings.some(b => b.trim() !== '')));
            
            return (
              <button
                key={idx}
                onClick={() => setSelectedDateIdx(idx)}
                className={`
                  flex flex-col items-center justify-center p-4 rounded-3xl transition-all relative group
                  ${isSelected 
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg scale-110' 
                    : 'bg-black/20 text-gray-400 hover:bg-white/5'}
                `}
              >
                <span className="text-[10px] font-bold opacity-60 mb-1">{dayNames[idx]}</span>
                <span className="text-lg font-black">{format(day, 'd')}</span>
                {hasData && !isSelected && <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-500/10 rounded-full text-emerald-500 mb-2">
           <Calendar size={24} />
        </div>
        <h2 className="text-2xl font-black text-white">يوميات الإنجاز لليوم</h2>
        <p className="text-emerald-400 font-bold">{formatDateArabic(activeDate)}</p>
        <div className="flex justify-center mt-2">
           <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20">تتم المزامنة والحفظ آلياً...</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* قسم النعم المحدث */}
        <div className="bg-[#113f36]/40 backdrop-blur-md p-8 rounded-[3rem] border border-white/5 shadow-xl space-y-6 group">
          <h3 className="font-black text-xl text-yellow-300 flex items-center gap-3">
            <Sparkles size={24} /> نِعم ممتن لها:
          </h3>
          <div className="space-y-4">
             {entry.blessings.map((b, i) => (
               <div key={i} className="relative flex gap-2 items-center group/field">
                 <div className="relative flex-1">
                   <input
                     className="w-full bg-black/30 border-b-2 border-emerald-900/50 rounded-2xl p-4 pr-12 text-sm text-gray-200 focus:border-yellow-500 outline-none transition-all placeholder-white/10"
                     placeholder={`نِعمة رقم ${i+1}...`}
                     value={b}
                     onChange={e => handleArrayUpdate('blessings', i, e.target.value)}
                   />
                   <span className="absolute right-4 top-1/2 -translate-y-1/2 text-yellow-500/40 font-bold text-[10px]">
                     #{String(i + 1).padStart(2, '0')}
                   </span>
                 </div>
                 {entry.blessings.length > 1 && (
                   <button 
                     onClick={() => removeField('blessings', i)} 
                     className="text-gray-600 hover:text-red-500 transition-colors p-2"
                   >
                     <X size={18} />
                   </button>
                 )}
               </div>
             ))}
             <button 
               onClick={() => addField('blessings')} 
               className="w-full py-4 border-2 border-dashed border-yellow-500/10 rounded-2xl text-[10px] font-black text-yellow-500/40 hover:text-yellow-400 hover:border-yellow-500/30 transition-all flex items-center justify-center gap-2"
             >
               <Plus size={14} /> إضافة نعمة أخرى
             </button>
          </div>
        </div>

        <div className="bg-[#113f36]/40 backdrop-blur-md p-8 rounded-[3rem] border border-white/5 shadow-xl space-y-6">
          <h3 className="font-black text-xl text-pink-300 flex items-center gap-3">
            <Heart size={24} /> إنجازات معنوية وإيجابيات:
          </h3>
          <div className="space-y-3">
             {entry.positives.map((p, idx) => (
               <div key={idx} className="flex gap-2 group">
                  <input
                    className="flex-1 bg-black/30 border-b-2 border-pink-900/50 rounded-2xl p-4 text-sm text-gray-200 focus:border-pink-500 outline-none transition-all"
                    value={p}
                    onChange={e => handleArrayUpdate('positives', idx, e.target.value)}
                    placeholder="موقف إيجابي أو انتصار صغير..."
                  />
                  <button onClick={() => removeField('positives', idx)} className="text-pink-900 hover:text-red-500 p-2">×</button>
               </div>
             ))}
             <button onClick={() => addField('positives')} className="w-full py-3 border-2 border-dashed border-pink-900/20 rounded-2xl text-[10px] font-bold text-pink-500/40 hover:text-pink-400 hover:border-pink-500/30 transition-all">+ إضافة إيجابية</button>
          </div>
        </div>

        <div className="md:col-span-2 bg-[#113f36]/40 backdrop-blur-md p-8 rounded-[3rem] border border-white/5 shadow-xl space-y-4">
          <h3 className="font-black text-xl text-blue-300 flex items-center gap-3">
            <MessageSquare size={24} /> تدفق الأفكار والكتابة الحرة:
          </h3>
          <textarea
             className="w-full bg-black/30 border-2 border-emerald-900/20 rounded-[2.5rem] p-8 text-base text-gray-200 focus:border-blue-500 outline-none min-h-[250px] leading-relaxed resize-none shadow-inner"
             placeholder="افرغ ما في جعبتك لهذا اليوم..."
             value={entry.freeWriting}
             onChange={e => updateEntry({ freeWriting: e.target.value })}
          ></textarea>
        </div>

        <div className="md:col-span-2 bg-[#43291F]/40 backdrop-blur-md p-8 rounded-[3rem] border border-white/5 shadow-xl space-y-6">
          <h3 className="font-black text-xl text-orange-400 flex items-center gap-3">
            <Footprints size={24} /> قرارات اليوم الحاسمة:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {entry.decisions.map((dec, idx) => (
               <div key={idx} className="flex gap-2">
                  <input
                    className="flex-1 bg-black/30 border-b-2 border-orange-900/50 rounded-2xl p-4 text-sm text-gray-200 focus:border-orange-500 outline-none transition-all"
                    value={dec}
                    onChange={e => handleArrayUpdate('decisions', idx, e.target.value)}
                    placeholder="قرار للالتزام به..."
                  />
                  <button onClick={() => removeField('decisions', idx)} className="text-orange-900 hover:text-orange-500 p-2">×</button>
               </div>
            ))}
            <button onClick={() => addField('decisions')} className="flex items-center justify-center p-4 border-2 border-dashed border-orange-900/20 rounded-2xl text-[10px] font-bold text-orange-400/30 hover:text-orange-400 transition-all">
              + إضافة قرار
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WritingsView;