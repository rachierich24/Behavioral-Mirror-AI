'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, ArrowRight, RefreshCw, Brain } from 'lucide-react';
import { EmotionData } from '@/context/BehavioralContext';

interface Props {
  open: boolean;
  emotion: EmotionData;
  action: string;
  amount: number;
  onClose: () => void;
  onProceed: () => void;
  onReviewGoals: () => void;
  onStressTest: () => void;
}

const STATE_COLORS = {
  calm: '#10B981', anxious: '#F59E0B', panic: '#F43F5E', overconfident: '#8B5CF6',
};
const STATE_BG = {
  calm: 'rgba(16,185,129,0.08)', anxious: 'rgba(245,158,11,0.08)',
  panic: 'rgba(244,63,94,0.08)', overconfident: 'rgba(139,92,246,0.08)',
};

export default function FrictionGate({ open, emotion, action, amount, onClose, onProceed, onReviewGoals, onStressTest }: Props) {
  const color = STATE_COLORS[emotion.state];
  const bg = STATE_BG[emotion.state];

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(5,11,24,0.85)', backdropFilter: 'blur(8px)' }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass rounded-2xl w-full max-w-lg relative overflow-hidden"
              style={{ border: `1px solid ${color}40` }}
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              {/* Top accent bar */}
              <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />

              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: bg }}>
                      <AlertTriangle size={18} style={{ color }} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest">AI Intervention</p>
                      <h2 className="text-white font-display font-bold text-lg">Behavioral Alert</h2>
                    </div>
                  </div>
                  <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>

                {/* Emotion badge */}
                <div className="rounded-2xl p-5 mb-5" style={{ background: bg, border: `1px solid ${color}30` }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-white/5 border border-white/5" style={{ color }}>
                      {emotion.state} Detected
                    </span>
                    <span className="font-mono text-sm font-black" style={{ color }}>
                      Score {emotion.score.toFixed(0)}/100
                    </span>
                  </div>

                  {/* Score bar */}
                  <div className="progress-bar mb-4 overflow-hidden">
                    <motion.div
                      className="progress-fill"
                      style={{ background: color, boxShadow: `0 0 10px ${color}80` }}
                      initial={{ width: 0 }}
                      animate={{ width: `${emotion.score}%` }}
                    />
                  </div>

                  <p className="text-slate-200 text-sm leading-relaxed font-medium">{emotion.explanation}</p>
                </div>

                {/* Reasoning Tree (XAI) */}
                {emotion.reasoning_tree && emotion.reasoning_tree.length > 0 && (
                  <div className="mb-6 space-y-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Brain size={14} className="text-slate-500" />
                      <p className="text-[10px] text-slate-500 uppercase tracking-[2px] font-bold">AI Chain of Thought</p>
                    </div>
                    <div className="space-y-3">
                      {emotion.reasoning_tree.map((step, i) => (
                        <motion.div 
                          key={step.label}
                          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                          className="flex gap-4 p-3 rounded-xl bg-white/5 border border-white/10 relative"
                        >
                          {/* Chain line */}
                          {i < (emotion.reasoning_tree?.length || 0) - 1 && (
                            <div className="absolute left-[20px] top-[36px] w-[1px] h-[20px] bg-slate-800" />
                          )}
                          <div className="w-4 h-4 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0 mt-1">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[11px] font-bold text-slate-400 uppercase">{step.label}</span>
                            </div>
                            <p className="text-xs text-white mb-1.5">{step.inference}</p>
                            <div className="flex gap-4">
                              <div>
                                <p className="text-[9px] text-rose-500 font-bold uppercase tracking-tighter">Risk</p>
                                <p className="text-[10px] text-slate-400">{step.risk_impact}</p>
                              </div>
                              <div>
                                <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-tighter">AI Rec</p>
                                <p className="text-[10px] text-slate-400">{step.recommendation}</p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action context */}
                <div className="rounded-xl p-3 mb-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-xs text-slate-500 mb-1">Intercepted action</p>
                  <p className="text-white font-semibold">{action} — <span className="text-indigo-400">₹{amount.toLocaleString('en-IN')}</span></p>
                </div>

                {/* Research note */}
                <p className="text-xs text-slate-500 mb-5">
                  📊 Research shows emotion-driven financial decisions produce <strong className="text-slate-300">23% worse outcomes</strong> on average. A 5-minute pause reduces regret by 41%.
                </p>

                {/* Actions */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={onReviewGoals}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium text-indigo-400 transition-all hover:scale-105"
                    style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
                  >
                    <RefreshCw size={14} />
                    Review Goals
                  </button>
                  <button
                    onClick={onStressTest}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium text-amber-400 transition-all hover:scale-105"
                    style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}
                  >
                    <AlertTriangle size={14} />
                    Stress Test
                  </button>
                  <button
                    onClick={onProceed}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium text-slate-400 transition-all hover:text-white hover:scale-105"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <ArrowRight size={14} />
                    Proceed Anyway
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
