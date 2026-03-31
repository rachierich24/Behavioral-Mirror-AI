'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useBehavioral } from '@/context/BehavioralContext';
import EmotionOrb from './EmotionOrb';
import { Brain } from 'lucide-react';

const NAV = [
  { href: '/', label: 'Dashboard' },
  { href: '/trade', label: 'Trade' },
  { href: '/loan', label: 'Loan' },
  { href: '/history', label: 'AI Mirror' },
];

export default function Navbar() {
  const path = usePathname();
  const { emotion } = useBehavioral();

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 glass"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center group-hover:bg-indigo-500 transition-colors">
            <Brain size={16} className="text-white" />
          </div>
          <span className="font-display font-bold text-white text-sm tracking-wide">
            Behavioral Mirror
          </span>
          <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 font-mono">
            AI
          </span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {NAV.map(({ href, label }) => {
            const active = path === href;
            return (
              <Link
                key={href}
                href={href}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-indigo-500/20 text-indigo-400'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        {/* Emotion orb mini */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/5 border border-emerald-500/10 transition-all cursor-default group">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-tighter">
                  Edge AI Online
                </span>
                <div className="hidden group-hover:block ml-2 text-[9px] text-slate-500 font-mono">
                  Latency: 12ms
                </div>
              </div>
              <div className="text-[9px] font-mono text-slate-600 hidden xl:block uppercase">
                Uptime 99.9% · v1.4-PROD
              </div>
          </div>

          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-slate-500 uppercase tracking-tight">Emotional State</p>
            <p
              className={`text-xs font-bold capitalize emotion-${emotion.state}`}
            >
              {emotion.state} · {emotion.score.toFixed(0)}/100
            </p>
          </div>
          <EmotionOrb size="sm" />
        </div>
      </div>
    </nav>
  );
}
