'use client';
import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

interface GoalImpact {
  goal_name: string; icon: string; current_deadline: string;
  new_deadline: string; delay_months: number; delay_display: string; severity: string;
}
interface CollisionData {
  affected_goals: GoalImpact[];
  total_monthly_impact: number;
  primary_message: string;
}

interface Props {
  amount: number;
  transactionType: string;
  tenureMonths?: number;
}

const SEV_COLOR = { low: '#34D399', medium: '#FBBF24', high: '#FB923C', critical: '#F43F5E' };

export default function GoalCollisionEngine({ amount, transactionType, tenureMonths = 60 }: Props) {
  const [data, setData] = useState<CollisionData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchCollision = useCallback(async () => {
    if (amount < 10_000) { setData(null); return; }
    setLoading(true);
    try {
      const emi = amount / tenureMonths;
      const res = await axios.post('http://localhost:8000/api/goal-collision', {
        transaction_type: transactionType, amount, emi, tenure_months: tenureMonths,
      });
      setData(res.data);
    } catch {
      // Mock fallback
      setData({
        primary_message: `This ${transactionType} of ₹${amount.toLocaleString('en-IN')} delays your First Home by 2yr 4mo`,
        total_monthly_impact: amount / tenureMonths,
        affected_goals: [
          { goal_name: 'First Home', icon: '🏡', current_deadline: 'Mar 2028', new_deadline: 'Jul 2030', delay_months: 28, delay_display: '2yr 4mo', severity: 'critical' },
          { goal_name: 'Emergency Fund', icon: '🛡️', current_deadline: 'Sep 2026', new_deadline: 'Mar 2027', delay_months: 6, delay_display: '6mo', severity: 'medium' },
          { goal_name: 'Retirement', icon: '🌴', current_deadline: 'Jan 2045', new_deadline: 'Nov 2046', delay_months: 22, delay_display: '1yr 10mo', severity: 'high' },
        ],
      });
    } finally {
      setLoading(false);
    }
  }, [amount, transactionType, tenureMonths]);

  useEffect(() => {
    const t = setTimeout(fetchCollision, 600);
    return () => clearTimeout(t);
  }, [fetchCollision]);

  if (amount < 10_000) return null;

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-widest mb-0.5">Goal Collision Engine</p>
            <h3 className="text-white font-display font-bold">Impact on Your Life Goals</h3>
          </div>
          {loading && (
            <div className="w-4 h-4 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {data && (
          <motion.div
            key={amount}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 space-y-3"
          >
            {/* Primary message */}
            <div className="rounded-xl p-3" style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)' }}>
              <p className="text-rose-400 font-semibold text-sm">⚡ {data.primary_message}</p>
            </div>

            {/* Monthly impact */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">New monthly EMI</span>
              <span className="text-white font-mono font-bold">₹{Math.round(data.total_monthly_impact).toLocaleString('en-IN')}</span>
            </div>

            {/* Goal cards */}
            <div className="space-y-2 mt-2">
              {data.affected_goals.map((g, i) => {
                const color = SEV_COLOR[g.severity as keyof typeof SEV_COLOR];
                return (
                  <motion.div
                    key={g.goal_name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="rounded-xl p-3"
                    style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${color}25` }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{g.icon}</span>
                        <span className="text-white text-sm font-medium">{g.goal_name}</span>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full font-semibold capitalize" style={{ background: `${color}20`, color }}>
                        {g.severity}
                      </span>
                    </div>

                    {/* Timeline */}
                    <div className="relative h-6 flex items-center">
                      <div className="absolute inset-x-0 h-0.5 rounded" style={{ background: 'rgba(255,255,255,0.06)' }} />
                      {/* Current deadline dot */}
                      <div className="absolute left-1/3 flex flex-col items-center" style={{ transform: 'translateX(-50%)' }}>
                        <div className="w-2 h-2 rounded-full bg-emerald-500 relative z-10" />
                        <p className="text-emerald-400 text-xs mt-1 whitespace-nowrap">{g.current_deadline}</p>
                      </div>
                      {/* Arrow */}
                      <motion.div
                        className="absolute text-xs font-mono"
                        style={{ left: '33%', color }}
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        ——→
                      </motion.div>
                      {/* New deadline dot */}
                      <div className="absolute right-4 flex flex-col items-center" style={{ transform: 'translateX(50%)' }}>
                        <div className="w-2 h-2 rounded-full relative z-10" style={{ background: color }} />
                        <p className="text-xs mt-1 whitespace-nowrap" style={{ color }}>{g.new_deadline}</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 mt-1">
                      Delayed by <span className="font-semibold" style={{ color }}>{g.delay_display}</span>
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
