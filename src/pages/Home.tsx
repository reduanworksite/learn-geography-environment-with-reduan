import { useEffect, useMemo, useState } from 'react' ;
import { CountUp, Reveal, useHeroParallax } from '../lib/motion' ;
import { SYLLABUS } from '../data/syllabus' ;
import { EarthCanvas } from '../components/Earth' ;
import { useProgress } from '../lib/store' ;

const svgProps = { width: 30, height: 30, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const ICONS = [
  // 1 Geomorphology — mountain
  <svg key="m" {...svgProps}><path d="M3 20h18" /><path d="M5 20 10 6l3.5 7L16 9l3 11" /></svg>,
  // 2 Climatology — cloud with rain
  <svg key="c" {...svgProps}><path d="M17.5 18a4.5 4.5 0 0 0 .4-8.98 6 6 0 0 0-11.7 1.62A4 4 0 0 0 7 18h10.5Z" /><path d="M8 21l-1 2M12 21l-1 2M16 21l-1 2" /></svg>,
  // 3 Economic Geography — sprout
  <svg key="s" {...svgProps}><path d="M12 21v-8" /><path d="M12 13c0-4 3-6 8-6 0 4-3 6-8 6Z" /><path d="M12 13c0-4-3-6-8-6 0 4 3 6 8 6Z" /></svg>,
  // 4 Practical Geography II — compass
  <svg key="cp" {...svgProps}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></svg>,
  // 5 Sociology of Bangladesh — people
  <svg key="p" {...svgProps}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5" /><circle cx="17" cy="9" r="2.5" /><path d="M16 15.2c2.6.3 4.7 1.8 5.5 4.8" /></svg>,
  // 6 Political Organization UK/USA — landmark
  <svg key="l" {...svgProps}><path d="M3 21h18" /><path d="M5 21v-9M9.5 21v-9M14.5 21v-9M19 21v-9" /><path d="m12 3 9 5H3l9-5Z" /></svg>,
  // 7 Economy of Bangladesh — trending chart
  <svg key="e" {...svgProps}><path d="M3 3v18h18" /><path d="m7 14 4-4 3 3 5-6" /><path d="M15 7h4v4" /></svg>,
  // 8 Functional English — pen
  <svg key="pe" {...svgProps}><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3Z" /><path d="m15 5 4 4" /></svg>,
  // 9 Applied ICT — laptop
  <svg key="la" {...svgProps}><rect x="4" y="5" width="16" height="11" rx="1.5" /><path d="M2 19h20" /></svg>,
  // 10 ICT Practical — monitor
  <svg key="mo" {...svgProps}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M9 20h6M12 16v4" /></svg>,
  // 11 Viva-voce — graduation cap
  <svg key="g" {...svgProps}><path d="m12 4 10 4-10 4L2 8l10-4Z" /><path d="M6 10v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" /><path d="M22 8v6" /></svg>,
];

export function SubjectCard({ s, i }: { s: (typeof SYLLABUS.subjects)[number]; i: number }) {
  return (
    <Reveal delay={i * 70}>
    <article className="card3d glass rounded-3xl p-5" >
      <div className="flex items-start justify-between" >
        <span className="icon-chip flex h-14 w-14 items-center justify-center rounded-2xl floaty" style={{ animationDelay: `${i * 0.3}s`}}>{ICONS[i]}</span>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100" >
          {s.topics.length} টপিক • PROVISIONAL
        </span>
      </div>
      <h3 className="mt-3 text-xl font-bold" >{s.nameBn}</h3>
      <p className="font-en text-sm text-emerald-700 dark:text-emerald-300" >{s.nameEn}</p>
      <p className="mt-2 text-sm opacity-80" >
        কোড: {s.code ?? 'যাচাই বাকি' } • নম্বর: {s.marks ?? 'যাচাই বাকি' }{s.credits ? `• ক্রেডিট: ${s.credits}`: '' }
      </p>
      <div className="mt-3 flex items-center gap-3" >
        <ProgressRing pct={0} />
        <span className="text-sm" >অগ্রগতি ০% — এখনো পড়া শুরু হয়নি</span>
      </div>
      <div className="mt-4 flex gap-2" >
        <a href={`#/subject/${s.id}`} className="flex-1 rounded-full bg-emerald-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-emerald-500" >Explore Subject</a>
        <a href={`#/subject/${s.id}`} className="rounded-full border border-emerald-600 px-4 py-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300" >Continue →</a>
      </div>
    </article>
    </Reveal>
  );
}

export function ProgressRing({ pct, size = 52 }: { pct: number; size?: number }) {
  const r = 20, c = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);
  useEffect(() => { const t = requestAnimationFrame(() => setShown(pct)); return () => cancelAnimationFrame(t); }, [pct]);
  return (
    <svg width={size} height={size} viewBox="0 0 52 52" className="shrink-0" >
      <circle cx="26" cy="26" r={r} fill="none" stroke="#d1fae5" strokeWidth="6"/>
      <circle cx="26" cy="26" r={r} fill="none" stroke="#10b981" strokeWidth="6" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c - (shown / 100) * c} transform="rotate(-90 26 26)" className="ring-anim"/>
      <text x="26" y="30"textAnchor="middle"fontSize="11"fontWeight="bold" fill="currentColor" >{shown}%</text>
    </svg>
  );
}

