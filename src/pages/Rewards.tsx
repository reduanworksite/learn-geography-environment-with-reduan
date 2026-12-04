import { BADGES, XP_RULES } from '../data/lessons' ;
import { useProgress } from '../lib/store' ;
import { CountUp, Reveal } from '../lib/motion' ;

export function Rewards() {
  const { progress, toggleSound, toggleAnimations } = useProgress();
  const level = BADGES.filter(b => progress.xp >= b.xp).pop() ?? BADGES[0];
  return (
    <div>
      <Reveal><h1 className="text-3xl font-bold" > Rewards &amp; Achievements</h1></Reveal>
      <p className="opacity-75" >Geography Reward Series — আসল XP-এর ভিত্তিতে ব্যাজ আনলক হয়। বর্তমান: <b><CountUp value={progress.xp} suffix="XP"/></b> • লেভেল: <b>{level.icon} {level.name}</b></p>
      <div className="mt-5 grid gap-4 md:grid-cols-3" >
        {BADGES.map((b, i) => {
          const unlocked = progress.xp >= b.xp;
          return (
            <Reveal key={b.name} delay={i * 70}>
            <div className={`lift rounded-3xl border p-5 text-center ${unlocked ? 'badge-glow border-amber-400 bg-amber-50 dark:bg-amber-950' : 'border-slate-200 bg-white/60 opacity-60 dark:bg-slate-900' }`}>
              <p className="text-5xl" >{b.icon}</p>
              <p className="mt-2 font-bold" >{b.name}</p>
              <p className="text-sm opacity-75" >{b.bn}</p>
              <p className="mt-1 text-sm font-semibold" >{unlocked ? 'আনলক হয়েছে' : `${b.xp} XP-এ আনলক হবে`}</p>
            </div>
            </Reveal>
          );
        })}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2" >
        <Reveal><div className="glass rounded-3xl p-6" >
          <h2 className="font-bold" > XP নিয়ম (কাস্টমাইজযোগ্য — পূর্ণ সংস্করণে সম্পাদনা আসবে)</h2>
          <ul className="mt-2 space-y-1 text-sm" >{XP_RULES.map(r => <li key={r.action} className="flex justify-between border-b border-emerald-100 py-1 last:border-0" ><span>{r.action}</span><b>{r.xp} XP</b></li>)}</ul>
          <p className="mt-2 text-xs opacity-60" >ডুপ্লিকেট পুরস্কার প্রতিরোধ: একই টপিক দুবার সম্পূর্ণ করলে XP দ্বিতীয়বার দেওয়া হয় না।</p>
        </div></Reveal>
        <Reveal delay={120}><div className="glass rounded-3xl p-6" >
          <h2 className="font-bold" > সাউন্ড ও অ্যানিমেশন</h2>
          <label className="mt-3 flex items-center gap-2 text-sm" ><input type="checkbox" checked={progress.soundOn} onChange={toggleSound} /> অ্যাচিভমেন্ট সাউন্ড চালু</label>
          <label className="mt-2 flex items-center gap-2 text-sm" ><input type="checkbox" checked={progress.animationsOn} onChange={toggleAnimations} /> উদযাপন অ্যানিমেশন (কনফেটি) চালু</label>
          <p className="mt-3 text-sm opacity-75" >টপিক সম্পূর্ণ করলে সোনালি কনফেটি ও লেভেল-আপ পপআপ দেখাবে (বন্ধ করা যায়)। সক্রিয় পড়ার সময় অপ্রয়োজনীয় বাধা দেওয়া হয় না।</p>
          <h3 className="mt-4 font-bold" > স্ট্রিক ব্যাজ (আসছে)</h3>
          <p className="text-sm opacity-75" >৩, ৭, ১৫, ৩০, ৬০, ৯০ দিনের ধারাবাহিকতা ব্যাজ — বিশ্রামের দিন পরিকল্পিত থাকলে স্ট্রিক ভাঙে না, আগের অর্জন কখনো কেড়ে নেওয়া হয় না।</p>
        </div></Reveal>
      </div>
    </div>
  );
}
