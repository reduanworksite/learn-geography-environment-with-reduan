import { createContext, useContext, useEffect, useState, type ReactNode } from 'react' ;

export interface ProgressState {
  completedTopics: string[];
  xp: number;
  streak: number;
  totalMinutes: number;
  sessions: { date: string; minutes: number; topic?: string }[];
  soundOn: boolean;
  animationsOn: boolean;
}

const KEY = 'lg-progress-v1' ;
const PLAN_KEY = 'lg-plan-v1' ;
const THEME_KEY = 'lg-theme' ;

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as ProgressState;
  } catch { /* ignore */ }
  return { completedTopics: [], xp: 0, streak: 0, totalMinutes: 0, sessions: [], soundOn: true, animationsOn: true };
}

export interface PlanState {
  days: number;
  hoursPerDay: number;
  minutesPerDay: number;
  restDays: number[];
  examDate: string;
  startDate: string;
}
export function loadPlan(): PlanState {
  try {
    const raw = localStorage.getItem(PLAN_KEY);
    if (raw) return JSON.parse(raw) as PlanState;
  } catch { /* ignore */ }
  return { days: 60, hoursPerDay: 4, minutesPerDay: 0, restDays: [5], examDate: '' , startDate: new Date().toISOString().slice(0, 10) };
}
export function savePlan(p: PlanState) { localStorage.setItem(PLAN_KEY, JSON.stringify(p)); }

interface Ctx {
  progress: ProgressState;
  completeTopic: (topicId: string) => boolean;
  addXp: (n: number, why: string) => void;
  addSession: (minutes: number, topic?: string) => void;
  toggleSound: () => void;
  toggleAnimations: () => void;
  lastReward: string | null;
  setLastReward: (s: string | null) => void;
}
const ProgressCtx = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);
  const [lastReward, setLastReward] = useState<string | null>(null);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(progress)); }, [progress]);

  const completeTopic = (topicId: string) => {
    if (progress.completedTopics.includes(topicId)) return false;
    setProgress(p => ({ ...p, completedTopics: [...p.completedTopics, topicId], xp: p.xp + 50 }));
    setLastReward('টপিক সম্পূর্ণ! +50 XP' );
    return true;
  };
  const addXp = (n: number, why: string) => {
    setProgress(p => ({ ...p, xp: p.xp + n }));
    setLastReward(`${why} +${n} XP`);
  };
  const addSession = (minutes: number, topic?: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setProgress(p => ({
      ...p,
      totalMinutes: p.totalMinutes + minutes,
      sessions: [...p.sessions, { date: today, minutes, topic }],
      xp: p.xp + (minutes >= 30 ? 10 : 0),
    }));
  };
  const toggleSound = () => setProgress(p => ({ ...p, soundOn: !p.soundOn }));
  const toggleAnimations = () => setProgress(p => ({ ...p, animationsOn: !p.animationsOn }));

  return (
    <ProgressCtx.Provider value={{ progress, completeTopic, addXp, addSession, toggleSound, toggleAnimations, lastReward, setLastReward }}>
      {children}
    </ProgressCtx.Provider>
  );
}
export function useProgress() {
  const c = useContext(ProgressCtx);
  if (!c) throw new Error('useProgress outside provider' );
  return c;
}

export function getTheme(): 'light' | 'dark' {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light' ) return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)' ).matches ? 'dark' : 'light' ;
}
export function saveTheme(t: 'light' | 'dark' ) { localStorage.setItem(THEME_KEY, t); }
