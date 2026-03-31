/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LayoutDashboard, PlusCircle, Lightbulb, Wallet, Loader2, Terminal, Banknote, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Dashboard from './components/Dashboard';
import AddExpense from './components/AddExpense';
import Insights from './components/Insights';
import Auth from './components/Auth';
import { Expense, User } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'add' | 'insights'>('dashboard');
  const [isLoading, setIsLoading] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // Load user session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('smartExpenseCurrentUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // Load expenses when user changes
  useEffect(() => {
    if (currentUser) {
      const savedExpenses = localStorage.getItem(`smartExpenseData_${currentUser.id}`);
      if (savedExpenses) {
        setExpenses(JSON.parse(savedExpenses));
      } else {
        setExpenses([]);
      }
    }
  }, [currentUser]);

  // Save expenses when they change
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`smartExpenseData_${currentUser.id}`, JSON.stringify(expenses));
    }
  }, [expenses, currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('smartExpenseCurrentUser', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setExpenses([]);
    localStorage.removeItem('smartExpenseCurrentUser');
  };

  const handleAddExpense = async (expense: Omit<Expense, 'id' | 'userId'>) => {
    if (!currentUser) return;
    setIsLoading(true);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 600));
    const newExpense: Expense = { ...expense, id: Date.now().toString(), userId: currentUser.id };
    setExpenses((prev) => [newExpense, ...prev]);
    setIsLoading(false);
    setActiveTab('dashboard');
  };

  const handleEditExpense = async (updatedExpense: Expense) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 600));
    setExpenses((prev) => prev.map((e) => (e.id === updatedExpense.id ? updatedExpense : e)));
    setIsLoading(false);
  };

  const handleDeleteExpense = async (id: string) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 600));
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    setIsLoading(false);
  };

  const handleTabChange = (tab: 'dashboard' | 'add' | 'insights') => {
    if (activeTab !== tab) {
      setActiveTab(tab);
    }
  };

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans relative text-[#F5F5F5]">
      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#030A0F]/80 backdrop-blur-md"
          >
            <div className="flex flex-col items-center p-8 card-neon">
              <Loader2 className="w-12 h-12 text-[#00E5FF] animate-spin mb-4" />
              <p className="subheading-neon text-sm">Processing...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="border-b border-[#00E5FF]/20 sticky top-0 z-10 bg-[#030A0F]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-[#00E5FF]/10 border border-[#00E5FF]/30 p-2 rounded-lg shadow-[0_0_15px_rgba(0,229,255,0.2)] flex items-center justify-center">
              <Banknote 
                className="w-7 h-7 text-[#00E5FF]" 
                style={{ filter: 'drop-shadow(0 0 8px #00E5FF) drop-shadow(0 0 20px rgba(0,229,255,0.5))' }}
                strokeWidth={1.5}
              />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl heading-neon">SmartExpense AI</h1>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-4">
              <button
                onClick={() => handleTabChange('dashboard')}
                className={`px-5 py-2 rounded-full text-xs tracking-widest uppercase font-bold transition-all duration-300 ${
                  activeTab === 'dashboard' ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.3)]' : 'text-[#E0E0E0] hover:text-[#00E5FF] hover:bg-[#00E5FF]/10 border border-transparent'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => handleTabChange('add')}
                className={`px-5 py-2 rounded-full text-xs tracking-widest uppercase font-bold transition-all duration-300 ${
                  activeTab === 'add' ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.3)]' : 'text-[#E0E0E0] hover:text-[#00E5FF] hover:bg-[#00E5FF]/10 border border-transparent'
                }`}
              >
                Add Expense
              </button>
              <button
                onClick={() => handleTabChange('insights')}
                className={`px-5 py-2 rounded-full text-xs tracking-widest uppercase font-bold transition-all duration-300 ${
                  activeTab === 'insights' ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.3)]' : 'text-[#E0E0E0] hover:text-[#00E5FF] hover:bg-[#00E5FF]/10 border border-transparent'
                }`}
              >
                Insights
              </button>
            </nav>
            
            <div className="flex items-center space-x-4 md:border-l border-[#00E5FF]/20 md:pl-6">
              <div className="hidden sm:block text-right">
                <p className="text-[10px] uppercase tracking-widest text-[#E0E0E0]/60">Logged in as</p>
                <p className="text-sm font-bold text-[#00E5FF]">{currentUser.username}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 text-[#E0E0E0]/60 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 md:pb-12 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Dashboard expenses={expenses} onEdit={handleEditExpense} onDelete={handleDeleteExpense} />
            </motion.div>
          )}
          {activeTab === 'add' && (
            <motion.div
              key="add"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AddExpense onAdd={handleAddExpense} />
            </motion.div>
          )}
          {activeTab === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Insights expenses={expenses} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#030A0F]/95 backdrop-blur-md border-t border-[#00E5FF]/20 flex justify-around p-3 z-10 pb-safe">
        <button
          onClick={() => handleTabChange('dashboard')}
          className={`flex flex-col items-center p-2 rounded-lg transition-all ${
            activeTab === 'dashboard' ? 'text-[#00E5FF] highlight-neon' : 'text-[#E0E0E0]/60'
          }`}
        >
          <LayoutDashboard className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold tracking-wider uppercase">Dashboard</span>
        </button>
        <button
          onClick={() => handleTabChange('add')}
          className={`flex flex-col items-center p-2 rounded-lg transition-all ${
            activeTab === 'add' ? 'text-[#00E5FF] highlight-neon' : 'text-[#E0E0E0]/60'
          }`}
        >
          <PlusCircle className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold tracking-wider uppercase">Add</span>
        </button>
        <button
          onClick={() => handleTabChange('insights')}
          className={`flex flex-col items-center p-2 rounded-lg transition-all ${
            activeTab === 'insights' ? 'text-[#00E5FF] highlight-neon' : 'text-[#E0E0E0]/60'
          }`}
        >
          <Lightbulb className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold tracking-wider uppercase">Insights</span>
        </button>
      </div>
    </div>
  );
}
