import { useMemo, useState } from 'react' ;
import { SYLLABUS } from '../data/syllabus' ;
import { LESSONS } from '../data/lessons' ;
import { TOPIC_MODELS } from '../data/topicModels' ;
import { Anim2D } from '../components/Anim2D' ;
import { TopicModel3D } from '../components/Models3D' ;
import { useProgress } from '../lib/store' ;
import { Reveal } from '../lib/motion' ;

export function TopicPage({ id }: { id: string }) {
  const lesson = LESSONS[id];
  const { progress, completeTopic, addXp } = useProgress();
  const [tab, setTab] = useState<'refs'| 'books'| 'videos' >('refs' );
  const [checked, setChecked] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizDone, setQuizDone] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);

  const subject = SYLLABUS.subjects.find(s => s.topics.some(t => t.id === id));
  const topic = subject?.topics.find(t => t.id === id);
  const allTopics = useMemo(() => SYLLABUS.subjects.flatMap(s => s.topics.map(t => ({ s, t }))), []);
  const idx = allTopics.findIndex(x => x.t.id === id);
  const prev = idx > 0 ? allTopics[idx - 1] : null;
  const next = idx >= 0 && idx < allTopics.length - 1 ? allTopics[idx + 1] : null;

  if (!subject || !topic) {
    return (
      <div>
        <nav className="text-sm opacity-70" > <a href="#/" className="underline" >Home</a> → টপিক</nav>
        <div className="mt-4 rounded-2xl border p-6" >
          <h1 className="text-2xl font-bold" >টপিকটি পাওয়া যায়নি</h1>
          <a href="#/" className="btn-motion mt-4 inline-block rounded-full bg-emerald-600 px-5 py-2 font-semibold text-white" >← হোমে ফিরুন</a>
        </div>
      </div>
    );
  }

  // Safety net: topic exists in the syllabus but its written lesson is not
  // ready yet — still show the interactive 3D model from the mapping.
  if (!lesson) {
    const m = TOPIC_MODELS[id];
    return (
      <div>
        <nav className="text-sm opacity-70" > <a href="#/" className="underline" >Home</a> → <a href={`#/subject/${subject.id}`} className="underline" >{subject.nameBn}</a> → {topic.titleBn}</nav>

        <Reveal><header className="mt-3 rounded-3xl bg-gradient-to-r from-emerald-800 to-teal-600 p-6 text-white" >
          <p className="text-sm opacity-80" >{subject.nameBn} • {subject.code ?? 'কোড যাচাই বাকি' }</p>
          <h1 className="mt-1 text-3xl font-bold" >{topic.titleBn}</h1>
        </header></Reveal>

        {m && (
          <Reveal><section className="mt-8" >
            <h2 className="text-xl font-bold" > ইন্টার‌্যাক্টিভ 3D মডেল (১টি)</h2>
            <div className="mt-3" ><TopicModel3D kind={m.kind} title={m.title} description={m.description} labels={m.labels} /></div>
          </section></Reveal>
        )}

        <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-6 dark:bg-amber-950" >
          <h2 className="font-bold" > সম্পূর্ণ লিখিত পাঠ আসছে</h2>
          <p className="mt-2 text-sm" >এই টপিকের সংজ্ঞা, বিশ্লেষণ, উদাহরণ, পরীক্ষার প্রশ্ন ও রেফারেন্সসহ সম্পূর্ণ লিখিত পাঠ এখনো তৈরি হয়নি — পরের ধাপে যুক্ত হবে। আপাতত উপরের 3D মডেলটি ঘুরিয়ে দেখো, আর সম্পূর্ণ পাঠ আছে এমন টপিকগুলো দেখতে <a className="text-emerald-700 underline" href="#/topic/sub-01-t06" >নদীর ক্ষয়, বহন ও সঞ্চয়</a> বা <a className="text-emerald-700 underline" href="#/topic/sub-02-t04" >মৌসুমি বায়ু, আর্দ্রতা, মেঘ ও বৃষ্টিপাত</a> খুলে দেখো।</p>
        </div>

        <div className="mt-8 flex justify-between gap-3" >
          {prev ? <a href={`#/topic/${prev.t.id}`} className="glass rounded-2xl px-4 py-3 text-sm" >← পূর্ববর্তী: {prev.t.titleBn}</a> : <span />}
          {next ? <a href={`#/topic/${next.t.id}`} className="glass rounded-2xl px-4 py-3 text-sm" >পরবর্তী: {next.t.titleBn} →</a> : <span />}
        </div>
      </div>
    );
  }

  const isDone = progress.completedTopics.includes(id);
  const mcqScore = lesson.questions.mcq.filter((m, i) => answers[i] === m.answer).length;

  const toggleCheck = (c: string) => setChecked(cs => cs.includes(c) ? cs.filter(x => x !== c) : [...cs, c]);
  const checklist = ['সংজ্ঞা ও সারাংশ পড়েছি' , 'বিস্তারিত বিশ্লেষণ পড়েছি' , '২টি 2D অ্যানিমেশন দেখেছি' , '3D মডেল ঘুরিয়ে দেখেছি' , 'MCQ পরীক্ষা দিয়েছি' , 'রেফারেন্স দেখেছি' ];

  return (
    <div>
      <nav className="text-sm opacity-70" > <a href="#/" className="underline" >Home</a> → <a href={`#/subject/${subject.id}`} className="underline" >{subject.nameBn}</a> → {lesson.titleBn}</nav>

      <Reveal><header className="mt-3 rounded-3xl bg-gradient-to-r from-emerald-800 to-teal-600 p-6 text-white" >
        <p className="text-sm opacity-80" >{subject.nameBn} • {subject.code ?? 'কোড যাচাই বাকি' } • PROVISIONAL</p>
        <h1 className="mt-1 text-3xl font-bold" >{lesson.titleBn}</h1>
        <p className="font-en text-emerald-100" >{lesson.titleEn}</p>
        <p className="mt-2 text-sm" > আনুমানিক {lesson.durationMin} মিনিট • {lesson.examImportance}</p>
      </header></Reveal>

      {/* Objectives */}
      <section className="mt-6" >
        <h2 className="text-xl font-bold" > শেখার উদ্দেশ্য (Learning Objectives)</h2>
        <ul className="mt-2 list-disc space-y-1 pl-6" >{lesson.objectives.map((o, i) => <li key={i}>{o}</li>)}</ul>
      </section>

      {/* Definition + summary */}
      <section className="mt-6 grid gap-4 md:grid-cols-2" >
        <div className="glass rounded-2xl p-5" ><h3 className="font-bold text-emerald-800 dark:text-emerald-300" > সংজ্ঞা (Definition)</h3><p className="mt-2 leading-relaxed" >{lesson.definition}</p></div>
        <div className="rounded-2xl bg-emerald-600 p-5 text-white" ><h3 className="font-bold" > সংক্ষিপ্ত সারাংশ (Bangla Summary)</h3><p className="mt-2 leading-relaxed" >{lesson.summary}</p></div>
      </section>

      {/* 2D animations */}
      <Reveal><section className="mt-8" >
        <h2 className="text-xl font-bold" > ইন্টার‌্যাক্টিভ 2D অ্যানিমেশন (২টি)</h2>
        <div className="mt-3 grid gap-5 lg:grid-cols-2" >
          {lesson.anim2d.map((a, i) => <Anim2D key={i} title={a.title} steps={a.steps} />)}
        </div>
      </section></Reveal>

      {/* 3D model */}
      <Reveal><section className="mt-8" >
        <h2 className="text-xl font-bold" > ইন্টার‌্যাক্টিভ 3D মডেল (১টি)</h2>
        <div className="mt-3" ><TopicModel3D kind={lesson.model3d.kind} title={lesson.model3d.title} description={lesson.model3d.description} labels={lesson.model3d.labels} /></div>
      </section></Reveal>

      {/* Detailed analysis */}
      <Reveal><section className="mt-8" >
        <h2 className="text-xl font-bold" > বিস্তারিত বিশ্লেষণ (Detailed Analysis)</h2>
        {lesson.analysis.map((a, i) => (
          <article key={i} className="mt-3 rounded-2xl border border-emerald-100 bg-white p-5 dark:border-emerald-900 dark:bg-slate-900" >
            <h3 className="font-bold text-emerald-800 dark:text-emerald-300" >{a.heading}</h3>
            <p className="mt-1 leading-relaxed" >{a.body}</p>
          </article>
        ))}
      </section></Reveal>

      {/* Examples */}
      <Reveal><section className="mt-8 grid gap-4 md:grid-cols-2" >
        <div className="glass rounded-2xl p-5" ><h3 className="font-bold" > বাংলাদেশের উদাহরণ</h3><ul className="mt-2 list-disc space-y-2 pl-5 text-sm" >{lesson.bangladeshExamples.map((e, i) => <li key={i}>{e}</li>)}</ul></div>
        <div className="glass rounded-2xl p-5" ><h3 className="font-bold" > আন্তর্জাতিক উদাহরণ</h3><ul className="mt-2 list-disc space-y-2 pl-5 text-sm" >{lesson.internationalExamples.map((e, i) => <li key={i}>{e}</li>)}</ul></div>
      </section></Reveal>

      {/* Key terms + misconceptions */}
      <Reveal><section className="mt-8 grid gap-4 md:grid-cols-2" >
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 dark:bg-slate-900" >
          <h3 className="font-bold" > গুরুত্বপূর্ণ পরিভাষা</h3>
          <dl className="mt-2 space-y-2 text-sm" >{lesson.keyTerms.map((k, i) => <div key={i}><dt className="font-bold" >{k.bn} <span className="font-en font-normal text-emerald-700" >({k.en})</span></dt><dd className="opacity-80" >{k.meaning}</dd></div>)}</dl>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:bg-amber-950" >
          <h3 className="font-bold" > সাধারণ ভুল ধারণা</h3>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm" >{lesson.misconceptions.map((m, i) => <li key={i}>{m}</li>)}</ul>
        </div>
      </section></Reveal>

      {/* Exam questions */}
      <Reveal><section className="mt-8" >
        <h2 className="text-xl font-bold" > পরীক্ষার প্রশ্ন (Examination Questions)</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2" >
          <div className="rounded-2xl border p-5 dark:border-slate-700" >
            <h3 className="font-bold" >এককথায় উত্তর (৫টি)</h3>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm" >
              {lesson.questions.oneWord.map((q, i) => <li key={i}>{q.q} {showAnswers && <span className="font-bold text-emerald-700" >— {q.a}</span>}</li>)}
            </ol>
            <h3 className="mt-4 font-bold" >সংক্ষিপ্ত প্রশ্ন (৩টি)</h3>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm" >{lesson.questions.short.map((q, i) => <li key={i}>{q}</li>)}</ol>
            <h3 className="mt-4 font-bold" >১০ নম্বরের প্রশ্ন (২টি) + মডেল উত্তর কাঠামো</h3>
            <ol className="mt-2 list-decimal space-y-3 pl-5 text-sm" >{lesson.questions.tenMark.map((q, i) => <li key={i}><span className="font-semibold" >{q.q}</span>{showAnswers && <p className="mt-1 rounded bg-emerald-50 p-2 dark:bg-emerald-950" >{q.modelAnswer}</p>}</li>)}</ol>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 dark:bg-slate-900" >
            <h3 className="font-bold" > MCQ পরীক্ষা (৫টি) — ইন্টার‌্যাক্টিভ</h3>
            {lesson.questions.mcq.map((m, i) => (
              <div key={i} className="mt-3 border-b pb-3 last:border-0" >
                <p className="text-sm font-semibold" >{i + 1}. {m.q}</p>
                <div className="mt-1 flex flex-wrap gap-2" >
                  {m.options.map((o, j) => (
                    <button key={j} onClick={() => setAnswers(a => ({ ...a, [i]: j }))}
                      className={`rounded-full border px-3 py-1 text-sm ${answers[i] === j ? 'border-emerald-600 bg-emerald-600 text-white' : 'hover:border-emerald-500' }`}>{o}</button>
                  ))}
                </div>
                {quizDone && <p className={`mt-1 text-sm ${answers[i] === m.answer ? 'text-emerald-700' : 'text-red-600' }`}>{answers[i] === m.answer ? 'সঠিক!' : `ভুল — সঠিক: ${m.options[m.answer]}`} — {m.explain}</p>}
              </div>
            ))}
            <button onClick={() => { setQuizDone(true); if (mcqScore >= 4) addXp(30, 'MCQ-তে ৮০%+' ); }} className="btn-motion mt-3 rounded-full bg-emerald-600 px-5 py-2 font-semibold text-white" >উত্তর জমা দাও</button>
            {quizDone && <p className="mt-2 font-bold" >নম্বর: {mcqScore}/৫ {mcqScore >= 4 ? '৮০%+ — +30 XP!' : '(৮০%+ পেলে +30 XP)' }</p>}
          </div>
        </div>
        <button onClick={() => setShowAnswers(s => !s)} className="btn-motion mt-3 rounded-full border border-emerald-600 px-4 py-2 text-sm font-semibold text-emerald-700" >{showAnswers ? 'উত্তর লুকাও' : 'উত্তর দেখাও (আলাদাভাবে)' }</button>
      </section></Reveal>

      {/* References */}
      <Reveal><section className="mt-8" >
        <h2 className="text-xl font-bold" > রেফারেন্স সেন্টার (Reference Center)</h2>
        <div className="mt-3 flex gap-2" >
          <button onClick={() => setTab('refs' )} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === 'refs' ? 'bg-emerald-600 text-white' : 'border' }`}>Wikipedia ও মুক্ত পাঠ্য</button>
          <button onClick={() => setTab('books' )} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === 'books' ? 'bg-emerald-600 text-white' : 'border' }`}>সুপারিশকৃত বই</button>
          <button onClick={() => setTab('videos' )} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === 'videos' ? 'bg-emerald-600 text-white' : 'border' }`}>ভিডিও</button>
        </div>
        {tab === 'refs' && (
          <div className="mt-3 grid gap-3 md:grid-cols-2" >
            {lesson.references.map((r, i) => (
              <a key={i} href={r.url} target="_blank" rel="noreferrer" className="glass card3d rounded-2xl p-4" >
                <p className="font-bold" >{r.title}</p>
                <p className="text-sm opacity-75" >{r.source} • {r.lang} • যাচাই: {r.verified}</p>
                <p className="mt-1 text-sm" >{r.note}</p>
                <p className="mt-1 break-all text-xs text-emerald-700 underline" >{r.url}</p>
              </a>
            ))}
            <div className="rounded-2xl border border-dashed border-emerald-400 p-4 text-sm" >
              <p className="font-bold" > আরও মুক্ত সম্পদ (সাধারণ লিংক — বিষয়ভিত্তিক পাতা যাচাই বাকি)</p>
              <p className="mt-1" >NASA Earth Observatory, USGS, NOAA, IPCC, OpenStax, LibreTexts — পূর্ণ সংস্করণে প্রতিটি টপিকে যাচাইকৃত সরাসরি লিংক যুক্ত হবে। কোনো ভিডিও লিংক যাচাই ছাড়া দেওয়া হয়নি।</p>
            </div>
          </div>
        )}
        {tab === 'books' && (
          <div className="mt-3 rounded-2xl border p-5" ><ul className="list-disc space-y-2 pl-5 text-sm" >{lesson.books.map((b, i) => <li key={i}>{b}</li>)}</ul>
          <p className="mt-3 text-xs opacity-70" >কপিরাইট সম্মান করা হয় — কোনো পাইরেটেড বইয়ের লিংক দেওয়া হয় না। পৃষ্ঠা নম্বর/অধ্যায়/সংস্করণ অফিসিয়াল PDF থেকে যাচাই বাকি।</p></div>
        )}
        {tab === 'videos' && (
          <div className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 p-5 dark:bg-amber-950" >
            <p className="font-bold" > ভিডিও যাচাই বাকি</p>
            <p className="mt-1 text-sm" >এই টপিকের জন্য কোনো নির্দিষ্ট YouTube ভিডিও এখনো যাচাই করা হয়নি — তাই ভুল লিংক দেওয়া হয়নি। পূর্ণ সংস্করণে (Phase 11) যাচাইকৃত বাংলা ও ইংরেজি ভিডিও যুক্ত হবে। আপাতত Wikipedia ও মুক্ত পাঠ্য ব্যবহার করুন।</p>
          </div>
        )}
      </section></Reveal>

      {/* Completion + progress submission */}
      <Reveal><section className="mt-8 rounded-3xl bg-emerald-700 p-6 text-white" >
        <h2 className="text-xl font-bold" > সম্পূর্ণকরণ চেকলিস্ট ও অগ্রগতি জমা</h2>
        <div className="mt-3 grid gap-2 md:grid-cols-2" >
          {checklist.map(c => (
            <label key={c} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm" >
              <input type="checkbox" checked={checked.includes(c)} onChange={() => toggleCheck(c)} /> {c}
            </label>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-3" >
          <button disabled={isDone} onClick={() => completeTopic(id)} className="btn-motion rounded-full bg-amber-400 px-6 py-3 font-bold text-amber-950 disabled:opacity-50" >
            {isDone ? 'সম্পূর্ণ হয়েছে (+50 XP পাওয়া গেছে)' : 'টপিক সম্পূর্ণ করেছি — +50 XP' }
          </button>
          <a href="#/dashboard" className="rounded-full border border-white px-6 py-3 font-semibold" >Submit Study Progress →</a>
        </div>
        <p className="mt-3 text-xs text-emerald-100" > Google Forms ট্র্যাকার: প্রোটোটাইপে এটি ডেমো নোট — আসল Google Form (Learn Geography &amp; Environment with Reduan — Daily Study Tracker) এখনো তৈরি হয়নি; Phase 17-এ তৈরি হবে। কোনো জমা এখনো Google Sheets-এ যাচ্ছে না।</p>
      </section></Reveal>

      {/* Prev / Next */}
      <div className="mt-8 flex justify-between gap-3" >
        {prev ? <a href={`#/topic/${prev.t.id}`} className="glass rounded-2xl px-4 py-3 text-sm" >← পূর্ববর্তী: {prev.t.titleBn}</a> : <span />}
        {next ? <a href={`#/topic/${next.t.id}`} className="glass rounded-2xl px-4 py-3 text-sm" >পরবর্তী: {next.t.titleBn} →</a> : <span />}
      </div>
    </div>
  );
}
