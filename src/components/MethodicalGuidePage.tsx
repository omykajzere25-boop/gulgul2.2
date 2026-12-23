import { useEffect, useMemo, useState } from 'react';
import { LESSON11_GUIDE_DATA } from '../data/lesson11Content';
import { LESSON21_GUIDE_DATA } from '../data/lesson21Content';
import { LESSON22_GUIDE_DATA } from '../data/lesson22Content';
import { LESSON32_GUIDE_DATA } from '../data/lesson32Content';
import { LESSON42_GUIDE_DATA } from '../data/lesson42Content';
import { LESSON52_GUIDE_DATA } from '../data/lesson52Content';
import { LESSON62_GUIDE_DATA } from '../data/lesson62Content';
import { LESSON72_GUIDE_DATA } from '../data/lesson72Content';
import { LESSON82_GUIDE_DATA } from '../data/lesson82Content';
import { LESSON92_GUIDE_DATA } from '../data/lesson92Content';
import { LESSON102_GUIDE_DATA } from '../data/lesson102Content';
import { LESSON23_GUIDE_DATA } from '../data/lesson23Content';
import { LESSON33_GUIDE_DATA } from '../data/lesson33Content';
import { LESSON34_GUIDE_DATA } from '../data/lesson34Content';
import { LESSON41_GUIDE_DATA } from '../data/lesson41Content';
import { LESSON51_GUIDE_DATA } from '../data/lesson51Content';
import { LESSON53_GUIDE_DATA } from '../data/lesson53Content';
import { LESSON61_GUIDE_DATA } from '../data/lesson61Content';
import { L, N, lessonNum, secOf } from '../utils/storage';
import type { UserProgress, UserSession } from '../types/curriculum';
import { ModuleLessonSelector, TwoZoneWorkspace } from './ModuleLessonSelector';

type GuideTabId = 'teacher' | 'student' | 'criteria';

const GUIDE_LESSON_PLAN: [string, string, string][] = [
  ['0–3', 'Тақырып және рөлдер', 'Тақырыпты жариялау; бағалау критерийлерін көрсету; командаларды бөлу.'],
  ['3–6', 'Кіріспе диагностика', 'Жеке профильдегі кіріспе диагностика сұрақтарына жауап беру.'],
  ['6–10', 'Фронталды сұрақ-жауап', 'Тақырып бойынша бастапқы ұғымдар мен қауіпсіздік ережелерін талқылау.'],
  ['10–18', 'Жаңа тақырып және 3D', 'Интерактивті теориялық материал; 3D модельдер мен көрнекілік сызбасы.'],
  ['18–25', 'Зертхана және схема', 'Виртуалды зертханадағы практикалық қадамдар мен гипотеза тексеру.'],
  ['25–33', 'Командалық миссия', 'Таңдалған кейстер мен ойын тапсырмаларын (3D, Python, Scratch, Debug) орындау.'],
  ['33–38', 'Жеке бақылау', 'Өзін-өзі тексеру тестін немесе қағаз нұсқадағы бақылауды орындау.'],
  ['38–42', 'Шығыс диагностика', 'Салыстырмалы сұрақтарға жауап беріп, кіріспе нәтижемен салыстыру.'],
  ['42–45', 'Қорытындылау және кері байланыс', 'Негізгі қорытындыларды бекіту; үй тапсырмасын түсіндіру; жеке кері байланыс.'],
];

const GUIDE_RUBRIC: [string, string, string][] = [
  ['Сұрақ-жауап', '10', 'Екі жауап: дәлдік 3 және түсіндіру 2 әрқайсысына.'],
  ['Жаңа тақырып матрицасы', '15', 'Негізгі ұғымдар/функциялар бойынша 2 балдан; мазмұнды сұрақ 1.'],
  ['Сәйкестендіру', '10', 'Бес дұрыс жұп, әрқайсысы 2 балдан.'],
  ['Жеке кейс парағы', '35', 'Жеті критерий, әрқайсысы 5 балдан.'],
  ['Иә немесе Тоқта', '15', 'Бес шешім: белгі 1 және себебі 2.'],
  ['Қорытынды тест', '10', 'Бес сұрақ, әрқайсысы 2 балдан.'],
  ['Қорытынды кері байланыс', '5', 'Нақты тәуекел/қате 2; дұрыс әрекет 2; қайталау 1.'],
  ['Барлығы', '100', '90–100: 5; 75–89: 4; 50–74: 3; 50-ден төмен: қайта пысықтау.'],
];

