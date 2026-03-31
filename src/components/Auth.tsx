import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Banknote, User, Lock, LogIn, UserPlus } from 'lucide-react';
import { User as UserType } from '../types';

interface AuthProps {
  onLogin: (user: UserType) => void;
}

export default function Auth({ onLogin }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const usersStr = localStorage.getItem('smartExpenseUsers');
    const users: UserType[] = usersStr ? JSON.parse(usersStr) : [];

    if (isLogin) {
      const user = users.find(u => u.username === username && u.password === password);
      if (user) {
        onLogin(user);
      } else {
        setError('Invalid username or password.');
      }
    } else {
      // Registration
      if (users.some(u => u.username === username)) {
        setError('Username already exists.');
        return;
      }
      const newUser: UserType = { id: Date.now().toString(), username, password };
      users.push(newUser);
      localStorage.setItem('smartExpenseUsers', JSON.stringify(users));
      onLogin(newUser);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#030A0F] text-[#F5F5F5]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md card-neon p-8"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="bg-[#00E5FF]/10 border border-[#00E5FF]/30 p-4 rounded-xl shadow-[0_0_20px_rgba(0,229,255,0.2)] mb-4">
            <Banknote 
              className="w-12 h-12 text-[#00E5FF]" 
              style={{ filter: 'drop-shadow(0 0 10px #00E5FF)' }}
              strokeWidth={1.5}
            />
          </div>
          <h1 className="text-3xl heading-neon text-center">SmartExpense AI</h1>
          <p className="text-[#E0E0E0]/70 mt-2 text-sm uppercase tracking-widest">
            {isLogin ? 'System Authentication' : 'New User Registration'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-widest text-[#E0E0E0] mb-2">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00E5FF]/70" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="matrix-input w-full pl-10 py-3"
                  placeholder="Enter username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-[#E0E0E0] mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00E5FF]/70" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="matrix-input w-full pl-10 py-3"
                  placeholder="Enter password"
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn-neon w-full py-3 flex items-center justify-center space-x-2">
            {isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            <span>{isLogin ? 'Access System' : 'Register Identity'}</span>
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setUsername('');
              setPassword('');
            }}
            className="text-sm text-[#E0E0E0]/60 hover:text-[#00E5FF] transition-colors"
          >
            {isLogin ? "Don't have an account? Register" : "Already registered? Login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
