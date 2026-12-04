import { useEffect, useRef, useState } from 'react' ;

export interface AnimStep { title: string; text: string }

const COLORS = ['#166534' , '#0284c7' , '#d4af37' , '#10b981' ];

/** Interactive 2D stepper animation: SVG stage diagram + Bangla explanations. */
export function Anim2D({ title, steps }: { title: string; steps: AnimStep[] }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [zoom, setZoom] = useState(1);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    timer.current = window.setTimeout(() => {
      setStep(s => (s + 1 < steps.length ? s + 1 : (setPlaying(false), s)));
    }, 3000 / speed);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [playing, step, speed, steps.length]);

  return (
    <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white dark:border-emerald-900 dark:bg-slate-900" >
      <div className="flex items-center justify-between bg-emerald-700 px-4 py-2 text-white" >
        <span className="font-semibold" > {title}</span>
        <span className="text-xs" >ধাপ {step + 1}/{steps.length}</span>
      </div>
      <div className="p-4" >
        {/* SVG stage diagram */}
        <div style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }} className="transition-transform" >
          <svg viewBox="0 0 640 170" className="w-full" role="img" aria-label={title}>
            <defs>
              <marker id="arr"markerWidth="8"markerHeight="8"refX="7"refY="3"orient="auto" ><path d="M0,0 L8,3 L0,6 Z" fill="#166534"/></marker>
            </defs>
            {steps.map((s, i) => {
              const x = 30 + i * 150;
              const active = i === step;
              const done = i < step;
              return (
                <g key={i} opacity={done || active ? 1 : 0.45}>
                  {i < steps.length - 1 && <line x1={x + 62} y1="60"x2={x + 88} y2="60" stroke="#166534" strokeWidth="3"markerEnd="url(#arr)"/>}
                  <circle cx={x + 30} cy="60" r="30" fill={active ? COLORS[i % COLORS.length] : done ? '#86efac' : '#e5e7eb' } stroke="#052e16" strokeWidth="2"/>
                  <text x={x + 30} y="66"textAnchor="middle"fontSize="20"fontWeight="bold" fill={active ? '#fff' : '#052e16' }>{i + 1}</text>
                  <text x={x + 30} y="115"textAnchor="middle"fontSize="12"fontWeight="600" fill="currentColor" className="fill-emerald-900" >{s.title.replace(/^ধাপ \d+ — /, '' )}</text>
                </g>
              );
            })}
            {/* animated flow dots */}
            <circle cx={70 + step * 150} cy="150" r="6" fill="#0284c7" >
              <animate attributeName="cx"values={`${70 + step * 150};${110 + step * 150};${70 + step * 150}`} dur="2s"repeatCount="indefinite"/>
            </circle>
          </svg>
        </div>
        <div className="mt-2 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950" >
          <p className="font-bold text-emerald-900 dark:text-emerald-100" >{steps[step].title}</p>
          <p className="mt-1 text-sm leading-relaxed" >{steps[step].text}</p>
        </div>
        {/* controls */}
        <div className="mt-3 flex flex-wrap items-center gap-2" >
          <button onClick={() => setPlaying(p => !p)} className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white" >{playing ? ' Pause' : '▶ Play' }</button>
          <button onClick={() => { setPlaying(false); setStep(0); }} className="rounded-full border border-emerald-600 px-4 py-1.5 text-sm" >↻ Replay</button>
          <button disabled={step === 0} onClick={() => setStep(s => Math.max(0, s - 1))} className="rounded-full border px-3 py-1.5 text-sm disabled:opacity-40" >← Prev Step</button>
          <button disabled={step === steps.length - 1} onClick={() => setStep(s => Math.min(steps.length - 1, s + 1))} className="rounded-full border px-3 py-1.5 text-sm disabled:opacity-40" >Next Step →</button>
          <label className="text-sm" >গতি
            <select value={speed} onChange={e => setSpeed(Number(e.target.value))} className="ml-1 rounded border px-1 py-0.5" >
              <option value={0.5}>0.5×</option><option value={1}>1×</option><option value={1.5}>1.5×</option><option value={2}>2×</option>
            </select>
          </label>
          <label className="text-sm" >জুম
            <select value={zoom} onChange={e => setZoom(Number(e.target.value))} className="ml-1 rounded border px-1 py-0.5" >
              <option value={0.8}>80%</option><option value={1}>100%</option><option value={1.25}>125%</option><option value={1.5}>150%</option>
            </select>
          </label>
          <button onClick={() => { setStep(0); setPlaying(false); setZoom(1); }} className="rounded-full border px-3 py-1.5 text-sm" >Reset</button>
        </div>
        <div className="mt-3 flex gap-2" >
          {steps.map((s, i) => (
            <button key={i} onClick={() => { setStep(i); setPlaying(false); }} className={`h-2 flex-1 rounded-full ${i <= step ? 'bg-emerald-500' : 'bg-emerald-200 dark:bg-slate-700' }`} aria-label={s.title} />
          ))}
        </div>
      </div>
    </div>
  );
}
