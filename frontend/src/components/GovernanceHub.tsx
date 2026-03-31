'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Lock, EyeOff, Brain, X, CheckSquare, Info } from 'lucide-react';
import { useBehavioral } from '@/context/BehavioralContext';

interface Props { open: boolean; onClose: () => void; }

export default function GovernanceHub({ open, onClose }: Props) {
  const { optIn, setOptIn } = useBehavioral();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md glass border-l border-white/10 p-8 shadow-2xl"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Shield className="text-emerald-400" size={24} />
                <h2 className="text-xl font-display font-bold text-white">Governance Hub</h2>
              </div>
              <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-8 overflow-y-auto max-h-[calc(100vh-160px)] pr-2">
              {/* Primary Consent */}
              <div className="rounded-2xl p-5 bg-white/5 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-white">Behavioral Coaching</span>
                  <button 
                    onClick={() => setOptIn(!optIn)}
                    className={`w-12 h-6 rounded-full transition-all relative ${optIn ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <motion.div 
                      className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm"
                      animate={{ x: optIn ? 24 : 0 }}
                    />
                  </button>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  When enabled, the AI analyzes interaction rhythm (latency, click-cadence, and navigation urgency) to identify 
                  cognitive biases in real-time. Signals are processed locally and never stored.
                </p>
              </div>

              {/* Privacy Pillars */}
              <div className="space-y-4">
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Privacy Pillars</p>
                
                {[
                  { icon: Lock, label: 'Data Localization', desc: 'Behavioral signals are processed in the browser (Edge AI). No raw biometric data leaves your device.', color: 'text-indigo-400' },
                  { icon: EyeOff, label: 'Zero Tracking', desc: 'Emotional states are used only for immediate intervention and anonymized logic training. No marketing IDs linked.', color: 'text-cyan-400' },
                  { icon: Brain, label: 'Predictive Ethics', desc: 'The AI is hard-coded to ignore emotional states for upselling or predatory credit offerings.', color: 'text-violet-400' },
                ].map((item, i) => (
                  <motion.div 
                    key={item.label}
                    className="flex gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors"
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  >
                    <div className={`p-2 rounded-lg bg-white/5 ${item.color}`}>
                      <item.icon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-200">{item.label}</p>
                      <p className="text-xs text-slate-500 leading-relaxed mt-1">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Verification */}
              <div className="space-y-4">
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">AI Certification</p>
                <div className="rounded-2xl p-5 border border-indigo-500/20 bg-indigo-500/5">
                  <div className="flex items-center gap-2 mb-3 text-indigo-400">
                    <CheckSquare size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Explainability Verified</span>
                  </div>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2 text-xs text-slate-400">
                      <div className="w-1 h-1 rounded-full bg-indigo-500 mt-1.5" />
                      Inference logic is transparently displayed in every intervention.
                    </li>
                    <li className="flex items-start gap-2 text-xs text-slate-400">
                      <div className="w-1 h-1 rounded-full bg-indigo-500 mt-1.5" />
                      Logic models are open to audit for behavioral manipulation.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-white/5">
                <div className="flex items-start gap-2 text-[10px] text-slate-600 italic">
                  <Info size={12} className="mt-0.5" />
                  <p>Part of the "Human-First FinTech" initiative for the IITK Global Case Competition.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
