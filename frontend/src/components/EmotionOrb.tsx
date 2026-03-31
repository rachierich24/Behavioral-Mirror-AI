'use client';
import { motion } from 'framer-motion';
import { useBehavioral, EmotionState } from '@/context/BehavioralContext';

const CONFIG: Record<EmotionState, {
  core: string; ring: string; glow: string; label: string; pulse: number;
}> = {
  calm:          { core: '#10B981', ring: '#34D399', glow: 'rgba(16,185,129,0.4)',  label: 'CALM',          pulse: 3.2 },
  anxious:       { core: '#F59E0B', ring: '#FBBF24', glow: 'rgba(245,158,11,0.4)', label: 'ANXIOUS',       pulse: 1.6 },
  panic:         { core: '#F43F5E', ring: '#FB7185', glow: 'rgba(244,63,94,0.5)',  label: 'PANIC',         pulse: 0.7 },
  overconfident: { core: '#8B5CF6', ring: '#A78BFA', glow: 'rgba(139,92,246,0.4)', label: 'OVERCONFIDENT', pulse: 2.0 },
};

interface Props { size?: 'sm' | 'md' | 'lg' }

export default function EmotionOrb({ size = 'md' }: Props) {
  const { emotion } = useBehavioral();
  const cfg = CONFIG[emotion.state];

  const dim = size === 'sm' ? 32 : size === 'md' ? 80 : 160;
  const ringDim = dim * 1.6;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: dim, height: dim }}
    >
      {/* Outer ring */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: ringDim, height: ringDim,
          border: `1px solid ${cfg.ring}`,
          opacity: 0.25,
        }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.1, 0.25] }}
        transition={{ duration: cfg.pulse, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Middle ring */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: dim * 1.25, height: dim * 1.25,
          border: `1px solid ${cfg.ring}`,
          opacity: 0.4,
        }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.15, 0.4] }}
        transition={{ duration: cfg.pulse, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
      />

      {/* Core orb */}
      <motion.div
        className="rounded-full relative flex items-center justify-center"
        style={{
          width: dim, height: dim,
          background: `radial-gradient(circle at 35% 35%, ${cfg.ring}, ${cfg.core})`,
          boxShadow: `0 0 ${dim * 0.5}px ${cfg.glow}, 0 0 ${dim * 0.2}px ${cfg.glow}`,
        }}
        animate={{
          scale: emotion.state === 'panic' ? [1, 1.08, 1] : [1, 1.03, 1],
          boxShadow: [
            `0 0 ${dim * 0.5}px ${cfg.glow}, 0 0 ${dim * 0.2}px ${cfg.glow}`,
            `0 0 ${dim * 0.8}px ${cfg.glow}, 0 0 ${dim * 0.3}px ${cfg.glow}`,
            `0 0 ${dim * 0.5}px ${cfg.glow}, 0 0 ${dim * 0.2}px ${cfg.glow}`,
          ],
        }}
        transition={{ duration: cfg.pulse, repeat: Infinity, ease: 'easeInOut' }}
      >
        {size !== 'sm' && (
          <div className="text-center">
            <p className="text-white font-display font-bold" style={{ fontSize: size === 'lg' ? 14 : 9 }}>
              {cfg.label}
            </p>
            {size === 'lg' && (
              <p className="text-white/80 font-mono" style={{ fontSize: 11 }}>
                {emotion.score.toFixed(0)}/100
              </p>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
