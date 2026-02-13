import React, { useState, useMemo } from 'react';
import { FinancialRecord } from '../types';
import { generateId, getMonthFromWeek, ARABIC_MONTHS } from '../constants';
import { 
  ArrowDown, ArrowUp, DollarSign, Plus, Trash2, Calendar, Tag, 
  PieChart as PieChartIcon, BarChart3, TrendingUp, TrendingDown, 
  Filter, Globe, CalendarDays, Wallet, Activity, Pencil, X, Check, Save
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';

interface Props {
  week: number;
  year: number;
  records: FinancialRecord[];
  setRecords: (val: FinancialRecord[]) => void;
}

type FilterType = 'week' | 'month' | 'all';

const FinancialView: React.FC<Props> = ({ week, year, records, setRecords }) => {
  const [timeFilter, setTimeFilter] = useState<FilterType>('week');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [newTx, setNewTx] = useState<{type: 'income' | 'expense', amount: string, category: string, date: string}>({
    type: 'expense',
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0]
  });

  const currentMonthIdx = useMemo(() => getMonthFromWeek(week, year), [week, year]);

  const filteredRecords = useMemo(() => {
    let baseRecords = [...records].sort((a, b) => b.date.localeCompare(a.date));
    if (timeFilter === 'week') {
      return baseRecords.filter(r => r.week === week && r.year === year);
    } else if (timeFilter === 'month') {
      return baseRecords.filter(r => r.year === year && getMonthFromWeek(r.week, r.year) === currentMonthIdx);
    }
    return baseRecords;
  }, [records, timeFilter, week, year, currentMonthIdx]);

  const stats = useMemo(() => {
    const income = filteredRecords.filter(r => r.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
    const expense = filteredRecords.filter(r => r.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
    return { income, expense, balance: income - expense };
  }, [filteredRecords]);

  const pieData = [
    { name: 'الدخل', value: stats.income, color: '#10b981' },
    { name: 'المصاريف', value: stats.expense, color: '#ef4444' }
  ].filter(d => d.value > 0);

  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    filteredRecords.filter(r => r.type === 'expense').forEach(r => {
      categories[r.category] = (categories[r.category] || 0) + r.amount;
    });
    return Object.entries(categories)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [filteredRecords]);

  const handleSave = () => {
    if(!newTx.amount || !newTx.category) return;
    
    if (editingId) {
      setRecords(records.map(r => r.id === editingId ? {
        ...r,
        type: newTx.type,
        amount: parseFloat(newTx.amount),
        category: newTx.category,
        date: new Date(newTx.date).toISOString()
      } : r));
      setEditingId(null);
    } else {
      const record: FinancialRecord = {
        id: generateId(),
        type: newTx.type,
        amount: parseFloat(newTx.amount),
        category: newTx.category,
        date: new Date(newTx.date).toISOString(),
        week,
        year
      };
      setRecords([record, ...records]);
    }
    
    setNewTx({ 
      type: 'expense', 
      amount: '', 
      category: '', 
      date: new Date().toISOString().split('T')[0] 
    });
  };

  const startEdit = (rec: FinancialRecord) => {
    setEditingId(rec.id);
    setNewTx({
      type: rec.type,
      amount: rec.amount.toString(),
      category: rec.category,
      date: rec.date.split('T')[0]
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setNewTx({ 
      type: 'expense', 
      amount: '', 
      category: '', 
      date: new Date().toISOString().split('T')[0] 
    });
  };

  const deleteRecord = (id: string) => {
    if(confirm('هل أنت متأكد من حذف هذا السجل المالي؟')) {
      setRecords(records.filter(r => r.id !== id));
      if (editingId === id) cancelEdit();
    }
  };

  const periodLabel = timeFilter === 'week' ? `الأسبوع ${week}` : timeFilter === 'month' ? `شهر ${ARABIC_MONTHS[currentMonthIdx]}` : 'السجل الكامل';

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-32 px-2 animate-in fade-in duration-700">
      
      {/* 🧭 Header & Time Filter */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-[#0d1b1a]/80 backdrop-blur-3xl p-8 rounded-[3.5rem] border border-white/10 shadow-2xl">
         <div className="flex items-center gap-5 text-right">
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 rounded-2xl flex items-center justify-center text-emerald-400 border border-emerald-500/20 shadow-inner">
              <Wallet size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">المركز المالي</h2>
              <p className="text-[11px] font-black text-emerald-500/60 uppercase tracking-widest mt-1">إدارة وتحليل التدفقات لـ {periodLabel}</p>
            </div>
         </div>

         <div className="bg-black/40 p-1.5 rounded-full border border-white/5 flex items-center gap-1 shadow-inner">
            {[ 
              { id: 'week', label: 'الأسبوع', icon: CalendarDays }, 
              { id: 'month', label: 'الشهر', icon: Filter }, 
              { id: 'all', label: 'الكل', icon: Globe } 
            ].map((f) => (
              <button 
                key={f.id} 
                onClick={() => setTimeFilter(f.id as FilterType)} 
                className={`flex items-center gap-2 px-8 py-3.5 rounded-full text-[11px] font-black transition-all duration-500 ${timeFilter === f.id ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-black shadow-xl scale-105' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
              >
                <f.icon size={16} />
                <span>{f.label}</span>
              </button>
            ))}
         </div>
      </div>

      {/* 📝 Record/Edit Transaction Section (NOW AT THE TOP) */}
      <div className={`relative group p-1 transition-all duration-700 rounded-[4rem] ${editingId ? 'bg-emerald-500/20 ring-2 ring-emerald-500/50' : 'bg-transparent'}`}>
        <div className="bg-gradient-to-br from-[#16423C]/60 to-black/80 backdrop-blur-3xl p-10 md:p-14 rounded-[3.8rem] border border-white/10 shadow-2xl overflow-hidden relative">
          {editingId && <div className="absolute top-8 left-8 flex items-center gap-2 text-emerald-400 font-black text-[10px] uppercase tracking-widest animate-pulse"><Pencil size={14}/> وضع التعديل نشط</div>}
          
          <div className="flex items-center gap-5 mb-12 flex-row-reverse relative z-10">
             <div className={`w-16 h-16 ${editingId ? 'bg-emerald-500 text-black' : 'bg-emerald-500/10 text-emerald-400'} rounded-[2rem] flex items-center justify-center shadow-2xl border border-emerald-500/20 transition-all duration-500`}>
               {editingId ? <Save size={32} /> : <Plus size={32} />}
             </div>
             <div className="text-right">
               <h3 className="text-3xl font-black text-white">{editingId ? 'تعديل السجل' : 'تسجيل حركة مالية'}</h3>
               <p className="text-[11px] text-gray-500 font-black uppercase tracking-widest mt-2">أدخل تفاصيل المعاملة بدقة لضمان دقة التحليل</p>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-end relative z-10">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-500 uppercase pr-3">نوع العملية</label>
              <div className="flex gap-2 p-1.5 bg-black/60 rounded-3xl border border-white/5 shadow-inner">
                <button onClick={() => setNewTx({...newTx, type: 'expense'})} className={`flex-1 py-4 rounded-2xl font-black text-[10px] transition-all duration-500 ${newTx.type === 'expense' ? 'bg-red-500 text-white shadow-xl scale-105' : 'text-gray-500 hover:text-white'}`}>مصاريف</button>
                <button onClick={() => setNewTx({...newTx, type: 'income'})} className={`flex-1 py-4 rounded-2xl font-black text-[10px] transition-all duration-500 ${newTx.type === 'income' ? 'bg-emerald-500 text-black shadow-xl scale-105' : 'text-gray-500 hover:text-white'}`}>دخل</button>
              </div>
            </div>
            
            <div className="space-y-3 text-right">
              <label className="text-[10px] font-black text-gray-500 uppercase pr-3">التصنيف أو البند</label>
              <input 
                type="text" 
                placeholder="أين تم الصرف؟" 
                value={newTx.category}
                onChange={e => setNewTx({...newTx, category: e.target.value})}
                className="w-full bg-black/50 border-2 border-white/5 rounded-3xl p-5 text-white text-right focus:border-emerald-500 outline-none transition-all shadow-inner text-lg"
              />
            </div>
            
            <div className="space-y-3 text-right">
              <label className="text-[10px] font-black text-gray-500 uppercase pr-3">المبلغ النقدي</label>
              <input 
                type="number" 
                placeholder="0.00" 
                value={newTx.amount}
                onChange={e => setNewTx({...newTx, amount: e.target.value})}
                className="w-full bg-black/50 border-2 border-white/5 rounded-3xl p-5 text-white text-center font-mono focus:border-emerald-500 outline-none transition-all shadow-inner text-2xl"
              />
            </div>

            <div className="space-y-3 text-right">
              <label className="text-[10px] font-black text-gray-500 uppercase pr-3">تاريخ العملية</label>
              <input 
                type="date" 
                value={newTx.date}
                onChange={e => setNewTx({...newTx, date: e.target.value})}
                className="w-full bg-black/50 border-2 border-white/5 rounded-3xl p-5 text-white text-center focus:border-emerald-500 outline-none transition-all shadow-inner [color-scheme:dark]"
              />
            </div>
          </div>

          <div className="flex gap-4 mt-12 relative z-10">
            {editingId && (
              <button 
                onClick={cancelEdit}
                className="flex-1 bg-white/5 hover:bg-white/10 text-gray-400 font-black py-6 rounded-[2.5rem] transition-all flex items-center justify-center gap-3 border border-white/5"
              >
                <X size={20} /> إلغاء التعديل
              </button>
            )}
            <button 
               onClick={handleSave}
               disabled={!newTx.amount || !newTx.category}
               className={`flex-[2] ${editingId ? 'bg-blue-500 text-white' : 'bg-emerald-500 text-black'} hover:opacity-90 disabled:opacity-30 font-black py-6 rounded-[2.5rem] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-4 text-2xl group`}
            >
              {editingId ? <Save size={28} /> : <Check size={28} strokeWidth={3} />}
              <span>{editingId ? 'حفظ التعديلات المحدثة' : 'تأكيد العملية المالية'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 📊 Analytics Dashboard Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Pie Chart: Income vs Expense */}
        <div className="lg:col-span-1 bg-[#0b1b19]/60 backdrop-blur-3xl p-10 rounded-[3.5rem] border border-white/10 shadow-2xl flex flex-col items-center group">
          <div className="flex items-center gap-3 mb-10 self-end">
            <span className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em]">توازن التدفقات</span>
            <PieChartIcon size={20} className="text-emerald-500 group-hover:rotate-45 transition-transform duration-700" />
          </div>
          
          <div className="w-full h-[280px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={10}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} className="filter drop-shadow-lg" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0d1b1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1.5rem', color: '#fff', textAlign: 'right' }}
                  itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-[11px] font-black text-gray-500 uppercase tracking-widest mb-1">الصافي</span>
               <span className={`text-3xl font-black font-mono ${stats.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                 {stats.balance.toLocaleString()}
               </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 w-full mt-10">
             <div className="flex items-center justify-between bg-emerald-500/5 p-5 rounded-3xl border border-emerald-500/10 hover:bg-emerald-500/10 transition-colors">
                <span className="text-xl font-black text-emerald-400 font-mono">+{stats.income.toLocaleString()}</span>
                <span className="text-[11px] font-black text-emerald-500/60 uppercase tracking-widest">إجمالي الدخل</span>
             </div>
             <div className="flex items-center justify-between bg-red-500/5 p-5 rounded-3xl border border-red-500/10 hover:bg-red-500/10 transition-colors">
                <span className="text-xl font-black text-red-400 font-mono">-{stats.expense.toLocaleString()}</span>
                <span className="text-[11px] font-black text-red-500/60 uppercase tracking-widest">إجمالي المصاريف</span>
             </div>
          </div>
        </div>

        {/* Bar Chart: Expenses by Category */}
        <div className="lg:col-span-2 bg-[#0b1b19]/60 backdrop-blur-3xl p-10 rounded-[3.5rem] border border-white/10 shadow-2xl flex flex-col group">
          <div className="flex items-center justify-between mb-10 flex-row-reverse">
             <div className="flex items-center gap-3">
                <span className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em]">تحليل المصاريف</span>
                <BarChart3 size={20} className="text-emerald-500" />
             </div>
             <div className="flex items-center gap-2 text-[10px] font-black text-emerald-400/50 bg-emerald-500/5 px-4 py-1.5 rounded-full border border-emerald-500/10">
               <TrendingUp size={12}/> الأعلى استهلاكاً
             </div>
          </div>

          <div className="flex-1 min-h-[350px] w-full">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={100} 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: '900' }}
                    textAnchor="end"
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(16,185,129,0.05)' }}
                    contentStyle={{ backgroundColor: '#0d1b1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1.5rem', textAlign: 'right' }}
                    itemStyle={{ color: '#fff', fontSize: '12px' }}
                  />
                  <Bar dataKey="value" fill="url(#barGradient)" radius={[0, 15, 15, 0]} barSize={25}>
                     <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#065f46" />
                          <stop offset="100%" stopColor="#10b981" />
                        </linearGradient>
                     </defs>
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-20 gap-6">
                <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center"><Activity size={48} /></div>
                <span className="text-xl font-black tracking-widest uppercase">لا توجد بيانات للرسم البياني</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 📜 Transactions List Section */}
      <div className="space-y-8">
         <div className="flex items-center justify-between px-10 flex-row-reverse">
            <div className="flex items-center gap-4">
              <h3 className="text-2xl font-black text-white">سجل العمليات التاريخي</h3>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></div>
            </div>
            <div className="flex items-center gap-3">
               <span className="text-[11px] text-gray-500 font-black uppercase tracking-widest">{filteredRecords.length} عملية مدرجة</span>
               {filteredRecords.length > 0 && <span className="text-[10px] text-emerald-500/40 font-bold border-l border-white/10 pl-3">مرتبة تنازلياً</span>}
            </div>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredRecords.length === 0 ? (
               <div className="md:col-span-2 py-40 text-center bg-black/20 rounded-[4rem] border border-dashed border-white/10 opacity-30 flex flex-col items-center justify-center gap-8 group hover:border-emerald-500/20 transition-all duration-1000">
                 <div className="relative">
                   <Tag size={80} strokeWidth={1} className="group-hover:scale-110 transition-transform duration-700" />
                   <div className="absolute -top-4 -right-4 w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center animate-pulse"><Plus size={24}/></div>
                 </div>
                 <div className="space-y-2">
                   <span className="text-2xl font-black block">السجل المالي فارغ</span>
                   <span className="text-sm font-medium text-gray-500">ابدأ بإضافة أول معاملة مالية من النموذج أعلاه</span>
                 </div>
               </div>
            ) : (
               filteredRecords.map(rec => (
                 <div key={rec.id} className={`group relative bg-[#0d1b1a]/90 backdrop-blur-xl border-2 transition-all duration-500 rounded-[3rem] p-8 shadow-2xl overflow-hidden flex flex-row-reverse items-center justify-between ${editingId === rec.id ? 'border-emerald-500 shadow-emerald-500/20' : 'border-white/5 hover:border-emerald-500/30'}`}>
                    <div className={`absolute top-0 right-0 w-2.5 h-full ${rec.type === 'income' ? 'bg-emerald-500' : 'bg-red-500'} opacity-80 shadow-[0_0_15px_rgba(0,0,0,0.5)]`}></div>
                    
                    <div className="flex items-center gap-6 flex-row-reverse text-right">
                       <div className={`w-16 h-16 rounded-[1.8rem] flex items-center justify-center ${rec.type === 'income' ? 'bg-emerald-500/10 text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.1)]' : 'bg-red-500/10 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.1)]'} border border-white/5 transition-all group-hover:scale-110 duration-500`}>
                          {rec.type === 'income' ? <ArrowUp size={28}/> : <ArrowDown size={28}/>}
                       </div>
                       <div>
                          <h4 className="font-black text-white text-xl group-hover:text-emerald-400 transition-colors">{rec.category}</h4>
                          <div className="flex items-center gap-5 text-[11px] text-gray-500 font-black mt-3 flex-row-reverse">
                             <span className="flex items-center gap-2 bg-black/40 px-3 py-1 rounded-full"><Calendar size={14} className="text-emerald-500/50" /> {new Date(rec.date).toLocaleDateString('ar-SA')}</span>
                             <span className={`px-4 py-1 rounded-full border-2 ${rec.type === 'income' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' : 'bg-red-500/5 border-red-500/20 text-red-400'}`}>
                               {rec.type === 'income' ? 'دخل مضاف' : 'مصروفات'}
                             </span>
                          </div>
                       </div>
                    </div>
                    
                    <div className="flex flex-col items-start gap-4">
                       <div className={`text-3xl font-black font-mono tracking-tighter ${rec.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                          {rec.type === 'income' ? '+' : '-'}{rec.amount.toLocaleString()}
                       </div>
                       <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0 duration-500">
                          <button 
                            onClick={() => startEdit(rec)} 
                            className="p-3 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-black rounded-2xl transition-all shadow-lg"
                            title="تعديل السجل"
                          >
                             <Pencil size={18} />
                          </button>
                          <button 
                            onClick={() => deleteRecord(rec.id)} 
                            className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all shadow-lg"
                            title="حذف السجل"
                          >
                             <Trash2 size={18} />
                          </button>
                       </div>
                    </div>
                 </div>
               ))
            )}
         </div>
      </div>
    </div>
  );
};

export default FinancialView;