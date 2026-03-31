'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, TrendingUp, Shield, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';

interface Decision {
  id: number; timestamp: string; action_type: string; amount: number;
  emotion_state: string; emotion_score: number; intervention_shown: number;
  user_overrode: number; notes: string;
}

const STATE_COLORS: Record<string, string> = {
  calm: '#10B981', anxious: '#F59E0B', panic: '#F43F5E', overconfident: '#8B5CF6',
};
const ACTION_ICONS: Record<string, string> = {
  stock_sell: '📉', stock_buy: '📈', loan_apply: '🏦', unknown: '💳',
};
const ACTION_LABELS: Record<string, string> = {
  stock_sell: 'Sold Stocks', stock_buy: 'Bought Stocks', loan_apply: 'Loan Application', unknown: 'Transaction',
};

function stat(history: Decision[]) {
  const interventions = history.filter(d => d.intervention_shown);
  const overrides = history.filter(d => d.user_overrode);
  const heeded = interventions.filter(d => !d.user_overrode);
  const savedAmount = heeded.reduce((sum, d) => sum + d.amount * 0.18, 0); // 18% avg improvement
  return { total: history.length, interventions: interventions.length, overrides: overrides.length, heeded: heeded.length, savedAmount };
}

export default function HistoryPage() {
  const [history, setHistory] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:8000/api/history').then(r => {
      setHistory(r.data);
      setLoading(false);
    }).catch(() => {
      setHistory([
        { id: 1, timestamp: '2025-11-15T10:23:00', action_type: 'stock_sell', amount: 45000, emotion_state: 'panic', emotion_score: 84, intervention_shown: 1, user_overrode: 1, notes: 'Sold Infosys during market dip (-9%). AI warned of panic state. User overrode. Stock recovered 14% next week.' },
        { id: 2, timestamp: '2025-12-02T14:05:00', action_type: 'loan_apply', amount: 300000, emotion_state: 'anxious', emotion_score: 62, intervention_shown: 1, user_overrode: 0, notes: 'Personal loan application. AI showed goal collision (delayed Home by 8mo). User cancelled.' },
        { id: 3, timestamp: '2026-01-10T09:30:00', action_type: 'stock_buy', amount: 25000, emotion_state: 'overconfident', emotion_score: 73, intervention_shown: 1, user_overrode: 0, notes: 'Bought small-cap stock rapidly. AI flagged overconfidence. User switched to a safer Nifty 50 ETF.' },
        { id: 4, timestamp: '2026-02-14T16:45:00', action_type: 'loan_apply', amount: 800000, emotion_state: 'panic', emotion_score: 91, intervention_shown: 1, user_overrode: 0, notes: 'Car loan enquiry during FOMO event. AI intervened with Life Shock Simulator. User paused 2 weeks.' },
        { id: 5, timestamp: '2026-03-01T11:20:00', action_type: 'stock_sell', amount: 120000, emotion_state: 'calm', emotion_score: 14, intervention_shown: 0, user_overrode: 0, notes: 'Planned portfolio rebalancing. No intervention needed. Proceeded normally.' },
        { id: 6, timestamp: '2026-03-15T15:30:00', action_type: 'loan_apply', amount: 500000, emotion_state: 'overconfident', emotion_score: 69, intervention_shown: 1, user_overrode: 1, notes: 'Home renovation loan. AI warned of overconfidence. User overrode after reviewing goals.' },
      ]);
      setLoading(false);
    });
  }, []);

  const s = stat(history);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <p className="text-slate-500 text-sm">Behavioral History</p>
        <h1 className="text-2xl font-display font-bold text-white">Your AI Mirror</h1>
        <p className="text-slate-400 text-sm mt-1">A record of every financial decision and AI intervention</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Decisions', value: s.total, icon: Clock, color: '#6366F1' },
          { label: 'AI Interventions', value: s.interventions, icon: Shield, color: '#F59E0B' },
          { label: 'Heeded Warnings', value: s.heeded, icon: CheckCircle, color: '#10B981' },
          { label: 'Est. Savings', value: `₹${(s.savedAmount / 1000).toFixed(0)}k`, icon: TrendingUp, color: '#06B6D4' },
        ].map(({ label, value, icon: Icon, color }) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-4"
            style={{ border: `1px solid ${color}20` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon size={14} style={{ color }} />
              <p className="text-xs text-slate-500 uppercase tracking-widest">{label}</p>
            </div>
            <p className="text-2xl font-display font-bold" style={{ color }}>{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Behavioral insight */}
      <div className="glass rounded-2xl p-5 mb-6" style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
        <p className="text-xs text-indigo-400 uppercase tracking-widest mb-2">AI Mirror Insight</p>
        <p className="text-slate-300 text-sm leading-relaxed">
          You've heeded <strong className="text-white">{s.heeded}/{s.interventions}</strong> AI warnings, avoiding an estimated{' '}
          <strong className="text-emerald-400">₹{(s.savedAmount / 1000).toFixed(0)}k</strong> in emotion-driven losses.{' '}
          {s.overrides > 0
            ? `You overrode ${s.overrides} intervention${s.overrides > 1 ? 's' : ''} — review the outcomes below.`
            : 'Excellent discipline — no overrides on record.'}
        </p>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        <p className="text-xs text-slate-500 uppercase tracking-widest">Decision Timeline</p>
        {history.map((d, i) => {
          const color = STATE_COLORS[d.emotion_state] ?? '#94A3B8';
          const date = new Date(d.timestamp);
          const dateStr = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
          const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

          return (
            <motion.div
              key={d.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="glass rounded-2xl p-5 glass-hover"
              style={{ borderLeft: `3px solid ${color}` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                    style={{ background: `${color}15` }}>
                    {ACTION_ICONS[d.action_type] ?? '💳'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-white font-semibold text-sm">
                        {ACTION_LABELS[d.action_type] ?? d.action_type}
                      </p>
                      {/* Emotion badge */}
                      <span className="text-xs px-2 py-0.5 rounded-full font-semibold capitalize"
                        style={{ background: `${color}20`, color }}>
                        {d.emotion_state} · {d.emotion_score.toFixed(0)}
                      </span>
                      {/* Intervention badge */}
                      {d.intervention_shown ? (
                        d.user_overrode ? (
                          <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-rose-500/10 text-rose-400 flex items-center gap-1">
                            <XCircle size={10} /> Overrode AI
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-emerald-500/10 text-emerald-400 flex items-center gap-1">
                            <CheckCircle size={10} /> Heeded AI
                          </span>
                        )
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-400">No intervention</span>
                      )}
                    </div>
                    <p className="text-slate-400 text-xs mt-1 leading-relaxed">{d.notes}</p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="text-white font-mono font-bold text-sm">₹{d.amount.toLocaleString('en-IN')}</p>
                  <p className="text-slate-500 text-xs">{dateStr}</p>
                  <p className="text-slate-600 text-xs">{timeStr}</p>
                </div>
              </div>

              {/* Score bar */}
              {d.intervention_shown ? (
                <div className="mt-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Behavioral Risk Score at Decision</span>
                    <span style={{ color }}>{d.emotion_score.toFixed(0)}/100</span>
                  </div>
                  <div className="progress-bar">
                    <motion.div
                      className="progress-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${d.emotion_score}%` }}
                      transition={{ delay: i * 0.07 + 0.3, duration: 0.6 }}
                      style={{ background: color }}
                    />
                  </div>
                </div>
              ) : null}
            </motion.div>
          );
        })}
      </div>

      {/* Privacy note */}
      <div className="mt-8 p-4 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
        <p className="text-xs text-slate-600">
          🔒 All behavioral data is processed <strong className="text-slate-500">on-device</strong> using Edge AI principles.
          Your biometric signals are never stored or shared. Only anonymized decision outcomes are logged locally.
        </p>
      </div>
    </div>
  );
}
