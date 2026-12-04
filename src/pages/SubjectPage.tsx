import { SYLLABUS } from '../data/syllabus' ;
import { LESSONS } from '../data/lessons' ;
import { ProgressRing } from './Home' ;
import { useProgress } from '../lib/store' ;
import { Reveal } from '../lib/motion' ;

export function SubjectPage({ id }: { id: string }) {
  const s = SYLLABUS.subjects.find(x => x.id === id);
  const { progress } = useProgress();
  if (!s) return <p>বিষয়টি পাওয়া যায়নি। <a href="#/" className="text-emerald-700 underline" >হোমে ফিরুন</a></p>;
  const done = s.topics.filter(t => progress.completedTopics.includes(t.id)).length;
  return (
    <div>
      <nav className="text-sm opacity-70" > <a href="#/" className="underline" >Home</a> → {s.nameBn}</nav>
      <Reveal><div className="mt-3 rounded-3xl bg-gradient-to-r from-emerald-800 to-emerald-600 p-6 text-white" >
        <h1 className="text-3xl font-bold" >{s.nameBn}</h1>
        <p className="font-en" >{s.nameEn}</p>
        <p className="mt-2 text-sm" >কোড: {s.code ?? 'যাচাই বাকি' } • নম্বর: {s.marks ?? 'যাচাই বাকি' }{s.credits ? `• ক্রেডিট: ${s.credits}`: '' } • {s.topics.length}টি টপিক • PROVISIONAL</p>
        <div className="mt-3 flex items-center gap-3" ><ProgressRing pct={s.topics.length ? Math.round((done / s.topics.length) * 100) : 0} /><span>সম্পূর্ণ {done}/{s.topics.length} টপিক</span></div>
      </div></Reveal>
      <h2 className="mt-6 text-xl font-bold" >অধ্যায় / টপিকসমূহ</h2>
      <div className="mt-3 space-y-2" >
        {s.topics.map((t, i) => {
          const lesson = LESSONS[t.id];
          const isDone = progress.completedTopics.includes(t.id);
          return (
            <Reveal key={t.id} delay={i * 40}>
            <a href={`#/topic/${t.id}`} className="glass row-motion flex items-center justify-between rounded-2xl p-4 hover:shadow-md" >
              <span><span className="mr-2 font-bold text-emerald-700" >{i + 1}.</span>{t.titleBn}
                {lesson && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800" > সম্পূর্ণ পাঠ</span>}
                {!lesson && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800" >পাঠ আসছে (Phase 08)</span>}
              </span>
              <span>{isDone ? 'সম্পূর্ণ' : '→' }</span>
            </a>
            </Reveal>
          );
        })}
      </div>
      <p className="mt-4 text-xs opacity-60" >প্রোটোটাইপে শুধু ২টি টপিকের সম্পূর্ণ পাঠ আছে। বাকি ১১০টি টপিকের পাঠ Phase 08-এ তৈরি হবে।</p>
    </div>
  );
}