export function Home() {
  const { progress } = useProgress();
  const [q, setQ] = useState('' );
  const hero = useHeroParallax();
  const totalTopics = SYLLABUS.totals.topics;
  const done = progress.completedTopics.length;
  const results = useMemo(() => {
    if (!q.trim()) return null;
    const needle = q.trim().toLowerCase();
    return SYLLABUS.subjects.flatMap(s => s.topics.filter(t => t.titleBn.includes(q.trim()) || s.nameBn.includes(q.trim()) || s.nameEn.toLowerCase().includes(needle)).map(t => ({ s, t })));
  }, [q]);

  return (
    <div>
      {/* Hero */}
      <section ref={hero.ref} onMouseMove={hero.onMove} className="hero-gradient relative overflow-hidden rounded-[2rem] p-6 text-white shadow-2xl shadow-emerald-950/40 ring-1 ring-emerald-300/30 md:p-10" >
        <div className="hero-glow parallax-layer orb-drift -top-20 -right-10 h-64 w-64 bg-emerald-400/40" style={hero.layer(0.5)} />
        <div className="hero-glow parallax-layer bottom-0 left-1/3 h-48 w-48 bg-sky-400/30" style={hero.layer(0.8)} />
        <div className="hero-glow parallax-layer top-1/2 -left-16 h-40 w-40 bg-amber-300/20" style={hero.layer(0.3)} />
        <div className="cloud parallax-layer absolute top-6 right-10 text-5xl opacity-60" style={hero.layer(1)}></div>
        <div className="cloud parallax-layer absolute top-24 left-8 text-3xl opacity-40" style={{ ...hero.layer(1), animationDelay: '2s' }}></div>
        <div className="grid items-center gap-6 md:grid-cols-2" >
          <div>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide" >জাতীয় বিশ্ববিদ্যালয় • অনার্স ২য় বর্ষ • গ্রুপ B • PROVISIONAL SYLLABUS</span>
            <h1 className="mt-4 text-3xl font-bold leading-snug md:text-5xl" ><span className="hero-word" style={{ animationDelay: '0ms' }}>Learn</span> <span className="hero-word" style={{ animationDelay: '90ms' }}>Geography</span> <span className="hero-word" style={{ animationDelay: '180ms' }}>&amp;</span> <span className="hero-word" style={{ animationDelay: '270ms' }}>Environment</span><br /><span className="hero-word text-gradient" style={{ animationDelay: '360ms' }}>with</span> <span className="hero-word text-gradient" style={{ animationDelay: '450ms' }}>Reduan</span></h1>
            <p className="mt-3 text-lg text-emerald-100" >ভূগোল ও পরিবেশের জ্ঞানভিত্তিক পৃথিবীতে স্বাগতম।</p>
            <p className="font-en text-sm text-emerald-200" >Explore the Earth. Understand the Environment. Achieve Excellence.</p>
            <p className="mt-3 text-sm" > স্বাগতম, Reduan! গুরুদয়াল সরকারি কলেজ, কিশোরগঞ্জ — ভূগোল ও পরিবেশ বিভাগ, সেশন ২০২৪–২০২৫।</p>
            <div className="mt-4 flex flex-wrap gap-2" >
              <span className="rounded-full bg-white/15 px-3 py-1 text-sm" > ১১টি বিষয়</span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-sm" > {totalTopics}টি টপিক (প্রভিশনাল)</span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-sm" > সম্পূর্ণ: {done}টি</span>
              <span className="rounded-full bg-amber-400/90 px-3 py-1 text-sm font-bold text-amber-950" > <CountUp value={progress.xp} suffix="XP"/></span>
            </div>
            <div className="mt-5 flex flex-wrap gap-3" >
              <a href="#/subject/sub-01" className="btn-glow btn-motion cta-pulse rounded-full bg-emerald-400 px-6 py-3 font-bold text-emerald-950 hover:bg-emerald-300" >▶ Start Learning</a>
              <a href="#/dashboard" className="btn-motion rounded-full bg-white px-6 py-3 font-bold text-emerald-900" >View Dashboard</a>
              <a href="#/planner" className="btn-motion rounded-full border border-white/60 px-6 py-3 font-bold" >Study Planner</a>
            </div>
          </div>
          <div className="parallax-layer" style={hero.layer(0.35)}><EarthCanvas height={380} /></div>
        </div>
      </section>

      {/* Search */}
      <Reveal><section className="mt-6" >
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="টপিক বা বিষয় খুঁজুন… (যেমন: নদী, মৌসুমি, মানচিত্র)"
          className="w-full rounded-full border border-emerald-300 bg-white px-5 py-3 shadow-sm outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-slate-900 dark:border-emerald-800"/>
        {results && (
          <div className="mt-3 rounded-2xl border border-emerald-200 bg-white p-4 dark:bg-slate-900" >
            {results.length === 0 ? <p>কোনো ফলাফল পাওয়া যায়নি — প্রোটোটাইপে শুধু ২টি টপিকের সম্পূর্ণ পাঠ আছে।</p> : results.slice(0, 12).map(({ s, t }) => (
              <a key={t.id} href={`#/topic/${t.id}`} className="block border-b border-emerald-100 py-2 last:border-0 hover:text-emerald-700" >
                {t.titleBn} <span className="text-sm opacity-60" >— {s.nameBn}</span>
              </a>
            ))}
          </div>
        )}
      </section></Reveal>

      {/* Continue learning */}
      <Reveal><section className="mt-8" >
        <h2 className="text-2xl font-bold" > Continue Learning</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2" >
          <a href="#/topic/sub-01-t06" className="glass card3d rounded-2xl p-5" >
            <p className="text-sm font-bold text-emerald-700" >ভূরূপবিদ্যা • সম্পূর্ণ পাঠ</p>
            <p className="mt-1 text-lg font-bold" >নদীর ক্ষয়, বহন ও সঞ্চয়</p>
            <p className="text-sm opacity-75" >River Erosion, Transportation &amp; Deposition — ২টি 2D + ১টি 3D অ্যানিমেশন</p>
          </a>
          <a href="#/topic/sub-02-t04" className="glass card3d rounded-2xl p-5" >
            <p className="text-sm font-bold text-emerald-700" >জলবায়ুবিদ্যা • সম্পূর্ণ পাঠ</p>
            <p className="mt-1 text-lg font-bold" >মৌসুমি বায়ু, আর্দ্রতা, মেঘ ও বৃষ্টিপাত</p>
            <p className="text-sm opacity-75" >Monsoon, Humidity, Cloud &amp; Rainfall — ২টি 2D + ১টি 3D অ্যানিমেশন</p>
          </a>
        </div>
      </section></Reveal>

      {/* Today's missions */}
      <Reveal><section className="mt-8" >
        <h2 className="text-2xl font-bold" > Today's Study Missions</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3" >
          <div className="glass lift rounded-2xl p-4" ><p className="font-bold" >মিশন ১</p><p className="text-sm" >নদীর ক্ষয়-বহন-সঞ্চয় পাঠটি শেষ করো (+50 XP)</p></div>
          <div className="glass lift rounded-2xl p-4" ><p className="font-bold" >মিশন ২</p><p className="text-sm" >একটি MCQ পরীক্ষায় ৮০%+ নম্বর পাও (+30 XP)</p></div>
          <div className="glass lift rounded-2xl p-4" ><p className="font-bold" >মিশন ৩</p><p className="text-sm" >৩০ মিনিট ফোকাসড সেশন সম্পূর্ণ করো (+10 XP)</p></div>
        </div>
        <p className="mt-2 text-xs opacity-60" >মিশনগুলো প্রোটোটাইপের নমুনা — প্ল্যানার থেকে দৈনিক লক্ষ্য বদলানো যায়।</p>
      </section></Reveal>

      {/* Subject cards */}
      <Reveal><section className="mt-10" id="subjects" >
        <h2 className="text-2xl font-bold" > আমার বিষয়সমূহ — ১১টি পত্র</h2>
        <p className="text-sm opacity-70" >সিলেবাস PROVISIONAL — অফিসিয়াল PDF যাচাই বাকি। Group A বাদ দেওয়া হয়েছে।</p>
        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3" >
          {SYLLABUS.subjects.map((s, i) => <SubjectCard key={s.id} s={s} i={i} />)}
        </div>
      </section></Reveal>

      {/* Lab / library / studio teasers */}
      <Reveal><section className="mt-10 grid gap-4 md:grid-cols-3" >
        <a href="#/subject/sub-04" className="glass card3d rounded-2xl p-5" ><p className="text-3xl" ></p><p className="mt-2 font-bold" >Geography Laboratory</p><p className="text-sm opacity-75" >মানচিত্র, জরিপ ও অভিক্ষেপ — প্রোটোটাইপে বিষয় পাতা দেখুন (সম্পূর্ণ ল্যাব Phase 13-এ)।</p></a>
        <a href="#/planner" className="glass card3d rounded-2xl p-5" ><p className="text-3xl" ></p><p className="mt-2 font-bold" >Map Drawing Studio</p><p className="text-sm opacity-75" >অঙ্কন স্টুডিও পূর্ণ সংস্করণে আসছে (Phase 13)। এখন প্ল্যানার ও টাইমার ব্যবহার করুন।</p></a>
        <a href="#/topic/sub-01-t06" className="glass card3d rounded-2xl p-5" ><p className="text-3xl" ></p><p className="mt-2 font-bold" >Academic Reference Library</p><p className="text-sm opacity-75" >প্রতিটি সম্পূর্ণ টপিক পাতায় রেফারেন্স ট্যাব আছে — Wikipedia ও মুক্ত পাঠ্য।</p></a>
      </section></Reveal>
    </div>
  );
}