const GUIDE_CHECKLIST: string[] = [
  'Нысан мен орындалатын операция аталды',
  'Бастапқы деректер, шектеулер және орындау реті тексерілді',
  'Қолданылатын құрал/модуль/код таңдауы негізделді',
  'Нақты тексеру қадамдары мен қателерді іздеу тәсілі аталды',
  'Цифрлық қауіпсіздік және деректерді қорғау талаптары көрсетілді',
  'Тоқтату шарты және жетіспейтін деректерді сұрау қадамы бар',
  'Жеке түсіндірме мен қорытынды тұжырымдалды',
];

const GUIDE_CRITERIA: [string, string, string][] = [
  ['Толық нұсқаулық', '20', 'Оқытушы мен студент нұсқаулықтары, іске қосу, бағалау, нәтижелерді сақтау.'],
  ['Интерактивтілік және мультимедиа', '20', '10 электрондық модуль, 30 сабақ, дыбыстық дәріс, виртуалды зертхана, 3D және 5 ойын.'],
  ['Көрнекілік', '20', 'Интерактивті 3D модельдер, анимациялық схемалар, симуляторлар мен визуалды блоктар.'],
  ['Навигация және іздеу', '10', 'Негізгі 6 бөлім мен тақырыптық мәзір, дәріс/термин/дереккөз бойынша іздеу.'],
  ['Контекстік көмек', '10', 'Әрекет жанындағы кеңестер мен әр оқу жауабына түсіндірме.'],
  ['Танымдық және шығармашылық тапсырмалар', '10', 'Тәжірибелерді салыстыру, кейстерді талдау, жеке шығармашылық жазба.'],
  ['Тәжірибелік мазмұндылық', '10', 'Киберқауіпсіздік, ЖИ, бұлт, 3D, кодтау, стартап және желілік кейстер; чек-листтер.'],
];

const STUDENT_ALGORITHM: { step: string; desc: string; hash: string }[] = [
  {
    step: '1-қадам. Теорияны оқу және тыңдау',
    desc: 'Интерактивті теориялық материал бөлімінде дәрісті, 3D көрнекілікті және негізгі терминдерді меңгеріңіз.',
    hash: '#/theory',
  },
  {
    step: '2-қадам. Практикалық зертхана және симулятор',
    desc: 'Қадамдық нұсқаумен виртуалды зертхананы орындап, флеш-карталар мен блиц-тренажерлерде дағдыны бекітіңіз.',
    hash: '#/lab',
  },
  {
    step: '3-қадам. Цифрлық диагностика',
    desc: '3D агрегаттарды бөлшектеп/құрастырып, сұлбалар мен виртуалды сенсорлардағы ақау себебін анықтаңыз.',
    hash: '#/schemes',
  },
  {
    step: '4-қадам. Тесттер мен бақылау',
    desc: 'Деңгейлік тапсырмаларды, ситуациялық кейстерді және 10 сұрақтық қорытынды тестіні (≥70%) орындаңыз.',
    hash: '#/tests',
  },
  {
    step: '5-қадам. Электрондық кітапхана және қорытынды бекіту',
    desc: 'Анықтамалық материалдар, стандарттар және бейне нұсқаулықтармен білімді толықтырыңыз.',
    hash: '#/library',
  },
];

