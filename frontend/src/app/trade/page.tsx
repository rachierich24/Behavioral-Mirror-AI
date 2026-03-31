'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, ShoppingBag, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { useBehavioral } from '@/context/BehavioralContext';
import EmotionOrb from '@/components/EmotionOrb';
import FrictionGate from '@/components/FrictionGate';

interface Stock {
  symbol: string; name: string; qty: number;
  avg_price: number; current_price: number; change_pct: number; value: number;
}

const MOCK_STOCKS: Stock[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', qty: 10, avg_price: 2450, current_price: 2890, change_pct: 2.3, value: 28900 },
  { symbol: 'INFY', name: 'Infosys Ltd', qty: 25, avg_price: 1650, current_price: 1520, change_pct: -1.8, value: 38000 },
  { symbol: 'HDFC', name: 'HDFC Bank', qty: 15, avg_price: 1580, current_price: 1720, change_pct: 0.7, value: 25800 },
  { symbol: 'TCS', name: 'Tata Consultancy', qty: 8, avg_price: 3800, current_price: 4100, change_pct: 1.2, value: 32800 },
  { symbol: 'WIPRO', name: 'Wipro Ltd', qty: 50, avg_price: 480, current_price: 425, change_pct: -2.1, value: 21250 },
];

export default function TradePage() {
  const [stocks, setStocks] = useState<Stock[]>(MOCK_STOCKS);
  const [selected, setSelected] = useState<Stock>(MOCK_STOCKS[0]);
  const [action, setAction] = useState<'buy' | 'sell'>('sell');
  const [qty, setQty] = useState(1);
  const [showFriction, setShowFriction] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const { emotion, resetDecisionTimer } = useBehavioral();

  useEffect(() => {
    axios.get('http://localhost:8000/api/profile').then(r => {
      if (r.data.stocks) setStocks(r.data.stocks);
    }).catch(() => {});
    resetDecisionTimer();
  }, [resetDecisionTimer]);

  // Simulate real-time price fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
      setStocks(prev => prev.map(s => ({
        ...s,
        current_price: s.current_price * (1 + (Math.random() - 0.498) * 0.002),
        change_pct: s.change_pct + (Math.random() - 0.5) * 0.1,
      })));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const totalAmount = selected.current_price * qty;
  const pnl = (selected.current_price - selected.avg_price) * qty;
  const isPnlPositive = pnl >= 0;

  const handleSubmit = () => {
    if (emotion.intervention_required || emotion.score > 60) {
      setShowFriction(true);
    } else {
      executeOrder();
    }
  };

  const executeOrder = async () => {
    setShowFriction(false);
    await axios.post('http://localhost:8000/api/log-decision', {
      action_type: `stock_${action}`,
      amount: totalAmount,
      emotion_state: emotion.state,
      emotion_score: emotion.score,
      intervention_shown: showFriction,
      user_overrode: showFriction,
      notes: `${action.toUpperCase()} ${qty} ${selected.symbol} @ ₹${selected.current_price.toFixed(0)}`,
    }).catch(() => {});
    setSuccessMsg(`✅ Order placed: ${action.toUpperCase()} ${qty} × ${selected.symbol} @ ₹${selected.current_price.toFixed(0)}`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const emotionColor = { calm: '#10B981', anxious: '#F59E0B', panic: '#F43F5E', overconfident: '#8B5CF6' }[emotion.state];

  return (
    <div className="min-h-screen px-4 py-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-slate-500 text-sm">Behavioral-Aware</p>
          <h1 className="text-2xl font-display font-bold text-white">Stock Trading</h1>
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

      {/* Risk banner */}
      <AnimatePresence>
        {emotion.score > 55 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="rounded-xl p-3 mb-5 flex items-center gap-3"
            style={{ background: `${emotionColor}10`, border: `1px solid ${emotionColor}30` }}
          >
            <AlertTriangle size={16} style={{ color: emotionColor }} className="flex-shrink-0" />
            <p className="text-sm" style={{ color: emotionColor }}>
              {emotion.state === 'panic'
                ? '🚨 Panic Detected — The AI has flagged unusual urgency in your trading session. Review before submitting.'
                : emotion.state === 'anxious'
                ? '⚠️ Elevated Anxiety — Consider reviewing your strategy before placing a trade.'
                : '💜 Overconfidence Alert — Moving fast. Double-check your analysis.'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="rounded-xl p-3 mb-5 text-emerald-300 text-sm"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}
          >
            {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stock list */}
        <div className="lg:col-span-2 space-y-2">
          <p className="text-xs text-slate-500 uppercase tracking-widest mb-3">Your Portfolio</p>
          {stocks.map((s) => {
            const isUp = s.change_pct >= 0;
            const isSelected = s.symbol === selected.symbol;
            const gain = ((s.current_price - s.avg_price) / s.avg_price) * 100;
            return (
              <motion.button
                key={s.symbol}
                onClick={() => { setSelected(s); setQty(1); resetDecisionTimer(); }}
                className="w-full glass rounded-xl p-4 text-left glass-hover transition-all"
                style={isSelected ? { border: '1px solid rgba(99,102,241,0.4)' } : {}}
                whileHover={{ scale: 1.005 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs text-white"
                      style={{ background: isSelected ? '#6366F1' : 'rgba(255,255,255,0.06)' }}>
                      {s.symbol.slice(0, 3)}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{s.symbol}</p>
                      <p className="text-slate-500 text-xs">{s.name} · {s.qty} shares</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-mono font-semibold">₹{s.current_price.toFixed(0)}</p>
                    <div className="flex items-center gap-1 justify-end">
                      {isUp ? <TrendingUp size={11} className="text-emerald-400" /> : <TrendingDown size={11} className="text-rose-400" />}
                      <span className={`text-xs font-semibold ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {s.change_pct > 0 ? '+' : ''}{s.change_pct.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-white font-mono text-sm">₹{(s.value / 1000).toFixed(1)}k</p>
                    <p className={`text-xs font-semibold ${gain >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {gain >= 0 ? '+' : ''}{gain.toFixed(1)}% all-time
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Order panel */}
        <div className="space-y-4">
          <div className="glass rounded-2xl p-5">
            <p className="text-xs text-slate-500 uppercase tracking-widest mb-4">Place Order</p>

            {/* Stock header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-white font-display font-bold text-lg">{selected.symbol}</p>
                <p className="text-slate-500 text-xs">{selected.name}</p>
              </div>
              <div className="text-right">
                <p className="text-white font-mono font-bold">₹{selected.current_price.toFixed(0)}</p>
                <p className={`text-xs ${selected.change_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {selected.change_pct > 0 ? '+' : ''}{selected.change_pct.toFixed(2)}%
                </p>
              </div>
            </div>

            {/* Buy / Sell toggle */}
            <div className="flex rounded-xl overflow-hidden border border-white/10 mb-4">
              {(['buy', 'sell'] as const).map(a => (
                <button
                  key={a}
                  onClick={() => setAction(a)}
                  className="flex-1 py-2 text-sm font-semibold capitalize transition-all"
                  style={{
                    background: action === a ? (a === 'buy' ? '#10B981' : '#F43F5E') : 'transparent',
                    color: action === a ? '#fff' : '#64748B',
                  }}
                >
                  {a}
                </button>
              ))}
            </div>

            {/* Qty */}
            <div className="mb-4">
              <label className="text-xs text-slate-500 mb-2 block uppercase tracking-widest">Quantity</label>
              <div className="flex items-center gap-2">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-8 h-8 rounded-lg bg-white/5 text-white hover:bg-white/10 transition">−</button>
                <input
                  type="number" value={qty} min={1} max={selected.qty}
                  onChange={e => setQty(Math.max(1, Math.min(selected.qty, Number(e.target.value))))}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-center font-mono text-sm focus:outline-none focus:border-indigo-500"
                />
                <button onClick={() => setQty(Math.min(selected.qty, qty + 1))} className="w-8 h-8 rounded-lg bg-white/5 text-white hover:bg-white/10 transition">+</button>
              </div>
            </div>

            {/* Order summary */}
            <div className="rounded-xl p-3 mb-4 space-y-2 text-sm" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <div className="flex justify-between">
                <span className="text-slate-400">Order value</span>
                <span className="text-white font-mono">₹{totalAmount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Avg price</span>
                <span className="text-white font-mono">₹{selected.avg_price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">P&L</span>
                <span className={`font-mono font-semibold ${isPnlPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isPnlPositive ? '+' : ''}₹{pnl.toFixed(0)} ({((pnl / (selected.avg_price * qty)) * 100).toFixed(1)}%)
                </span>
              </div>
            </div>

            {/* Submit */}
            <motion.button
              onClick={handleSubmit}
              className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all"
              style={{
                background: action === 'buy'
                  ? 'linear-gradient(135deg, #10B981, #059669)'
                  : 'linear-gradient(135deg, #F43F5E, #E11D48)',
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <ShoppingBag size={14} className="inline mr-1.5" />
              {action === 'buy' ? 'Buy' : 'Sell'} {qty} × {selected.symbol}
            </motion.button>

            {emotion.score > 50 && (
              <p className="text-xs text-center mt-2" style={{ color: emotionColor }}>
                AI Risk Score: {emotion.score.toFixed(0)}/100 — {emotion.state}
              </p>
            )}
          </div>
        </div>
      </div>

      <FrictionGate
        open={showFriction}
        emotion={emotion}
        action={`${action.toUpperCase()} ${qty} × ${selected.symbol}`}
        amount={totalAmount}
        onClose={() => setShowFriction(false)}
        onProceed={executeOrder}
        onReviewGoals={() => { setShowFriction(false); window.location.href = '/'; }}
        onStressTest={() => { setShowFriction(false); window.location.href = '/loan'; }}
      />
    </div>
  );
}
