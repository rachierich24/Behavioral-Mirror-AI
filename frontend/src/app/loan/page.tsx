'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, ChevronRight, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { useBehavioral } from '@/context/BehavioralContext';
import EmotionOrb from '@/components/EmotionOrb';
import FrictionGate from '@/components/FrictionGate';
import GoalCollisionEngine from '@/components/GoalCollisionEngine';
import LifeShockSimulator from '@/components/LifeShockSimulator';

const LOAN_TYPES = [
  { id: 'home', label: 'Home Loan', icon: '🏡', maxAmount: 10_000_000, typicalTenure: 240 },
  { id: 'car', label: 'Car Loan', icon: '🚗', maxAmount: 2_000_000, typicalTenure: 60 },
  { id: 'personal', label: 'Personal Loan', icon: '💼', maxAmount: 1_500_000, typicalTenure: 36 },
  { id: 'education', label: 'Education Loan', icon: '🎓', maxAmount: 3_000_000, typicalTenure: 84 },
];

type Step = 'details' | 'collision' | 'shock' | 'confirm';

export default function LoanPage() {
  const [loanType, setLoanType] = useState(LOAN_TYPES[0]);
  const [amount, setAmount] = useState(0);
  const [tenure, setTenure] = useState(60);
  const [step, setStep] = useState<Step>('details');
  const [showFriction, setShowFriction] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { emotion, resetDecisionTimer } = useBehavioral();

  useEffect(() => { resetDecisionTimer(); }, [resetDecisionTimer]);

  const emi = amount > 0 ? (amount * (0.085 / 12) * Math.pow(1 + 0.085 / 12, tenure)) / (Math.pow(1 + 0.085 / 12, tenure) - 1) : 0;
  const emotionColor = { calm: '#10B981', anxious: '#F59E0B', panic: '#F43F5E', overconfident: '#8B5CF6' }[emotion.state];

  const handleFinalSubmit = () => {
    if (emotion.intervention_required || emotion.score > 58) {
      setShowFriction(true);
    } else {
      executeSubmit();
    }
  };

  const executeSubmit = async () => {
    setShowFriction(false);
    await axios.post('http://localhost:8000/api/log-decision', {
      action_type: 'loan_apply',
      amount,
      emotion_state: emotion.state,
      emotion_score: emotion.score,
      intervention_shown: true,
      user_overrode: showFriction,
      notes: `${loanType.label} application for ₹${amount.toLocaleString('en-IN')} over ${tenure} months`,
    }).catch(() => {});
    setSubmitted(true);
  };

  const STEPS: { id: Step; label: string }[] = [
    { id: 'details', label: 'Loan Details' },
    { id: 'collision', label: 'Goal Impact' },
    { id: 'shock', label: 'Stress Test' },
    { id: 'confirm', label: 'Confirm' },
  ];
  const stepIdx = STEPS.findIndex(s => s.id === step);

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
          <CheckCircle size={64} className="text-emerald-400 mx-auto mb-4" />
          <h2 className="text-2xl font-display font-bold text-white mb-2">Application Submitted</h2>
          <p className="text-slate-400 mb-6">Your {loanType.label} application for ₹{amount.toLocaleString('en-IN')} is under review.</p>
          <p className="text-xs text-slate-500">Behavioral state at submission: <span className="capitalize" style={{ color: emotionColor }}>{emotion.state}</span></p>
          <button onClick={() => { setSubmitted(false); setStep('details'); setAmount(0); }}
            className="mt-6 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition">
            Apply Another
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-slate-500 text-sm">AI-Gated</p>
          <h1 className="text-2xl font-display font-bold text-white">Loan Application</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs text-slate-500">Emotional Risk</p>
            <p className="text-sm font-semibold capitalize" style={{ color: emotionColor }}>
              {emotion.state} · {emotion.score.toFixed(0)}/100
            </p>
          </div>
          <EmotionOrb size="md" />
        </div>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2">
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                i <= stepIdx ? 'text-white' : 'text-slate-500'
              }`}
              style={{ background: i < stepIdx ? '#10B981' : i === stepIdx ? '#6366F1' : 'rgba(255,255,255,0.04)' }}
            >
              <span>{i + 1}</span>
              <span>{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <ChevronRight size={14} className={i < stepIdx ? 'text-emerald-400' : 'text-slate-600'} />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main form area */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {/* Step 1: Details */}
            {step === 'details' && (
              <motion.div key="details" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-5">
                {/* Loan type */}
                <div className="glass rounded-2xl p-5">
                  <p className="text-xs text-slate-500 uppercase tracking-widest mb-4">Select Loan Type</p>
                  <div className="grid grid-cols-2 gap-3">
                    {LOAN_TYPES.map(lt => (
                      <motion.button
                        key={lt.id}
                        onClick={() => { setLoanType(lt); setTenure(lt.typicalTenure); }}
                        className="p-4 rounded-xl text-left transition-all"
                        style={{
                          background: loanType.id === lt.id ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${loanType.id === lt.id ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)'}`,
                        }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <span className="text-2xl block mb-1">{lt.icon}</span>
                        <p className="text-white text-sm font-medium">{lt.label}</p>
                        <p className="text-slate-500 text-xs">Up to ₹{(lt.maxAmount / 100000).toFixed(0)}L</p>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Amount + tenure */}
                <div className="glass rounded-2xl p-5 space-y-5">
                  <div>
                    <label className="text-xs text-slate-500 uppercase tracking-widest mb-2 block">Loan Amount</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                      <input
                        type="number"
                        value={amount || ''}
                        onChange={e => setAmount(Number(e.target.value))}
                        placeholder="Enter amount"
                        className="w-full pl-8 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                    {amount > 0 && (
                      <p className="text-xs text-slate-500 mt-1">
                        = ₹{(amount / 100000).toFixed(2)} Lakh
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-xs text-slate-500 uppercase tracking-widest">Tenure</label>
                      <span className="text-white font-mono text-xs">{tenure} months ({Math.round(tenure / 12)}yr)</span>
                    </div>
                    <input
                      type="range" min={12} max={loanType.maxAmount > 3_000_000 ? 360 : 84}
                      step={12} value={tenure} onChange={e => setTenure(Number(e.target.value))}
                    />
                    <div className="flex justify-between text-xs text-slate-600 mt-0.5">
                      <span>1yr</span><span>{loanType.maxAmount > 3_000_000 ? '30yr' : '7yr'}</span>
                    </div>
                  </div>

                  {/* EMI preview */}
                  {emi > 0 && (
                    <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
                      <span className="text-slate-400 text-sm">Estimated Monthly EMI</span>
                      <span className="text-indigo-400 font-mono font-bold">₹{Math.round(emi).toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  <motion.button
                    onClick={() => { if (amount >= 10_000) setStep('collision'); }}
                    disabled={amount < 10_000}
                    className="w-full py-3 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-40"
                    style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)' }}
                    whileHover={amount >= 10_000 ? { scale: 1.02 } : {}}
                  >
                    See Goal Impact <ChevronRight size={14} className="inline" />
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Goal Collision */}
            {step === 'collision' && (
              <motion.div key="collision" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-4">
                <GoalCollisionEngine amount={amount} transactionType={loanType.label} tenureMonths={tenure} />
                <div className="flex gap-3">
                  <button onClick={() => setStep('details')} className="flex-1 py-3 rounded-xl text-slate-400 text-sm font-medium glass hover:text-white transition">
                    ← Back
                  </button>
                  <motion.button
                    onClick={() => setStep('shock')}
                    className="flex-2 px-6 py-3 rounded-xl text-white text-sm font-semibold"
                    style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}
                    whileHover={{ scale: 1.02 }}
                  >
                    Run Stress Test <ChevronRight size={14} className="inline" />
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Life Shock Simulator */}
            {step === 'shock' && (
              <motion.div key="shock" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-4">
                <LifeShockSimulator proposedEmi={Math.round(emi)} />
                <div className="flex gap-3">
                  <button onClick={() => setStep('collision')} className="flex-1 py-3 rounded-xl text-slate-400 text-sm font-medium glass hover:text-white transition">
                    ← Back
                  </button>
                  <motion.button
                    onClick={() => setStep('confirm')}
                    className="flex-2 px-6 py-3 rounded-xl text-white text-sm font-semibold"
                    style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)' }}
                    whileHover={{ scale: 1.02 }}
                  >
                    Review & Confirm <ChevronRight size={14} className="inline" />
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Confirm */}
            {step === 'confirm' && (
              <motion.div key="confirm" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-4">
                <div className="glass rounded-2xl p-5">
                  <p className="text-xs text-slate-500 uppercase tracking-widest mb-4">Application Summary</p>
                  <div className="space-y-3">
                    {[
                      ['Loan Type', loanType.label],
                      ['Principal Amount', `₹${amount.toLocaleString('en-IN')}`],
                      ['Tenure', `${tenure} months (${Math.round(tenure / 12)} years)`],
                      ['Monthly EMI', `₹${Math.round(emi).toLocaleString('en-IN')}`],
                      ['Interest Rate', '8.5% p.a. (floating)'],
                      ['Total Payable', `₹${Math.round(emi * tenure).toLocaleString('en-IN')}`],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between items-center py-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                        <span className="text-slate-400 text-sm">{label}</span>
                        <span className="text-white font-semibold text-sm">{value}</span>
                      </div>
                    ))}
                  </div>

                  {/* AI emotional state at confirm */}
                  <div className="mt-4 p-3 rounded-xl" style={{ background: `${emotionColor}10`, border: `1px solid ${emotionColor}25` }}>
                    <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: emotionColor }}>
                      AI Behavioral State at Submission
                    </p>
                    <p className="text-slate-300 text-sm capitalize">{emotion.state} — Score {emotion.score.toFixed(0)}/100</p>
                    {emotion.score > 55 && (
                      <p className="text-xs text-slate-400 mt-1">{emotion.explanation}</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep('shock')} className="flex-1 py-3 rounded-xl text-slate-400 text-sm font-medium glass hover:text-white transition">
                    ← Back
                  </button>
                  <motion.button
                    onClick={handleFinalSubmit}
                    className="flex-2 px-6 py-3 rounded-xl text-white text-sm font-bold"
                    style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)' }}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  >
                    <CreditCard size={14} className="inline mr-1.5" />
                    Submit Application
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Emotion panel */}
          <div className="glass rounded-2xl p-5 flex flex-col items-center">
            <p className="text-xs text-slate-500 uppercase tracking-widest mb-3">Your State Right Now</p>
            <EmotionOrb size="lg" />
            <p className="text-slate-400 text-xs mt-4 text-center leading-relaxed">{emotion.explanation}</p>
          </div>

          {/* Tips */}
          <div className="glass rounded-2xl p-5">
            <p className="text-xs text-indigo-400 uppercase tracking-widest mb-3">Smart Tips</p>
            <div className="space-y-3 text-xs text-slate-400 leading-relaxed">
              <p>💡 EMI should not exceed <strong className="text-white">40%</strong> of your monthly income (₹48,000/mo limit for you).</p>
              <p>💡 Always complete the Stress Test before committing — it shows your real buffer against life shocks.</p>
              <p>💡 The Goal Collision Engine shows real months delayed — not estimates.</p>
            </div>
          </div>
        </div>
      </div>

      <FrictionGate
        open={showFriction}
        emotion={emotion}
        action={`${loanType.label} Application`}
        amount={amount}
        onClose={() => setShowFriction(false)}
        onProceed={executeSubmit}
        onReviewGoals={() => setShowFriction(false)}
        onStressTest={() => { setShowFriction(false); setStep('shock'); }}
      />
    </div>
  );
}
