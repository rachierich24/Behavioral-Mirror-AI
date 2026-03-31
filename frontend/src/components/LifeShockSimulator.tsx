'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import axios from 'axios';

interface MonthlyProjection {
  month: string; income: number; expenses: number;
  emi_total: number; free_cash: number; cumulative_savings: number;
}
interface ShockResponse {
  projections: MonthlyProjection[];
  survival_months: number;
  danger_threshold_month: string | null;
  summary: string;
}

interface Props {
  proposedEmi: number;
}

export default function LifeShockSimulator({ proposedEmi }: Props) {
  const [rent, setRent] = useState(0);
  const [rate, setRate] = useState(0);
  const [income, setIncome] = useState(0);
  const [data, setData] = useState<ShockResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.post<ShockResponse>('http://localhost:8000/api/life-shock', {
        rent_increase_pct: rent, interest_rate_hike_pct: rate,
        income_drop_pct: income, proposed_emi: proposedEmi,
      });
      setData(res.data);
    } catch {
      // Mock fallback data
      const mock: MonthlyProjection[] = Array.from({ length: 12 }, (_, i) => {
        const fc = 25000 - (proposedEmi * 0.7) - (rent * 250) - (income * 1200) - (rate * 500);
        return {
          month: new Date(2026, i).toLocaleString('en-IN', { month: 'short', year: '2-digit' }),
          income: 120000 * (1 - income / 100),
          expenses: 50000 * (1 + rent / 100),
          emi_total: 13000 + proposedEmi,
          free_cash: fc - i * 200,
          cumulative_savings: Math.max(0, (fc - i * 200) * (i + 1)),
        };
      });
      const danger = mock.find(m => m.free_cash < 0);
      setData({
        projections: mock,
        survival_months: danger ? mock.indexOf(danger) : 12,
        danger_threshold_month: danger?.month ?? null,
        summary: danger
          ? `⚠️ Cash flow turns negative in ${danger.month}. ${mock.indexOf(danger)} months of buffer.`
          : 'Cash flow remains positive across all 12 months.',
      });
    } finally {
      setLoading(false);
    }
  }, [rent, rate, income, proposedEmi]);

  useEffect(() => {
    const t = setTimeout(fetch, 400);
    return () => clearTimeout(t);
  }, [fetch]);

  const hasDanger = data?.danger_threshold_month != null;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const fc = payload[0]?.payload?.free_cash ?? 0;
    return (
      <div className="glass rounded-xl p-3 text-xs" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
        <p className="text-slate-400 mb-1.5 font-medium">{label}</p>
        <p className="text-emerald-400">Income: ₹{payload[0]?.payload?.income?.toLocaleString('en-IN')}</p>
        <p className="text-rose-400">Expenses: ₹{payload[0]?.payload?.expenses?.toLocaleString('en-IN')}</p>
        <p className="text-indigo-400">EMIs: ₹{payload[0]?.payload?.emi_total?.toLocaleString('en-IN')}</p>
        <p className={`font-bold mt-1 ${fc >= 0 ? 'text-emerald-300' : 'text-rose-400'}`}>
          Free Cash: ₹{fc.toLocaleString('en-IN')}
        </p>
      </div>
    );
  };

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <p className="text-xs text-slate-500 uppercase tracking-widest mb-0.5">Life Shock Simulator</p>
        <h3 className="text-white font-display font-bold">Stress-Test Your Budget</h3>
        <p className="text-slate-500 text-xs mt-1">Drag the sliders to simulate real-world financial shocks</p>
      </div>

      <div className="p-5 space-y-5">
        {/* Sliders */}
        <div className="space-y-4">
          <SliderRow label="Rent Increase" value={rent} onChange={setRent} min={0} max={50} unit="%" color="#F43F5E" />
          <SliderRow label="Interest Rate Hike" value={rate} onChange={setRate} min={0} max={5} step={0.25} unit="%" color="#F59E0B" />
          <SliderRow label="Income Drop" value={income} onChange={setIncome} min={0} max={30} unit="%" color="#A78BFA" />
        </div>

        {/* EMI context */}
        {proposedEmi > 0 && (
          <div className="flex items-center justify-between text-sm p-3 rounded-xl" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
            <span className="text-slate-400">Proposed monthly EMI</span>
            <span className="text-indigo-400 font-mono font-bold">₹{Math.round(proposedEmi).toLocaleString('en-IN')}</span>
          </div>
        )}

        {/* Summary */}
        {data && (
          <motion.div
            key={`${rent}-${rate}-${income}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl p-3 text-sm"
            style={{
              background: hasDanger ? 'rgba(244,63,94,0.08)' : 'rgba(16,185,129,0.08)',
              border: `1px solid ${hasDanger ? 'rgba(244,63,94,0.2)' : 'rgba(16,185,129,0.2)'}`,
            }}
          >
            <p className={hasDanger ? 'text-rose-300' : 'text-emerald-300'}>{data.summary}</p>
          </motion.div>
        )}

        {/* Chart */}
        {data && (
          <motion.div key={`chart-${rent}-${rate}-${income}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-xs text-slate-500 mb-3 uppercase tracking-widest">12-Month Free Cash Flow</p>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={data.projections} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="fcGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={hasDanger ? '#F43F5E' : '#10B981'} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={hasDanger ? '#F43F5E' : '#10B981'} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={0} stroke="rgba(244,63,94,0.5)" strokeDasharray="4 4" />
                {data.danger_threshold_month && (
                  <ReferenceLine
                    x={data.danger_threshold_month}
                    stroke="#F43F5E"
                    strokeWidth={2}
                    label={{ value: '⚠️ Danger', fill: '#F43F5E', fontSize: 10 }}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="free_cash"
                  stroke={hasDanger ? '#F43F5E' : '#10B981'}
                  strokeWidth={2}
                  fill="url(#fcGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-4">
            <div className="w-5 h-5 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
}

function SliderRow({ label, value, onChange, min, max, step = 1, unit, color }: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step?: number; unit: string; color: string;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-sm text-slate-300">{label}</span>
        <span className="font-mono text-sm font-bold" style={{ color }}>
          {value > 0 ? '+' : ''}{value}{unit}
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--thumb-color': color } as React.CSSProperties}
      />
      <div className="flex justify-between text-xs text-slate-600 mt-0.5">
        <span>{min}{unit}</span><span>{max}{unit}</span>
      </div>
    </div>
  );
}
