'use client';
import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:8000';

export type EmotionState = 'calm' | 'anxious' | 'panic' | 'overconfident';

export interface BehavioralSignals {
  mouse_velocity: number;
  click_rate: number;
  typing_speed: number;
  backspace_ratio: number;
  decision_time: number;
  navigation_urgency: number;
  scroll_velocity: number;
}

export interface EmotionData {
  state: EmotionState;
  score: number;
  confidence: number;
  rule_flags: string[];
  explanation: string;
  intervention_required: boolean;
  reasoning_tree?: { label: string; inference: string; risk_impact: string; recommendation: string }[];
}

export interface CalibrationData {
  calibration_score: number;
  total_sessions: number;
  overrides_total: number;
  heeded_total: number;
  personalization_factor: number;
  status: string;
}

interface BehavioralCtx {
  signals: BehavioralSignals;
  emotion: EmotionData;
  calibration: CalibrationData;
  optIn: boolean;
  setOptIn: (val: boolean) => void;
  resetDecisionTimer: () => void;
  refreshCalibration: () => void;
}

const defaultSignals: BehavioralSignals = {
  mouse_velocity: 0.5, click_rate: 1, typing_speed: 40,
  backspace_ratio: 0.05, decision_time: 30, navigation_urgency: 0.5, scroll_velocity: 50,
};

const defaultEmotion: EmotionData = {
  state: 'calm', score: 12, confidence: 0.9, rule_flags: [],
  explanation: 'Monitoring your behavioral patterns...', intervention_required: false,
};

const defaultCalibration: CalibrationData = {
  calibration_score: 0, total_sessions: 0, overrides_total: 0, 
  heeded_total: 0, personalization_factor: 1.0, status: 'Initializing',
};

const BehavioralContext = createContext<BehavioralCtx>({
  signals: defaultSignals, emotion: defaultEmotion, 
  calibration: defaultCalibration, optIn: true, 
  setOptIn: () => {}, resetDecisionTimer: () => {}, refreshCalibration: () => {},
});

export function BehavioralProvider({ children }: { children: React.ReactNode }) {
  const [signals, setSignals] = useState<BehavioralSignals>(defaultSignals);
  const [emotion, setEmotion] = useState<EmotionData>(defaultEmotion);
  const [calibration, setCalibration] = useState<CalibrationData>(defaultCalibration);
  const [optIn, setOptIn] = useState(true);

  const mousePos = useRef<{ x: number; y: number; t: number }[]>([]);
  const clickTs = useRef<number[]>([]);
  const keyTs = useRef<number[]>([]);
  const backspaces = useRef(0);
  const totalKeys = useRef(0);
  const scrollPos = useRef<{ y: number; t: number }[]>([]);
  const decisionStart = useRef(Date.now());
  const navCount = useRef(0);
  const navStart = useRef(Date.now());

  const resetDecisionTimer = useCallback(() => {
    decisionStart.current = Date.now();
  }, []);

  const computeSignals = useCallback((): BehavioralSignals => {
    const now = Date.now();

    // Mouse velocity (last 500ms)
    const rm = mousePos.current.filter(p => now - p.t < 500);
    let mv = 0;
    if (rm.length > 1) {
      const speeds = rm.slice(1).map((p, i) => {
        const prev = rm[i];
        return Math.sqrt((p.x - prev.x) ** 2 + (p.y - prev.y) ** 2) / Math.max(p.t - prev.t, 1);
      });
      mv = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    }

    // Clicks in last 10s
    const cr = clickTs.current.filter(t => now - t < 10_000).length;

    // Typing speed (keystrokes/min over last 30s)
    const rk = keyTs.current.filter(t => now - t < 30_000);
    const ts = (rk.length / 30) * 60;

    // Backspace ratio
    const br = totalKeys.current > 0 ? backspaces.current / totalKeys.current : 0;

    // Decision time (seconds since reset)
    const dt = (now - decisionStart.current) / 1000;

    // Navigation urgency
    const elapsed = (now - navStart.current) / 60_000;
    const nu = elapsed > 0 ? navCount.current / elapsed : 0;

    // Scroll velocity (last 1s)
    const rs = scrollPos.current.filter(p => now - p.t < 1000);
    let sv = 0;
    if (rs.length > 1) {
      const d = rs.slice(1).map((p, i) => Math.abs(p.y - rs[i].y) / Math.max(p.t - rs[i].t, 1));
      sv = (d.reduce((a, b) => a + b, 0) / d.length) * 1000;
    }

    return {
      mouse_velocity: Math.round(mv * 100) / 100,
      click_rate: cr,
      typing_speed: Math.round(ts),
      backspace_ratio: Math.round(br * 100) / 100,
      decision_time: Math.round(dt),
      navigation_urgency: Math.round(nu * 10) / 10,
      scroll_velocity: Math.round(sv),
    };
  }, []);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      mousePos.current.push({ x: e.clientX, y: e.clientY, t: Date.now() });
      if (mousePos.current.length > 60) mousePos.current.shift();
    };
    const onClick = () => {
      clickTs.current.push(Date.now());
      if (clickTs.current.length > 100) clickTs.current.shift();
    };
    const onKey = (e: KeyboardEvent) => {
      keyTs.current.push(Date.now());
      totalKeys.current++;
      if (e.key === 'Backspace' || e.key === 'Delete') backspaces.current++;
      if (keyTs.current.length > 200) keyTs.current.shift();
    };
    const onScroll = () => {
      scrollPos.current.push({ y: window.scrollY, t: Date.now() });
      if (scrollPos.current.length > 50) scrollPos.current.shift();
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll);

    const refreshCalibration = async () => {
      try {
        const { data } = await axios.get<CalibrationData>(`${API}/api/calibration`);
        setCalibration(data);
      } catch {}
    };

    const interval = setInterval(async () => {
      if (!optIn) return;
      const s = computeSignals();
      setSignals(s);
      try {
        const { data } = await axios.post<EmotionData>(`${API}/api/emotion-score`, s);
        setEmotion(data);
      } catch {}
    }, 2500);

    const calInterval = setInterval(refreshCalibration, 10000);

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
      clearInterval(interval);
      clearInterval(calInterval);
    };
  }, [computeSignals, optIn]);

  return (
    <BehavioralContext.Provider value={{ 
      signals, emotion, calibration, optIn, setOptIn, 
      resetDecisionTimer, refreshCalibration: async () => {
        const { data } = await axios.get<CalibrationData>(`${API}/api/calibration`);
        setCalibration(data);
      }
    }}>
      {children}
    </BehavioralContext.Provider>
  );
}

export const useBehavioral = () => useContext(BehavioralContext);
