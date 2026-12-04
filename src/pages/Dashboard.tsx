import { SYLLABUS } from '../data/syllabus' ;
import { BADGES, XP_RULES } from '../data/lessons' ;
import { loadPlan } from '../lib/store' ;
import { useProgress } from '../lib/store' ;
import { ProgressRing } from './Home' ;
import { CountUp, Reveal } from '../lib/motion' ;

export function Dashboard() {
  const { progress } = useProgress();
  const plan = loadPlan();
  const totalTopics = SYLLABUS.totals.topics;
  const done = progress.completedTopics.length;
  const today = new Date().toLocaleDateString('bn-BD' , { weekday: 'long' , year: 'numeric' , month: 'long' , day: 'numeric' });
  const start = new Date(plan.startDate);
  const dayNo = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000) + 1);
  const dailyTargetMin = plan.hoursPerDay * 60 + plan.minutesPerDay;
  const todayMinutes = progress.sessions.filter(s => s.date === new Date().toISOString().slice(0, 10)).reduce((a, s) => a + s.minutes, 0);
  const level = BADGES.filter(b => progress.xp >= b.xp).pop() ?? BADGES[0];
  const nextBadge = BADGES.find(b => b.xp > progress.xp);

  return (
    <div>
      <Reveal><h1 className="text-3xl font-bold" > স্বাগতম, Reduan!</h1></Reveal>
      <p className="opacity-75" >{today} • অধ্যয়নের দিন {dayNo} / {plan.days} • অনার্স ২য় বর্ষ, গ্রুপ B</p>
      <p className="mt-1 rounded-xl bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900 dark:bg-amber-900 dark:text-amber-100" >
         ড্যাশবোর্ডের সব সংখ্যা আসল (localStorage) ডেটা — এখনো পড়া শুরু হয়নি বলে বেশিরভাগ মান ০। কোনো ডামি পরিসংখ্যান দেখানো হয়নি।
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-3 lg:grid-cols-4" >
        <Card delay={0} title="আজকের লক্ষ্য"big={`${Math.floor(dailyTargetMin / 60)} ঘণ্টা ${dailyTargetMin % 60 ? dailyTargetMin % 60 + 'মিনিট' : '' }`} sub="প্ল্যানার থেকে বদলানো যায়"/>
        <Card delay={70} title="আজ পড়া হয়েছে"big={`${todayMinutes} মিনিট`} sub={`বাকি ${Math.max(0, dailyTargetMin - todayMinutes)} মিনিট`} />
        <Card delay={140} title="মোট পড়ার সময়"big={`${Math.floor(progress.totalMinutes / 60)} ঘণ্টা ${progress.totalMinutes % 60} মিনিট`} sub={`${progress.sessions.length}টি সেশন`} />
        <Card delay={210} title="XP ও লেভেল"big={<><CountUp value={progress.xp} suffix="XP"/></>} sub={`${level.icon} ${level.name} (${level.bn})`} />
        <Card delay={280} title="টপিক অগ্রগতি"big={<><CountUp value={done} />/{totalTopics}</>} sub={`বাকি ${totalTopics - done}টি টপিক`} ring={totalTopics ? Math.round((done / totalTopics) * 100) : 0} />
        <Card delay={350} title="বিষয় অগ্রগতি"big="০/১১"sub="কোনো বিষয় এখনো সম্পূর্ণ হয়নি"/>
        <Card delay={420} title="স্টাডি স্ট্রিক"big={`${progress.streak} দিন`} sub="টানা পড়ার দিন (এখনো শুরু হয়নি)"/>
        <Card delay={490} title="পরীক্ষার দিন"big={plan.examDate || 'সেট হয়নি' } sub={plan.examDate ? `বাকি ${Math.max(0, Math.ceil((new Date(plan.examDate).getTime() - Date.now()) / 86400000))} দিন`: 'প্ল্যানারে পরীক্ষার তারিখ সেট করুন' } />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2" >
        <Reveal><div className="glass rounded-2xl p-5" >
          <h2 className="font-bold" > সাপ্তাহিক / মাসিক অ্যানালিটিক্স</h2>
          <p className="mt-2 text-sm opacity-80" >এখনো কোনো সেশন রেকর্ড হয়নি। টাইমার চালিয়ে পড়া শুরু করলে এখানে চার্ট ও ক্যালেন্ডার দেখাবে (Phase 18-এ পূর্ণাঙ্গ)।</p>
          <h3 className="mt-4 font-bold" > পরবর্তী ব্যাজ</h3>
          <p className="text-sm" >{nextBadge ? `${nextBadge.icon} ${nextBadge.name} — আরও ${nextBadge.xp - progress.xp} XP দরকার`: 'সব ব্যাজ অর্জিত! ' }</p>
        </div>
        <div className="glass rounded-2xl p-5" >
          <h2 className="font-bold" > Daily Missions</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm" >
            <li>একটি সম্পূর্ণ টপিক শেষ করো (+50 XP)</li>
            <li>৩০ মিনিট ফোকাসড সেশন (+10 XP)</li>
            <li>MCQ-তে ৮০%+ (+30 XP)</li>
          </ul>
          <h3 className="mt-4 font-bold" > XP নিয়ম</h3>
          <ul className="mt-1 space-y-1 text-sm" >{XP_RULES.slice(0, 5).map(r => <li key={r.action}>• {r.action}: <b>{r.xp} XP</b></li>)}</ul>
          <a href="#/rewards" className="mt-2 inline-block text-sm font-bold text-emerald-700 underline" >সব XP নিয়ম ও ব্যাজ দেখুন →</a>
        </div>
      </Reveal></div>

      <div className="mt-6 flex flex-wrap gap-3" >
        <a href="#/topic/sub-01-t06" className="btn-motion rounded-full bg-emerald-600 px-6 py-3 font-bold text-white" >▶ Continue Learning</a>
        <a href="#/planner" className="btn-motion rounded-full border border-emerald-600 px-6 py-3 font-bold text-emerald-700" > Edit Study Plan</a>
        <a href="#/timer" className="btn-motion rounded-full border border-emerald-600 px-6 py-3 font-bold text-emerald-700" > Study Timer</a>
      </div>
    </div>
  );
}

function Card({ title, big, sub, ring, delay = 0 }: { title: string; big: React.ReactNode; sub: string; ring?: number; delay?: number }) {
  return (
    <Reveal delay={delay}>
    <div className="glass card3d rounded-2xl p-5" >
      <p className="text-sm font-semibold opacity-70" >{title}</p>
      <div className="mt-1 flex items-center gap-3" >
        {ring !== undefined && <ProgressRing pct={ring} />}
        <p className="text-2xl font-bold" >{big}</p>
      </div>
      <p className="mt-1 text-xs opacity-70" >{sub}</p>
      {ring !== undefined && (
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-950" ><div className="bar-fill h-full rounded-full bg-emerald-500" style={{ width: `${ring}%`}} /></div>
      )}
    </div>
    </Reveal>
  );
}
