import { useEffect, useRef, useState } from 'react' ;
import { EarthCanvas } from './Earth' ;

const STAGES = [
  { t: 'মহাকাশ থেকে পৃথিবী' , en: 'Space View — Earth among the stars' , dur: 1500 },
  { t: 'পৃথিবী ঘুরছে…' , en: 'Earth Rotation' , dur: 1500 },
  { t: 'এশিয়ার দিকে এগিয়ে যাচ্ছি…' , en: 'Towards Asia' , dur: 1500 },
  { t: 'বাংলাদেশ' , en: 'Bangladesh' , dur: 1800 },
  { t: 'নদী, বদ্বীপ ও সবুজ ভূমি' , en: 'Rivers, Delta & Green Land' , dur: 1200 },
];

export function Intro({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [reduced, setReduced] = useState(() => localStorage.getItem('lg-reduced-motion' ) === '1' );
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (paused || finished || reduced) return;
    timer.current = window.setTimeout(() => {
      if (stage < STAGES.length - 1) setStage(s => s + 1);
      else setFinished(true);
    }, STAGES[stage].dur);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [stage, paused, finished, reduced]);

  useEffect(() => { if (reduced) setFinished(true); }, [reduced]);

  const finish = () => { localStorage.setItem('lg-intro-seen' , '1' ); onDone(); };

  if (finished) {
    return (
      <div className="relative flex min-h-[92vh] flex-col items-center justify-center overflow-hidden bg-[#052e16] px-4 text-center text-white" >
        <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/25 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-500/20 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-amber-400/15 blur-[90px]" />
        <div className="pointer-events-none absolute inset-0 opacity-30" ><EarthCanvas height={600} interactive={false} autoRotate /></div>
        <div className="relative z-10" >
          <img src="./logo.svg" alt="Learn Geography & Environment with Reduan — logo" className="mx-auto h-24 w-24 floaty drop-shadow-[0_0_25px_rgba(16,185,129,.55)]" />
          <p className="gold-shimmer mt-4 text-sm tracking-widest font-en" >EXPLORE THE EARTH • UNDERSTAND THE ENVIRONMENT • ACHIEVE EXCELLENCE</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight md:text-6xl" ><span className="hero-word" style={{ animationDelay: '0ms' }}>Learn</span> <span className="hero-word" style={{ animationDelay: '90ms' }}>Geography</span> <span className="hero-word" style={{ animationDelay: '180ms' }}>&amp;</span> <span className="hero-word" style={{ animationDelay: '270ms' }}>Environment</span><br /><span className="hero-word text-gradient" style={{ animationDelay: '360ms' }}>with</span> <span className="hero-word text-gradient" style={{ animationDelay: '450ms' }}>Reduan</span></h1>
          <p className="mt-4 text-xl text-emerald-100" >ভূগোল ও পরিবেশের জ্ঞানভিত্তিক পৃথিবীতে স্বাগতম।</p>
          <p className="mt-1 text-emerald-200" >দেখে শিখি, বুঝে পড়ি, জ্ঞানের পৃথিবী গড়ি।</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3" >
            <a href="#/subject/sub-01" onClick={finish} className="btn-glow btn-motion cta-pulse rounded-full bg-emerald-500 px-6 py-3 font-semibold text-white shadow-lg hover:bg-emerald-400" >▶ Start Learning</a>
            <a href="#/" onClick={finish} className="btn-motion rounded-full bg-white px-6 py-3 font-semibold text-emerald-900 hover:bg-emerald-100" >Explore My Syllabus</a>
            <a href="#/dashboard" onClick={finish} className="btn-motion rounded-full border border-emerald-300 px-6 py-3 font-semibold text-emerald-100 hover:bg-emerald-800" >Continue Learning</a>
            <a href="#/dashboard" onClick={finish} className="btn-motion rounded-full border border-emerald-300 px-6 py-3 font-semibold text-emerald-100 hover:bg-emerald-800" >View Dashboard</a>
          </div>
          <button onClick={() => { setFinished(false); setStage(0); }} className="mt-6 text-sm text-emerald-300 underline" >↻ Replay Intro</button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[92vh] flex-col bg-[#020617] text-white" >
      <div className="relative flex-1" >
        <EarthCanvas height={560} interactive={false} autoRotate={!paused} />
        {stage >= 3 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" >
            <div className="pulse-ring rounded-full border-4 border-emerald-400 px-8 py-4 text-center" >
              <div className="text-3xl font-bold text-emerald-300" >বাংলাদেশ</div>
              <div className="font-en text-sm tracking-widest text-white" >BANGLADESH • 23.8°N, 90.4°E</div>
            </div>
          </div>
        )}
      </div>
      <div className="relative z-10 bg-gradient-to-t from-[#052e16] to-transparent px-4 pb-6 pt-10 text-center" >
        <div className="mb-2 flex justify-center gap-1" >
          {STAGES.map((_, i) => (
            <span key={i} className={`h-1.5 w-10 rounded-full transition-all duration-500 ${i <= stage ? 'bg-emerald-400' : 'bg-white/25' }`} />
          ))}
        </div>
        <p key={stage} className="page-enter text-2xl font-bold" >{STAGES[stage].t}</p>
        <p className="font-en text-sm text-emerald-200" >{STAGES[stage].en}</p>
        <p className="mt-1 text-xs text-white/60" >ধাপ {stage + 1} / {STAGES.length} • মোট ~৮ সেকেন্ড • স্টাইলাইজড চিত্র (বাস্তব স্যাটেলাইট ডেটা নয়)</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2" >
          <button onClick={finish} className="btn-motion rounded-full bg-emerald-500 px-5 py-2 font-semibold" >Skip Intro →</button>
          <button onClick={() => setPaused(p => !p)} className="btn-motion rounded-full border border-white/40 px-5 py-2" >{paused ? '▶ Resume' : ' Pause' }</button>
          <button onClick={() => { setStage(0); setPaused(false); }} className="btn-motion rounded-full border border-white/40 px-5 py-2" >↻ Replay</button>
          <button onClick={() => { localStorage.setItem('lg-reduced-motion' , '1' ); setReduced(true); }} className="btn-motion rounded-full border border-white/40 px-5 py-2" >Reduced Motion</button>
        </div>
      </div>
    </div>
  );
}
