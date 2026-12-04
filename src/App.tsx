import { useEffect, useState } from 'react' ;
import { ProgressProvider, useProgress, getTheme, saveTheme } from './lib/store' ;
import { Intro } from './components/Intro' ;
import { CountUp, Reveal } from './lib/motion' ;
import { Home } from './pages/Home' ;
import { SubjectPage } from './pages/SubjectPage' ;
import { TopicPage } from './pages/TopicPage' ;
import { Dashboard } from './pages/Dashboard' ;
import { Planner } from './pages/Planner' ;
import { TimerPage } from './pages/TimerPage' ;
import { Rewards } from './pages/Rewards' ;
import { SYLLABUS } from './data/syllabus' ;

function useHashRoute(): string {
  const [hash, setHash] = useState(() => window.location.hash || '#/' );
  useEffect(() => {
    const on = () => { setHash(window.location.hash || '#/' ); window.scrollTo(0, 0); };
    window.addEventListener('hashchange' , on);
    return () => window.removeEventListener('hashchange' , on);
  }, []);
  return hash;
}

function Confetti() {
  const { progress, lastReward, setLastReward } = useProgress();
  const [pieces, setPieces] = useState<number[]>([]);
  useEffect(() => {
    if (!lastReward || !progress.animationsOn) return;
    setPieces(Array.from({ length: 40 }, (_, i) => i));
    const t = setTimeout(() => { setPieces([]); setLastReward(null); }, 4500);
    return () => clearTimeout(t);
  }, [lastReward]);
  if (pieces.length === 0) return null;
  const colors = ['#d4af37' , '#10b981' , '#0284c7' , '#86efac' , '#f59e0b' ];
  return (
    <>
      {pieces.map(i => (
        <span key={i} className="confetti-piece" style={{
          left: `${(i * 37) % 100}%`, width: 10, height: 14,
          background: colors[i % colors.length],
          animationDuration: `${2.2 + (i % 5) * 0.4}s`, animationDelay: `${(i % 7) * 0.12}s`,
        }} />
      ))}
      <div className="fixed inset-x-0 top-20 z-[95] mx-auto w-fit rounded-2xl bg-amber-400 px-6 py-4 text-center font-bold text-amber-950 shadow-2xl" >
         অভিনন্দন, Reduan! {lastReward}
        <button onClick={() => { setPieces([]); setLastReward(null); }} className="ml-3 rounded-full bg-amber-900 px-3 py-1 text-xs text-white" >বন্ধ করুন</button>
      </div>
    </>
  );
}

function Shell() {
  const route = useHashRoute();
  const [theme, setTheme] = useState<'light'| 'dark' >(() => getTheme());
  const [showIntro, setShowIntro] = useState(() => !localStorage.getItem('lg-intro-seen' ));
  const { progress } = useProgress();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll' , onScroll, { passive: true });
    return () => window.removeEventListener('scroll' , onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark' , theme === 'dark' );
    saveTheme(theme);
  }, [theme]);

  const path = route.replace(/^#\/?/, '' );
  const [page, param] = path.split('/' );

  return (
    <div className="min-h-screen" >
      <Confetti />
      {showIntro ? (
        <Intro onDone={() => setShowIntro(false)} />
      ) : (
        <>
          <header className={`header-solid header-enter sticky top-0 z-50 shadow-lg shadow-emerald-950/10 ${scrolled ? 'header-scrolled' : '' }`}>
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3" >
              <a href="#/" className="logo-motion flex items-center gap-2" >
                <img src="./logo.svg" alt="logo" className="h-10 w-10"/>
                <span className="font-bold leading-tight" >Learn Geography &amp;<br className="hidden md:block"/> Environment <span className="text-emerald-700" >with Reduan</span></span>
              </a>
              <nav className="site-nav ml-auto flex flex-wrap items-center gap-1 text-sm font-semibold" >
                <a href="#/" className="nav-link btn-motion rounded-full px-3 py-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900" > Home</a>
                <a href="#/dashboard" className="nav-link btn-motion rounded-full px-3 py-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900" > Dashboard</a>
                <a href="#/planner" className="nav-link btn-motion rounded-full px-3 py-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900" > Planner</a>
                <a href="#/timer" className="nav-link btn-motion rounded-full px-3 py-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900" > Timer</a>
                <a href="#/rewards" className="nav-link btn-motion rounded-full px-3 py-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900" > Rewards</a>
                <span className="rounded-full bg-amber-100 px-3 py-1.5 text-amber-900" > <CountUp value={progress.xp} suffix="XP"/></span>
                <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark' )} className="btn-motion rounded-full border border-emerald-600 px-3 py-1.5" aria-label="Toggle theme" >
                  {theme === 'dark' ? 'Light' : 'Dark' }
                </button>
                <button onClick={() => setShowIntro(true)} className="btn-motion rounded-full border px-3 py-1.5" title="Show intro again" > Intro</button>
              </nav>
            </div>
          </header>

          <main className="mx-auto max-w-7xl px-4 py-6" >
            <div key={route} className="page-enter" >
            {page === '' && <Home />}
            {page === 'subject' && <SubjectPage id={param} />}
            {page === 'topic' && <TopicPage id={param} />}
            {page === 'dashboard' && <Dashboard />}
            {page === 'planner' && <Planner />}
            {page === 'timer' && <TimerPage />}
            {page === 'rewards' && <Rewards />}
            {!['' , 'subject' , 'topic' , 'dashboard' , 'planner' , 'timer' , 'rewards' ].includes(page) && (
              <p>পাতাটি পাওয়া যায়নি। <a href="#/" className="text-emerald-700 underline" >হোমে ফিরুন</a></p>
            )}
            </div>
          </main>

          <footer className="border-t border-emerald-200 bg-gradient-to-br from-[#052e16] via-[#0a3d24] to-[#0f172a] px-4 py-10 text-emerald-100 dark:border-emerald-900" >
            <Reveal><div className="mx-auto max-w-7xl" >
              <p className="font-bold text-white" >Learn Geography &amp; Environment with Reduan</p>
              <p className="text-sm" >Developer: Reduan Hossain • জাতীয় বিশ্ববিদ্যালয়, গুরুদয়াল সরকারি কলেজ, কিশোরগঞ্জ • ভূগোল ও পরিবেশ বিভাগ • অনার্স ২য় বর্ষ • সেশন ২০২৪–২০২৫ • গ্রুপ B</p>
              <p className="mt-1 text-sm" >দেখে শিখি, বুঝে পড়ি, জ্ঞানের পৃথিবী গড়ি। | Explore the Earth. Understand the Environment. Achieve Excellence.</p>
              <p className="mt-2 text-xs text-emerald-300" > PROTOTYPE — সিলেবাস ও বিষয়বস্তু PROVISIONAL; অফিসিয়াল NU PDF যাচাই বাকি। {SYLLABUS.totals.subjects} বিষয় • {SYLLABUS.totals.topics} টপিক • ২টি সম্পূর্ণ পাঠ।</p>
            </div></Reveal>
          </footer>
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <Shell />
    </ProgressProvider>
  );
}