export function MethodicalGuidePage({
  lessonIndex,
  user,
  progress,
  onNavigate,
  onNotify,
}: {
  lessonIndex: number;
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
  onNotify: (msg: string) => void;
}) {
  const safeIndex = lessonIndex >= 0 && lessonIndex < N ? lessonIndex : 0;
  const selectedMod = secOf(safeIndex);
  const [activeTab, setActiveTab] = useState<GuideTabId>('teacher');

  const isLesson11 = safeIndex === 0;
  const isLesson21 = safeIndex === 2;
  const isLesson22 = safeIndex === 3;
  const isLesson23 = safeIndex === 4;
  const isLesson32 = safeIndex === 6;
  const isLesson33 = safeIndex === 7;
  const isLesson34 = safeIndex === 8;
  const isLesson41 = safeIndex === 9;
  const isLesson42 = safeIndex === 10;
  const isLesson51 = safeIndex === 11;
  const isLesson52 = safeIndex === 12;
  const isLesson53 = safeIndex === 13;
  const isLesson61 = safeIndex === 14;
  const isLesson62 = safeIndex === 15;
  const isLesson72 = safeIndex === 19;
  const isLesson82 = safeIndex === 22;
  const isLesson92 = safeIndex === 25;
  const isLesson102 = safeIndex === 28;
  const activeGuideData = isLesson11
    ? LESSON11_GUIDE_DATA
    : isLesson21
      ? LESSON21_GUIDE_DATA
      : isLesson22
        ? LESSON22_GUIDE_DATA
        : isLesson23
          ? LESSON23_GUIDE_DATA
          : isLesson32
            ? LESSON32_GUIDE_DATA
            : isLesson33
              ? LESSON33_GUIDE_DATA
              : isLesson34
                ? LESSON34_GUIDE_DATA
                : isLesson41
                  ? LESSON41_GUIDE_DATA
          : isLesson42
            ? LESSON42_GUIDE_DATA
            : isLesson51
              ? LESSON51_GUIDE_DATA
            : isLesson52
              ? LESSON52_GUIDE_DATA
              : isLesson53
                ? LESSON53_GUIDE_DATA
                : isLesson61
                  ? LESSON61_GUIDE_DATA
              : isLesson62
                ? LESSON62_GUIDE_DATA
                : isLesson72
                  ? LESSON72_GUIDE_DATA
                  : isLesson82
                    ? LESSON82_GUIDE_DATA
                    : isLesson92
                      ? LESSON92_GUIDE_DATA
                      : isLesson102
                        ? LESSON102_GUIDE_DATA
                        : null;
  const activeChecklistItems = activeGuideData ? activeGuideData.checklist : GUIDE_CHECKLIST;
  const activePlan = activeGuideData ? activeGuideData.timing : GUIDE_LESSON_PLAN;
  const activeStudentSteps = activeGuideData ? activeGuideData.studentSteps : STUDENT_ALGORITHM;
  const activeRubric = activeGuideData ? activeGuideData.rubric : GUIDE_RUBRIC;

  const checklistKey = isLesson11
    ? `informatika-guide-checklist-11-${user.id}`
    : isLesson21
      ? `informatika-guide-checklist-21-${user.id}`
      : isLesson22
        ? `informatika-guide-checklist-22-${user.id}`
        : isLesson23
          ? `informatika-guide-checklist-23-${user.id}`
          : isLesson32
            ? `informatika-guide-checklist-32-${user.id}`
            : isLesson33
              ? `informatika-guide-checklist-33-${user.id}`
              : isLesson34
                ? `informatika-guide-checklist-34-${user.id}`
                : isLesson41
                  ? `informatika-guide-checklist-41-${user.id}`
          : isLesson42
            ? `informatika-guide-checklist-42-${user.id}`
            : isLesson51
              ? `informatika-guide-checklist-51-${user.id}`
            : isLesson52
              ? `informatika-guide-checklist-52-${user.id}`
              : isLesson53
                ? `informatika-guide-checklist-53-${user.id}`
                : isLesson61
                  ? `informatika-guide-checklist-61-${user.id}`
              : isLesson62
                ? `informatika-guide-checklist-62-${user.id}`
                : isLesson72
                  ? `informatika-guide-checklist-72-${user.id}`
                  : isLesson82
                    ? `informatika-guide-checklist-82-${user.id}`
                    : isLesson92
                      ? `informatika-guide-checklist-92-${user.id}`
                      : isLesson102
                        ? `informatika-guide-checklist-102-${user.id}`
                        : `informatika-guide-checklist-${user.id}`;
  const readChecklist = (key: string, length: number) => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return Array.from({ length }, (_, i) => !!parsed[i]);
      }
    } catch {
      // Ignore storage errors
    }
    return Array.from({ length }, () => false);
  };
  const [checklist, setChecklist] = useState<boolean[]>(() =>
    readChecklist(checklistKey, activeChecklistItems.length)
  );

  useEffect(() => {
    setChecklist(readChecklist(checklistKey, activeChecklistItems.length));
  }, [checklistKey, activeChecklistItems.length]);

  const moduleLessons = useMemo(
    () => L.map((item, idx) => ({ item, idx })).filter(({ idx }) => secOf(idx) === selectedMod),
    [selectedMod]
  );

  const toggleCheck = (idx: number) => {
    setChecklist((prev) => {
      const base = activeChecklistItems.map((_, i) => !!prev[i]);
      const next = base.map((v, i) => (i === idx ? !v : v));
      try {
        localStorage.setItem(checklistKey, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const checkedCount = activeChecklistItems.filter((_, i) => !!checklist[i]).length;

  const exportProfileCsv = () => {
    const header = '\ufeffСабақ;Атауы;Күйі;Тест(%)\n';
    const rows = L.map((l, i) =>
      [
        lessonNum(i),
        `"${l.t.replace(/"/g, '""')}"`,
        progress.done[i] ? 'Меңгерілді' : 'Орындалуда',
        progress.st[i] ?? '',
      ].join(';')
    ).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([header + rows], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'informatika-profiles.csv';
    a.click();
    onNotify('Профиль деректері CSV ретінде жүктелді.');
  };

  const sidebarItems: { id: GuideTabId; label: string }[] = [
    {
      id: 'teacher',
      label: '1. Оқытушыға арналған нұсқаулық (сабақ өткізу, бағалау, бақылау әдістемесі)',
    },
    {
      id: 'student',
      label: '2. Білім алушыға арналған нұсқаулық (іс-қимыл алгоритмдері, ұсыныстар, талаптар)',
    },
    {
      id: 'criteria',
      label: '3. Құзыреттерді бағалау критерийлері және тапсырмаларды орындау чек-парақтары',
    },
  ];

  const tabOrder: GuideTabId[] = ['teacher', 'student', 'criteria'];
  const curTabIdx = tabOrder.indexOf(activeTab);

  return (
    <div>
      {/* Header matching TheoryMaterialPage */}
      <div className="mb-6">
        <div className="tk-screen-title">
          <div>
            <div className="tk-eyebrow">Ашық сабақ · 45 мин · {selectedMod + 1}-модуль</div>
            <h1 className="tk-h1 !mb-2">Электрондық әдістемелік ұсынымдар</h1>
          </div>
          <span className="tk-chip">
            {user.role === 't' ? 'Оқытушы' : 'Профиль'}: {user.group || user.name}
          </span>
        </div>
      </div>

      {/* Unified Module (1–10) & Lesson Picker */}
      <ModuleLessonSelector
        lessonIndex={safeIndex}
        progress={progress}
        onSelectLesson={(idx) => onNavigate(`#/guide/${idx}`)}
      />

      <div className="tk-layout">
        {/* Left Sidebar */}
        <aside className="space-y-2 md:sticky md:top-[72px]">
          {sidebarItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-left px-4 py-3.5 rounded-[14px] text-[14px] leading-snug border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906] font-extrabold shadow-xs'
                    : 'bg-white/88 border-blue-200/85 text-[#0f1b4d] font-bold hover:bg-white hover:border-blue-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Right Card */}
        <article className="tk-card !rounded-[20px] !p-6 sm:!p-9 min-w-0 space-y-6">
          {/* 1. TEACHER GUIDE */}
          {activeTab === 'teacher' && (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="guide"
              onNavigate={onNavigate}
              panelTitle="Оқытушы панелі және экспорт"
              subsectionLabel="1. Оқытушыға арналған нұсқаулық (сабақ өткізу, бағалау, бақылау әдістемесі)"
              stage={
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      Оқытушы әдістемесі ·{' '}
                      {isLesson11 || isLesson22 || isLesson32 || isLesson42 || isLesson52 || isLesson61 || isLesson62 || isLesson72 || isLesson82 || isLesson92 || isLesson102
                        ? '80 минут (Колледж сабағы)'
                        : isLesson21 || isLesson23 || isLesson33 || isLesson34 || isLesson41 || isLesson51 || isLesson53
                          ? '90 минут (Колледж сабағы)'
                          : '45 минут'}
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      Оқытушыға арналған нұсқаулық (сабақ өткізу, бағалау, бақылау әдістемесі)
                    </h2>
                  </div>

                  {activeGuideData ? (
                    <div className="space-y-4 max-w-[72ch]">
                      <div className="rounded-2xl border border-blue-100 bg-sky-50/75 p-4 text-sm text-slate-800">
                        <b className="text-[#0f1b4d]">Сабақтың мақсаты:</b> {activeGuideData.goal}
                      </div>
                      {isLesson21 && (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
                          <b>Практиканы ұйымдастыру:</b> {LESSON21_GUIDE_DATA.practiceTip}
                        </div>
                      )}
                      <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-4 text-sm text-amber-950">
                        <b>Типтік қателерді талдау:</b> {activeGuideData.typicalMistakes}
                      </div>
                    </div>
                  ) : (
                    <ol className="list-decimal pl-5 space-y-2.5 text-slate-700 text-sm sm:text-base max-w-[72ch]">
                      <li>
                        2–3 күн бұрын үш студентке озық тапсырма беріңіз: қауіпсіздік пен ЖИ; бұлт пен 3D;
                        алгоритмдеу мен желі. Әрқайсысы бір слайд, мысал, тексеру және сұрақ дайындайды.
                      </li>
                      <li>
                        Сабақ алдында сенсорлық басқаруды, толық экран режимін, 3D модельдерді және соңғы
                        қатардан оқылуын («Ірі мәтін») тексеріңіз. Басып шығару үшін PDF/Принт нұсқасын
                        ашыңыз.
                      </li>
                      <li>
                        Топтар мен профильдерді реттеңіз. Жалпы тақтада командалық ойынды жеке бақылаудан
                        бөлек жүргізіңіз.
                      </li>
                      <li>
                        Практикалық симуляторлар мен 3D модельдеу миссияларын командалар бойынша кезекпен
                        орындатыңыз.
                      </li>
                      <li>
                        Барлық 30 сабақ пен толық тапсырмалар — кеңейтілген жаттығу. 45 минуттық ашық
                        сабақта әр командаға негізгі кейс пен зертхананы таңдаңыз.
                      </li>
                      <li>
                        Жеке бағаны критерийлер рубрикасы бойынша қойыңыз, соңында CSV есебін сақтаңыз.
                      </li>
                    </ol>
                  )}

                  <div className="pt-4 border-t border-blue-100 space-y-3">
                    <h3 className="text-lg font-extrabold text-[#0f1b4d]">
                      {isLesson11 || isLesson22 || isLesson32 || isLesson42 || isLesson52 || isLesson61 || isLesson62 || isLesson72 || isLesson82 || isLesson92 || isLesson102
                        ? 'Тайминг-карта (Колледж сабағы — 80 минут)'
                        : isLesson21 || isLesson23 || isLesson33 || isLesson34 || isLesson41 || isLesson51 || isLesson53
                          ? 'Уақыт бөлінісі (90 минуттық сабақ)'
                          : 'Ашық сабақ · 45 минут'}
                    </h3>
                    <div className="tk-table-wrap">
                      <table className="tk-table">
                        <thead>
                          <tr>
                            <th>Уақыт</th>
                            <th>Кезең</th>
                            <th>Әрекеттер</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activePlan.map(([time, stage, actions]) => (
                            <tr key={time}>
                              <td className="font-mono font-bold text-blue-700 whitespace-nowrap">{time}</td>
                              <td className="font-bold text-[#0f1b4d]">{stage}</td>
                              <td className="text-slate-700">{actions}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              }
              extraControls={
                <div className="space-y-3">
                  <div className="text-xs font-extrabold text-[#0f1b4d]">
                    {selectedMod + 1}-модуль сабақтары:
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {moduleLessons.map(({ item, idx }) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onNavigate(`#/guide/${idx}`)}
                        className={`text-left px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                          idx === safeIndex
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                        }`}
                      >
                        {lessonNum(idx)} · {item.t.split('.')[0]}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col gap-2 pt-2 no-print">
                    <button
                      type="button"
                      className="tk-btn tk-btn-primary w-full"
                      onClick={() => onNavigate('#/teacher')}
                    >
                      Оқушылардың тапсырған жұмыстарын ашу →
                    </button>
                    <button type="button" className="tk-btn w-full" onClick={() => window.print()}>
                      Басып шығару (PDF)
                    </button>
                    <button type="button" className="tk-btn w-full" onClick={exportProfileCsv}>
                      Профиль деректері (CSV)
                    </button>
                  </div>
                </div>
              }
            />
          )}

          {/* 2. STUDENT GUIDE */}
          {activeTab === 'student' && (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="guide"
              onNavigate={onNavigate}
              panelTitle="Талаптар мен сақтау кеңесі"
              subsectionLabel="2. Білім алушыға арналған нұсқаулық (іс-қимыл алгоритмдері, ұсыныстар, талаптар)"
              stage={
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      Білім алушыға арналған нұсқау
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      Білім алушыға арналған нұсқаулық (іс-қимыл алгоритмдері, ұсыныстар, жұмыстарды орындауға қойылатын талаптар)
                    </h2>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-base font-extrabold text-[#0f1b4d]">Іс-қимыл алгоритмі</h3>
                    <div className="grid grid-cols-1 gap-2.5">
                      {activeStudentSteps.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-blue-100 bg-white/90 p-4 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="max-w-xl">
                            <div className="text-sm font-extrabold text-blue-700">{item.step}</div>
                            <p className="text-xs sm:text-sm text-slate-700 mt-1">{item.desc}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onNavigate(`${item.hash}/${safeIndex}`)}
                            className="tk-btn text-xs"
                          >
                            Ашу →
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              }
              extraControls={
                <div className="space-y-3">
                  <div className="text-xs font-extrabold text-[#0f1b4d]">
                    Жұмысты орындау талаптары:
                  </div>
                  {isLesson11 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      <li>Аудиолекцияны тыңдап, 6 терминді дәптерге түртіңіз.</li>
                      <li>Жұмыс орныңызды см және градуспен нақты өлшеңіз.</li>
                      <li>PDF есеп атауы: <b>Тегі_Топ_1.1_Эргономика.pdf</b></li>
                      <li>10 сұрақтық тест пен 2 кейсті дербес орындаңыз.</li>
                    </ol>
                  ) : isLesson21 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON21_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson22 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON22_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson32 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON32_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson42 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON42_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson52 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON52_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson53 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON53_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson61 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON61_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson62 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON62_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson72 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON72_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson82 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON82_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson92 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON92_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson102 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON102_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson23 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON23_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson33 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON33_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson34 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON34_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson41 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON41_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : isLesson51 ? (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      {LESSON51_GUIDE_DATA.studentRequirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ol>
                  ) : (
                    <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 text-xs leading-relaxed">
                      <li>Алдымен кіріспе диагностиканы өтіңіз.</li>
                      <li>Теория мен 3D модельді бұрып зерттеңіз.</li>
                      <li>Зертхана шарттарын мұқият оқыңыз.</li>
                      <li>Схемаларда алдымен белгі, сосын гипотеза таңдаңыз.</li>
                      <li>Қорытынды тестіні (≥70%) дербес орындаңыз.</li>
                    </ol>
                  )}
                  <p className="text-xs text-slate-600 bg-white rounded-xl p-3 border border-blue-100">
                    Оқу прогресі ағымдағы профильде сақталады.
                  </p>
                </div>
              }
            />
          )}

          {/* 3. CRITERIA & CHECKLISTS */}
          {activeTab === 'criteria' && (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="guide"
              onNavigate={onNavigate}
              panelTitle={`Чек-парақ · ${checkedCount}/${activeChecklistItems.length}`}
              subsectionLabel="3. Құзыреттерді бағалау критерийлері және тапсырмаларды орындау чек-парақтары"
              stage={
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      Бағалау және чек-парақ · {checkedCount}/{activeChecklistItems.length}
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      Құзыреттерді бағалау критерийлері және тапсырмаларды орындау чек-парақтары
                    </h2>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-extrabold text-[#0f1b4d]">
                        {isLesson11 ? 'Бағалау рубрикасы (100 балдық шәкіл)' : 'Құзыреттерді бағалау рубрикасы (100 балл)'}
                      </h3>
                      <button
                        type="button"
                        className="tk-btn text-xs"
                        onClick={() => onNavigate(`#/tests/${safeIndex}`)}
                      >
                        Тесттер мен бақылауды ашу →
                      </button>
                    </div>
                    <div className="tk-table-wrap">
                      <table className="tk-table">
                        <thead>
                          <tr>
                            <th>Критерий</th>
                            <th>Балл</th>
                            <th>Тексерілетін нәтиже</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeRubric.map(([el, pts, res]) => (
                            <tr key={el}>
                              <td className={el === 'Барлығы' ? 'font-extrabold text-blue-700' : 'font-bold text-[#0f1b4d]'}>
                                {el}
                              </td>
                              <td className="font-mono font-bold text-violet-700">{pts}</td>
                              <td className="text-slate-700">{res}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <details className="border-t border-slate-200 pt-3">
                    <summary className="cursor-pointer font-bold text-blue-700 text-sm">
                      Кешеннің сапа критерийлері картасы (100%)
                    </summary>
                    <div className="tk-table-wrap mt-3">
                      <table className="tk-table">
                        <thead>
                          <tr>
                            <th>Критерий</th>
                            <th>Салмағы</th>
                            <th>Іске асырылуы</th>
                          </tr>
                        </thead>
                        <tbody>
                          {GUIDE_CRITERIA.map(([c, w, impl]) => (
                            <tr key={c}>
                              <td className="font-bold text-[#0f1b4d]">{c}</td>
                              <td className="font-mono font-bold text-blue-700">{w}</td>
                              <td className="text-slate-700">{impl}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                </div>
              }
              extraControls={
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#0f1b4d]">
                      {isLesson11 ? 'Студентке арналған өзін-өзі тексеру чек-парағы' : 'Чек-парақ'}
                    </span>
                    <span className="text-xs font-extrabold text-blue-700 tabular-nums">
                      {checkedCount}/{activeChecklistItems.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {activeChecklistItems.map((text, idx) => (
                      <label
                        key={idx}
                        className="flex items-start gap-2.5 cursor-pointer text-xs text-[#0f1b4d] bg-white rounded-xl p-2.5 border border-blue-100"
                      >
                        <input
                          type="checkbox"
                          checked={!!checklist[idx]}
                          onChange={() => toggleCheck(idx)}
                          className="w-4 h-4 accent-blue-600 shrink-0 mt-0.5 cursor-pointer"
                        />
                        <span className={checklist[idx] ? 'line-through text-slate-500' : ''}>
                          {text}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              }
            />
          )}

          {/* Bottom step-through bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-6 mt-7 border-t border-blue-100">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="tk-btn"
                disabled={curTabIdx === 0}
                onClick={() => setActiveTab(tabOrder[curTabIdx - 1])}
              >
                ← Алдыңғы бөлім
              </button>
              <button
                type="button"
                className="tk-btn"
                disabled={curTabIdx >= tabOrder.length - 1}
                onClick={() => setActiveTab(tabOrder[curTabIdx + 1])}
              >
                Келесі бөлім →
              </button>
            </div>
            <button
              type="button"
              className="tk-btn tk-btn-primary"
              onClick={() => onNavigate('#/schemes')}
            >
              Цифрлық диагностикаға өту →
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
