'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, Wallet, Target, Newspaper, 
  Settings, ShieldCheck, Landmark, ShoppingBag, Zap 
} from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';
import EmotionOrb from '@/components/EmotionOrb';
import { useBehavioral } from '@/context/BehavioralContext';
import GovernanceHub from '@/components/GovernanceHub';

interface Profile {
  name: string;
  avatar: string;
  portfolio: {
    total: number;
    change_pct: number;
    stocks: number;
    mutual_funds: number;
    fixed_deposit: number;
    cash: number;
  };
}

const COLORS = ['#6366F1', '#06B6D4', '#10B981', '#F59E0B'];

export default function Dashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const { emotion, calibration, optIn } = useBehavioral();
  const [govOpen, setGovOpen] = useState(false);
  const [jitter, setJitter] = useState(0);

  useEffect(() => {
    const i = setInterval(() => setJitter(Math.random() * 500 - 250), 3000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    axios.get('http://localhost:8000/api/profile').then(r => setProfile(r.data)).catch(() => {
      setProfile({
        name: 'Rahul Sharma',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul',
        portfolio: { total: 925000, change_pct: 2.3, stocks: 450000, mutual_funds: 280000, fixed_deposit: 150000, cash: 45000 }
      });
    });
  }, []);

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const folioTotal = profile.portfolio.total + jitter;

  return (
    <div className="min-h-screen px-4 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-slate-500 text-sm">Welcome back,</p>
          <h1 className="text-3xl font-display font-bold text-white mt-1">{profile.name}</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/trade">
            <button className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-500/20 active:scale-95">
              Trade Stocks
            </button>
          </Link>
          <button 
            onClick={() => setGovOpen(true)}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all active:scale-95"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Portfolio & News */}
        <div className="space-y-6">
          <div className="glass rounded-3xl p-6 border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full -mr-16 -mt-16" />
            <div className="flex items-center gap-2 mb-4 relative z-10">
              <Wallet size={16} className="text-indigo-400" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Portfolio Value</span>
            </div>
            <p className="text-4xl font-display font-bold text-white mb-2 relative z-10">
              ₹{(folioTotal / 100000).toFixed(2)}L
            </p>
            <div className="flex items-center gap-1.5 mb-8 relative z-10">
              {profile.portfolio.change_pct >= 0 ? <TrendingUp size={14} className="text-emerald-400" /> : <TrendingDown size={14} className="text-rose-400" />}
              <span className={`text-xs font-bold ${profile.portfolio.change_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {profile.portfolio.change_pct > 0 ? '+' : ''}{profile.portfolio.change_pct}% today
              </span>
            </div>
            
            <div className="space-y-4 relative z-10">
              {[
                { label: 'Stocks', value: profile.portfolio.stocks, color: '#6366F1', icon: TrendingUp },
                { label: 'Mutual Funds', value: profile.portfolio.mutual_funds, color: '#06B6D4', icon: ShoppingBag },
                { label: 'Fixed Deposits', value: profile.portfolio.fixed_deposit, color: '#10B981', icon: Landmark },
                { label: 'Cash', value: profile.portfolio.cash, color: '#F59E0B', icon: Zap },
              ].map(item => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2 text-slate-400">
                      <item.icon size={12} style={{ color: item.color }} />
                      <span>{item.label}</span>
                    </div>
                    <span className="text-white font-bold">₹{(item.value / 1000).toFixed(0)}k</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ background: item.color, width: `${(item.value / profile.portfolio.total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Newspaper size={16} className="text-slate-500" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Market Pulse</span>
            </div>
            <div className="space-y-4">
              {[
                'Nifty 50 down 1.2% amid global sell-off',
                'RBI holds repo rate steady at 6.5%',
                'IT sector leads recovery — TCS up 3%',
              ].map((news, i) => (
                <div key={i} className="flex gap-3 group cursor-pointer">
                  <div className="w-1 h-1 rounded-full bg-indigo-500 mt-2 shrink-0 group-hover:scale-150 transition-transform" />
                  <p className="text-xs text-slate-400 leading-relaxed group-hover:text-slate-200 transition-colors">{news}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center: AI Analysis & Goals */}
        <div className="space-y-6">
           <div className="glass rounded-3xl p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-6 relative z-10">Emotional Intelligence</p>
            <div className="flex justify-center mb-8 relative z-10 scale-110">
              <EmotionOrb size="lg" />
            </div>
            <div className="relative z-10">
              <h3 className={`text-2xl font-display font-bold mb-2 capitalize emotion-${emotion.state}`}>
                {emotion.state}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                {emotion.explanation}
              </p>
              
              <div className="flex flex-wrap justify-center gap-2">
                {emotion.rule_flags.map(flag => (
                  <span key={flag} className="text-[10px] py-1.5 px-3 rounded-full bg-white/5 border border-white/5 text-slate-300">
                    {flag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="glass rounded-3xl p-6">
             <div className="flex items-center gap-2 mb-6">
              <Target size={16} className="text-emerald-400" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Goals</span>
            </div>
            <div className="space-y-6">
              {[
                { label: 'Retirement @ 55', p: 45, color: '#6366F1' },
                { label: 'Buy First Home', p: 72, color: '#10B981' },
              ].map(g => (
                <div key={g.label}>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-400">{g.label}</span>
                    <span className="text-white font-bold">{g.p}%</span>
                  </div>
                  <div className="progress-bar h-1.5">
                    <motion.div 
                      className="progress-fill" 
                      style={{ background: g.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${g.p}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Calibration & Governance */}
        <div className="space-y-6">
          <motion.div 
            className="glass rounded-3xl p-6 border-indigo-500/20 relative overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full -mr-16 -mt-16" />
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div>
                <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Learning Layer</p>
                <h3 className="text-lg font-display font-bold text-white">AI Calibration</h3>
              </div>
              <div className="px-2 py-1 rounded bg-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase">
                {calibration.status}
              </div>
            </div>

            <div className="flex items-center justify-between mb-2 mt-4">
              <span className="text-xs text-slate-500">Personalization Progress</span>
              <span className="text-xs font-bold text-white">{calibration.calibration_score}%</span>
            </div>
            <div className="progress-bar mb-6 relative z-10">
              <motion.div 
                className="progress-fill bg-indigo-500 shadow-[0_0_10px_#6366f1]"
                initial={{ width: 0 }} animate={{ width: `${calibration.calibration_score}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Factor</p>
                <p className="text-sm font-bold text-white">x{calibration.personalization_factor}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Analysis</p>
                <p className="text-sm font-bold text-white">{calibration.total_sessions} logs</p>
              </div>
            </div>
          </motion.div>

          <div className={`p-5 rounded-3xl border transition-all ${optIn ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-rose-500/5 border-rose-500/20'}`}>
            <div className="flex gap-4">
              <ShieldCheck className={optIn ? 'text-emerald-400' : 'text-rose-400'} size={24} />
              <div>
                <p className="text-sm font-bold text-white mb-1">
                  {optIn ? 'Edge AI Active' : 'AI Monitoring Off'}
                </p>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  {optIn 
                    ? 'Behavioral signals are processed on-device for real-time risk mitigation. privacy-shield encrypted.' 
                    : 'System is in standard mode. High-risk behavioral coaching is paused.'}
                </p>
                <button 
                  onClick={() => setGovOpen(true)}
                  className="mt-3 text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 uppercase tracking-wider"
                >
                  Manage Governance Hub →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GovernanceHub open={govOpen} onClose={() => setGovOpen(false)} />
    </div>
  );
}
