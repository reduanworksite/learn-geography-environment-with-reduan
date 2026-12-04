import { useMemo, useState } from 'react' ;
import { SYLLABUS } from '../data/syllabus' ;
import { loadPlan, savePlan, type PlanState } from '../lib/store' ;
import { useProgress } from '../lib/store' ;
import { CountUp, Reveal } from '../lib/motion' ;

const DAY_OPTIONS = [7, 15, 30, 45, 60, 90, 120, 180];

export function Planner() {
  const [plan, setPlan] = useState<PlanState>(loadPlan);
  const { progress } = useProgress();
  const totalTopics = SYLLABUS.totals.topics;
  const remaining = totalTopics - progress.completedTopics.length;
  const totalMinutes = plan.days * (plan.hoursPerDay * 60 + plan.minutesPerDay);
  const studyDays = plan.days - plan.restDays.length;

  const phases = useMemo(() => {
    const d = plan.days;
    const p1 = Math.round(d * 0.75), p2 = Math.round(d * 0.17), p3 = d - p1 - p2;
    return [
      { name: 'প্রথম পাঠ (First Reading)' , days: p1, range: `দিন ১–${p1}`},
      { name: 'রিভিশন (Revision)' , days: p2, range: `দিন ${p1 + 1}–${p1 + p2}`},
      { name: 'মডেল পরীক্ষা (Model Exams)' , days: p3, range: `দিন ${p1 + p2 + 1}–${d}`},
    ];
  }, [plan.days]);

  const pacePerDay = studyDays > 0 ? (remaining / studyDays).toFixed(2) : '—' ;
  const completion = plan.startDate ? new Date(new Date(plan.startDate).getTime() + plan.days * 86400000).toLocaleDateString('bn-BD' ) : '—' ;

  const update = (patch: Partial<PlanState>) => { const p = { ...plan, ...patch }; setPlan(p); savePlan(p); };
  const toggleRest = (d: number) => update({ restDays: plan.restDays.includes(d) ? plan.restDays.filter(x => x !== d) : [...plan.restDays, d] });

  return (
    <div>
      <Reveal><h1 className="text-3xl font-bold" > Flexible Study Planner</h1></Reveal>
      <p className="opacity-75" >কোনো নির্দিষ্ট ৪ ঘণ্টার রুটিন চাপিয়ে দেওয়া হয় না — ৪ ঘণ্টা শুধু প্রাথমিক পরামর্শ। প্রতিদিন আলাদা সময়, বিশ্রামের দিন, সবকিছু বদলানো যায়।</p>

      <div className="mt-5 grid gap-5 lg:grid-cols-2" >
        <Reveal><div className="glass rounded-3xl p-6" >
          <h2 className="font-bold" > পরিকল্পনা সেটিংস</h2>
          <label className="mt-3 block text-sm font-semibold" >প্রস্তুতির মেয়াদ (দিন)
            <div className="mt-1 flex flex-wrap gap-2" >
              {DAY_OPTIONS.map(d => (
                <button key={d} onClick={() => update({ days: d })} className={`btn-motion press rounded-full px-4 py-1.5 text-sm font-bold ${plan.days === d ? 'bg-emerald-600 text-white' : 'border border-emerald-600' }`}>{d}</button>
              ))}
              <input type="number" min={1} max={365} value={plan.days} onChange={e => update({ days: Math.max(1, Number(e.target.value) || 1) })} className="w-20 rounded-full border px-3 py-1.5 text-sm" aria-label="Custom days"/>
              <span className="self-center text-xs opacity-60" >কাস্টম দিন</span>
            </div>
          </label>
          <div className="mt-4 grid grid-cols-2 gap-3" >
            <label className="text-sm font-semibold" >দৈনিক ঘণ্টা
              <input type="number" min={0} max={16} value={plan.hoursPerDay} onChange={e => update({ hoursPerDay: Math.max(0, Number(e.target.value) || 0) })} className="mt-1 w-full rounded-xl border px-3 py-2"/>
            </label>
            <label className="text-sm font-semibold" >দৈনিক মিনিট
              <input type="number" min={0} max={59} value={plan.minutesPerDay} onChange={e => update({ minutesPerDay: Math.max(0, Math.min(59, Number(e.target.value) || 0)) })} className="mt-1 w-full rounded-xl border px-3 py-2"/>
            </label>
          </div>
          <label className="mt-4 block text-sm font-semibold" >শুরুর তারিখ
            <input type="date" value={plan.startDate} onChange={e => update({ startDate: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2"/>
          </label>
          <label className="mt-4 block text-sm font-semibold" >পরীক্ষার তারিখ (ঐচ্ছিক)
            <input type="date" value={plan.examDate} onChange={e => update({ examDate: e.target.value })} className="mt-1 w-full rounded-xl border px-3 py-2"/>
          </label>
          <div className="mt-4" >
            <p className="text-sm font-semibold" >বিশ্রামের দিন (সপ্তাহের বার) — ০ ঘণ্টার দিন অনুমোদিত</p>
            <div className="mt-1 flex flex-wrap gap-2" >
              {['রবি' , 'সোম' , 'মঙ্গল' , 'বুধ' , 'বৃহ' , 'শুক্র' , 'শনি' ].map((d, i) => (
                <button key={d} onClick={() => toggleRest(i)} className={`btn-motion press rounded-full px-3 py-1.5 text-sm ${plan.restDays.includes(i) ? 'bg-amber-500 text-white font-bold' : 'border' }`}>{d}{plan.restDays.includes(i) ? '' : '' }</button>
              ))}
            </div>
          </div>
        </div></Reveal>

        <div className="space-y-4" >
          <Reveal><div className="rounded-3xl bg-emerald-700 p-6 text-white" >
            <h2 className="font-bold" > স্বয়ংক্রিয় হিসাব (Auto-calculated)</h2>
            <ul className="mt-3 space-y-2 text-sm" >
              <li>• মোট প্রস্তুতি: <b>{plan.days} দিন</b> • পড়ার দিন: <b>{studyDays} দিন</b> (বিশ্রাম {plan.restDays.length} বার/সপ্তাহ)</li>
              <li>• মোট উপলভ্য সময়: <b>{Math.floor(totalMinutes / 60)} ঘণ্টা {totalMinutes % 60} মিনিট</b></li>
              <li>• বাকি টপিক: <b><CountUp value={remaining} />/{totalTopics}</b> • প্রতিদিন গড়ে: <b>{pacePerDay} টপিক/দিন</b></li>
              <li>• আনুমানিক সমাপ্তি: <b>{completion}</b></li>
              <li>• পরীক্ষার তারিখ: <b>{plan.examDate || 'সেট হয়নি' }</b></li>
            </ul>
            <p className="mt-3 text-xs text-emerald-100" >সময় বাড়ালে/কমালে বা বিশ্রামের দিন বদলালে হিসাব নিজে থেকে বদলে যায়; সম্পূর্ণ অগ্রগতি সংরক্ষিত থাকে। কোনো টপিক নীরবে বাদ দেওয়া হয় না।</p>
          </div></Reveal>
          <Reveal delay={120}><div className="glass rounded-3xl p-6" >
            <h2 className="font-bold" > পর্যায় (Phases — মেয়াদ অনুযায়ী স্বয়ংক্রিয়)</h2>
            <div className="mt-3 space-y-2" >
              {phases.map(p => (
                <div key={p.name} className="rounded-xl bg-emerald-50 px-4 py-2 text-sm dark:bg-emerald-950" >
                  <div className="flex justify-between" ><span className="font-semibold" >{p.name}</span><span>{p.range} • {p.days} দিন</span></div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-emerald-200/70 dark:bg-emerald-900" ><div className="bar-fill h-full rounded-full bg-emerald-500" style={{ width: `${Math.round((p.days / plan.days) * 100)}%`}} /></div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs opacity-60" >ডিফল্ট ৬০ দিনের পরিকল্পনায়: দিন ১–৪৫ প্রথম পাঠ, ৪৬–৫৫ রিভিশন, ৫৬–৬০ মডেল পরীক্ষা। অন্য মেয়াদে অনুপাত অনুযায়ী বদলায়।</p>
          </div></Reveal>
        </div>
      </div>
    </div>
  );
}
