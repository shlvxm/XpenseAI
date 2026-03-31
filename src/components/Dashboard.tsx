import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Pencil, Trash2, X } from 'lucide-react';
import { Expense } from '../types';
import { format } from 'date-fns';

interface DashboardProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

const COLORS = ['#00E5FF', '#FFFFFF', '#0FF', '#E0E0E0', '#F5F5F5'];

export default function Dashboard({ expenses, onEdit, onDelete }: DashboardProps) {
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const totalSpend = useMemo(() => expenses.reduce((sum, e) => sum + e.amount, 0), [expenses]);
  
  const categoryData = useMemo(() => {
    const data: Record<string, number> = {};
    expenses.forEach(e => {
      data[e.category] = (data[e.category] || 0) + e.amount;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const sortedExpenses = useMemo(() => [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [expenses]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div className="card-neon p-6 rounded-xl flex flex-col items-center justify-center text-center">
          <h3 className="text-xs font-mono text-[#E0E0E0] tracking-[0.2em] uppercase mb-2">Total Spending</h3>
          <p className="text-3xl sm:text-4xl font-bold text-[#00E5FF] highlight-neon font-mono">₹{totalSpend.toFixed(2)}</p>
        </div>
        <div className="card-neon p-6 rounded-xl flex flex-col items-center justify-center text-center">
          <h3 className="text-xs font-mono text-[#E0E0E0] tracking-[0.2em] uppercase mb-2">Total Transactions</h3>
          <p className="text-3xl sm:text-4xl font-bold text-[#00E5FF] highlight-neon font-mono">{expenses.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <div className="card-neon p-6 rounded-xl">
          <h3 className="text-sm font-mono text-[#00E5FF] tracking-[0.2em] uppercase mb-6 border-b border-[#00E5FF]/20 pb-2">Category Breakdown</h3>
          {categoryData.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} style={{ filter: 'drop-shadow(0px 0px 5px rgba(0,229,255,0.5))' }} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => `₹${value.toFixed(2)}`} 
                    contentStyle={{ backgroundColor: 'rgba(5, 11, 15, 0.9)', border: '1px solid #00E5FF', borderRadius: '8px', color: '#00E5FF', fontFamily: 'JetBrains Mono' }}
                    itemStyle={{ color: '#FFFFFF' }}
                  />
                  <Legend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: '12px', color: '#E0E0E0' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex items-center justify-center font-mono text-[#E0E0E0]/50 text-sm tracking-widest">
              No data to display
            </div>
          )}
        </div>

        <div className="card-neon p-6 rounded-xl flex flex-col">
          <h3 className="text-sm font-mono text-[#00E5FF] tracking-[0.2em] uppercase mb-6 border-b border-[#00E5FF]/20 pb-2">Recent Transactions</h3>
          {sortedExpenses.length > 0 ? (
            <div className="space-y-3 overflow-y-auto flex-1 pr-2 custom-scrollbar">
              {sortedExpenses.map((expense) => (
                <div key={expense.id} className="group flex items-center justify-between p-4 matrix-input rounded-lg hover:bg-[#00E5FF]/10 transition-all border border-transparent hover:border-[#00E5FF]/30">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-md bg-[#00E5FF]/10 border border-[#00E5FF]/30 flex items-center justify-center text-[#00E5FF] font-bold shadow-[0_0_10px_rgba(0,229,255,0.1)]">
                      {expense.category.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-[#FFFFFF] tracking-wide">{expense.merchant}</p>
                      <p className="text-[10px] sm:text-xs text-[#E0E0E0] font-mono mt-1">
                        {format(new Date(expense.date), 'dd.MM.yyyy')} // {expense.source === 'upi' ? 'UPI' : expense.source.toUpperCase()}
                        {expense.transactionId && ` // REF:${expense.transactionId}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <p className="font-mono font-bold text-[#00E5FF]">₹{expense.amount.toFixed(2)}</p>
                    <div className="flex items-center space-x-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setEditingExpense(expense)} className="p-2 text-[#E0E0E0] hover:text-[#00E5FF] hover:bg-[#00E5FF]/20 rounded transition-colors" title="Edit">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => onDelete(expense.id)} className="p-2 text-[#E0E0E0] hover:text-red-400 hover:bg-red-900/30 rounded transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center font-mono text-[#E0E0E0]/50 text-sm tracking-widest">
              No transactions yet
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editingExpense && (
        <div className="fixed inset-0 bg-[#030A0F]/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card-neon rounded-xl p-6 sm:p-8 w-full max-w-md">
            <div className="flex justify-between items-center mb-6 border-b border-[#00E5FF]/20 pb-4">
              <h3 className="text-lg font-bold text-[#00E5FF] tracking-widest uppercase highlight-neon">Edit Expense</h3>
              <button onClick={() => setEditingExpense(null)} className="text-[#E0E0E0] hover:text-[#00E5FF] transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                onEdit(editingExpense);
                setEditingExpense(null);
              }} 
              className="space-y-5 font-mono"
            >
              <div>
                <label className="block text-xs text-[#E0E0E0] tracking-widest uppercase mb-2">Merchant</label>
                <input 
                  type="text" 
                  value={editingExpense.merchant} 
                  onChange={e => setEditingExpense({...editingExpense, merchant: e.target.value})} 
                  className="w-full p-3 matrix-input rounded-lg" 
                  required 
                />
              </div>
              <div>
                <label className="block text-xs text-[#E0E0E0] tracking-widest uppercase mb-2">Amount (₹)</label>
                <input 
                  type="number" 
                  value={editingExpense.amount} 
                  onChange={e => setEditingExpense({...editingExpense, amount: Number(e.target.value)})} 
                  className="w-full p-3 matrix-input rounded-lg" 
                  required 
                  min="0" 
                  step="0.01" 
                />
              </div>
              <div>
                <label className="block text-xs text-[#E0E0E0] tracking-widest uppercase mb-2">Date</label>
                <input 
                  type="date" 
                  value={editingExpense.date.split('T')[0]} 
                  onChange={e => setEditingExpense({...editingExpense, date: new Date(e.target.value).toISOString()})} 
                  className="w-full p-3 matrix-input rounded-lg" 
                  required 
                />
              </div>
              <div>
                <label className="block text-xs text-[#E0E0E0] tracking-widest uppercase mb-2">Category</label>
                <select 
                  value={editingExpense.category} 
                  onChange={e => setEditingExpense({...editingExpense, category: e.target.value as any})} 
                  className="w-full p-3 matrix-input rounded-lg appearance-none"
                >
                  <option value="Food">Food</option>
                  <option value="Travel">Travel</option>
                  <option value="Bills">Bills</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Others">Others</option>
                </select>
              </div>
              <div className="pt-6 flex space-x-4">
                <button type="button" onClick={() => setEditingExpense(null)} className="flex-1 px-4 py-3 border border-[#00E5FF]/30 text-[#00E5FF] rounded-lg hover:bg-[#00E5FF]/10 hover:text-[#00E5FF] transition-colors uppercase tracking-widest text-xs font-bold">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-4 py-3 bg-[#00E5FF]/20 border border-[#00E5FF] text-[#00E5FF] rounded-lg hover:bg-[#00E5FF]/30 hover:shadow-[0_0_15px_rgba(0,229,255,0.4)] transition-all uppercase tracking-widest text-xs font-bold">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
