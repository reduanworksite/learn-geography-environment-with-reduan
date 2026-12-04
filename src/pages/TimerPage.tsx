import { useEffect, useRef, useState } from 'react' ;
import { useProgress } from '../lib/store' ;
import { Reveal } from '../lib/motion' ;

export function TimerPage() {
  const { addSession, progress } = useProgress();
  const [totalSec, setTotalSec] = useState(25 * 60);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<'focus'| 'pomodoro' >('focus' );
  const [volume, setVolume] = useState(0.7);
  const [focusMode, setFocusMode] = useState(false);
  const [locked, setLocked] = useState(false);
  const [msg, setMsg] = useState('' );
  const timer = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!running) return;
    timer.current = window.setInterval(() => setLeft(l => {
      if (l <= 1) {
        setRunning(false);
        playAlarm();
        const mins = Math.round(totalSec / 60);
        addSession(mins);
        setMsg(`সময় শেষ! ${mins} মিনিটের সেশন রেকর্ড হয়েছে${mins >= 30 ? '(+10 XP)' : '' }।`);
        return 0;
      }
      return l - 1;
    }), 1000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [running, totalSec]);

  const playAlarm = () => {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const o = ctx.createOscillator(); const g = ctx.createGain();
      g.gain.value = volume; o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.8);
    } catch { /* audio unavailable */ }
  };

  const mm = Math.floor(left / 60), ss = left % 60;
  const pct = totalSec > 0 ? (left / totalSec) * 100 : 0;
  const R = 90, C = 2 * Math.PI * R;

  return (
    <div>
      <Reveal><h1 className="text-3xl font-bold" > Study Timer &amp; Alarm</h1></Reveal>
      <p className="opacity-75" >বৃত্তাকার টাইমার — Start / Pause / Resume / Reset, সময় বাড়ানো-কমানো, Pomodoro মোড, অ্যালার্ম।</p>
      <div className="mt-5 grid gap-6 lg:grid-cols-2" >
        <Reveal><div className={`glass rounded-3xl p-6 text-center ${focusMode ? 'ring-4 ring-emerald-500' : '' }`}>
          <div className="relative mx-auto h-56 w-56" >
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" >
              <circle cx="100" cy="100" r={R} fill="none" stroke="#d1fae5" strokeWidth="12"/>
              <circle cx="100" cy="100" r={R} fill="none" stroke="#10b981" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C - (pct / 100) * C} className="ring-anim"/>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center" >
              <span className="text-5xl font-bold" >{String(mm).padStart(2, '0' )}:{String(ss).padStart(2, '0' )}</span>
              <span className="text-sm opacity-70" >{mode === 'pomodoro' ? 'Pomodoro' : 'Focus' } • {Math.round(pct)}% বাকি</span>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2" >
            <button onClick={() => setRunning(true)} disabled={running || left === 0} className="btn-motion rounded-full bg-emerald-600 px-5 py-2 font-bold text-white disabled:opacity-40" >▶ Start</button>
            <button onClick={() => setRunning(false)} disabled={!running} className="btn-motion rounded-full border border-emerald-600 px-5 py-2 font-bold disabled:opacity-40" > Pause</button>
            <button onClick={() => { setLeft(totalSec); setRunning(false); setMsg('' ); }} className="btn-motion rounded-full border px-5 py-2 font-bold" >↻ Reset</button>
            <button onClick={() => { const n = totalSec + 300; setTotalSec(n); setLeft(l => l + 300); }} disabled={locked} className="btn-motion rounded-full border px-4 py-2" >+5 মিনিট</button>
            <button onClick={() => { const n = Math.max(60, totalSec - 300); setTotalSec(n); setLeft(l => Math.max(0, l - 300)); }} disabled={locked} className="btn-motion rounded-full border px-4 py-2" >−5 মিনিট</button>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm" >
            <label>কাস্টম সময় (মিনিট)
              <input type="number" min={1} max={480} defaultValue={25} disabled={locked}
                onChange={e => { const m = Math.max(1, Number(e.target.value) || 1); setTotalSec(m * 60); setLeft(m * 60); }}
                className="ml-2 w-20 rounded border px-2 py-1"/>
            </label>
            <label className="flex items-center gap-1" ><input type="checkbox" checked={mode === 'pomodoro' } onChange={e => { setMode(e.target.checked ? 'pomodoro' : 'focus' ); if (e.target.checked) { setTotalSec(25 * 60); setLeft(25 * 60); } }} /> Pomodoro (২৫ মিনিট)</label>
            <label className="flex items-center gap-1" ><input type="checkbox" checked={focusMode} onChange={e => setFocusMode(e.target.checked)} /> Focus Mode</label>
            <label className="flex items-center gap-1" ><input type="checkbox" checked={locked} onChange={e => setLocked(e.target.checked)} /> Settings Lock</label>
          </div>
          <div className="mt-4 flex items-center justify-center gap-3 text-sm" >
            <label> ভলিউম <input type="range" min={0} max={1} step={0.1} value={volume} onChange={e => setVolume(Number(e.target.value))} /></label>
            <button onClick={playAlarm} className="btn-motion rounded-full border px-4 py-1.5" > Test Alarm</button>
          </div>
          {msg && <p className="mt-3 rounded-xl bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-900" >{msg}</p>}
          <p className="mt-3 text-xs opacity-60" > ব্রাউজার সীমা: ওয়েবসাইট বন্ধ থাকলে বা ট্যাব বন্ধ হলে ব্যাকগ্রাউন্ড অ্যালার্ম বাজবে না — এটি ব্রাউজারের সীমাবদ্ধতা, অ্যাপের ত্রুটি নয়। টাইমার চলাকালীন ট্যাবটি খোলা রাখুন।</p>
        </div>
        </Reveal>
        <Reveal delay={120}><div className="glass rounded-3xl p-6" >
          <h2 className="font-bold" > Session History (localStorage)</h2>
          {progress.sessions.length === 0 ? <p className="mt-2 text-sm opacity-75" >এখনো কোনো সেশন রেকর্ড হয়নি।</p> : (
            <ul className="mt-2 space-y-1 text-sm" >
              {progress.sessions.slice(-10).reverse().map((s, i) => <li key={i} className="rounded-lg bg-emerald-50 px-3 py-2 dark:bg-emerald-950" >{s.date} — {s.minutes} মিনিট{s.topic ? `• ${s.topic}`: '' }</li>)}
            </ul>
          )}
          <p className="mt-3 text-sm" >মোট পড়ার সময়: <b>{Math.floor(progress.totalMinutes / 60)} ঘণ্টা {progress.totalMinutes % 60} মিনিট</b> • মোট XP: <b>{progress.xp}</b></p>
          <audio ref={audioRef} hidden />
        </div></Reveal>
      </div>
    </div>
  );
}
