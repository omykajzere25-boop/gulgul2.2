import { useEffect, useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { LESSON11_AUDIO_SCRIPT } from '../data/lesson11Content';
import { LESSON21_AUDIO_SCRIPT } from '../data/lesson21Content';
import { LESSON22_AUDIO_SCRIPT } from '../data/lesson22Content';
import { LESSON32_AUDIO_SCRIPT } from '../data/lesson32Content';
import { LESSON42_AUDIO_SCRIPT } from '../data/lesson42Content';
import { LESSON52_AUDIO_SCRIPT } from '../data/lesson52Content';
import { LESSON62_AUDIO_SCRIPT } from '../data/lesson62Content';
import { LESSON72_AUDIO_SCRIPT } from '../data/lesson72Content';
import { LESSON82_AUDIO_SCRIPT } from '../data/lesson82Content';
import { LESSON92_AUDIO_SCRIPT } from '../data/lesson92Content';
import { LESSON102_AUDIO_SCRIPT } from '../data/lesson102Content';
import { LESSON23_AUDIO_SCRIPT } from '../data/lesson23Content';
import { LESSON33_AUDIO_SCRIPT } from '../data/lesson33Content';
import { LESSON34_AUDIO_SCRIPT } from '../data/lesson34Content';
import { LESSON41_AUDIO_SCRIPT } from '../data/lesson41Content';
import { LESSON51_AUDIO_SCRIPT } from '../data/lesson51Content';
import { LESSON53_AUDIO_SCRIPT } from '../data/lesson53Content';
import { LESSON61_AUDIO_SCRIPT } from '../data/lesson61Content';
import { LESSON_GLOSSARY } from '../data/lessonGlossary';
import { D, L, N, firstLessonOf, lessonNum, secOf } from '../utils/storage';
import { ttsManager, useKazakhSpeech } from '../utils/ttsPlayer';
import type {
  UserProgress,
  UserSession,
  WorkSubmitPayload,
} from '../types/curriculum';
import { AudioTheoryPlayer, GlossaryAudioBar, SpeakButton } from './AudioTheoryPlayer';
import { Hand3DBuilderGame } from './Hand3DBuilderGame';
import { Hand3DStudioGame } from './Hand3DStudioGame';
import { ClassroomBlueprint2D, Workstation3DScene } from './Lesson11Visuals';
import { AITimelineAndEcosystem2D, Neuron3DScene } from './Lesson21Visuals';
import { Blockchain3DScene, BlockchainTxAndMap2D } from './Lesson22Visuals';
import { CloudRolesAndLifecycle2D, CloudSync3DScene } from './Lesson32Visuals';
import { Timeline3DScene, VideoLifecycleAndBalance2D } from './Lesson42Visuals';
import { ParallaxVsNodal2D, Sphere88ZN3DScene } from './Lesson52Visuals';
import { MediaWeightBalance2D, WebLayers3DScene } from './Lesson62Visuals';
import { FileStream3DScene, ModesAndCursor2D } from './Lesson72Visuals';
import { AppInventorFlow2D, ThumbErgonomics3DScene } from './Lesson82Visuals';
import { MarketingFunnel2D, StartupStages3DScene } from './Lesson92Visuals';
import { PacketJourney3DScene, SubnetBitwiseAnd2D } from './Lesson102Visuals';
import { DigitalKazakhstan3DScene, EGovTimelineAndAuth2D } from './Lesson23Visuals';
import { AbsoluteRefAndFormPipeline2D, MultiSheetWorkbook3DScene } from './Lesson33Visuals';
import { PresentationLevels3DScene, SlideLayersAndCollab2D } from './Lesson34Visuals';
import { AVSEditor3DScene, PipelineAndColorGrading2D } from './Lesson41Visuals';
import { NodalAndSphere2D, VRARCompare3DScene } from './Lesson51Visuals';
import { ImmersiveScaleAndSafety2D, SmartClassroom3DScene } from './Lesson53Visuals';
import { DesignPillars3DScene, RasterVsVectorZoom2D } from './Lesson61Visuals';
import { Module1HtmlSlot } from './Module1HtmlSlot';
import { Module1VisualFallback } from './Module1VisualFallback';

type TheoryTabId = 'lectures' | 'visual3d' | 'tips_glossary';
type VisualMode = 'studio3d' | 'builder3d' | 'diagram';
type Module1VisualMode = 'stand' | 'html' | 'studio';

interface ParsedSection {
  kind: 'intro' | 'numbered' | 'summary' | 'questions';
  numLabel?: string;
  heading: string;
  body: string[];
}

interface TheoryMaterialPageProps {
  lessonIndex: number;
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
  onAward: (lessonIndex: number, key: string, xp: number) => void;
  onSubmitWork?: (payload: WorkSubmitPayload) => void;
}

const STUDY_TIPS: { title: string; text: string }[] = [
  {
    title: 'Алдымен мақсатты анықтаңыз',
    text: 'Әр дәрісті оқыр алдында «Нәтиже:» жолына назар аударып, осы сабақта нені түсіну керегін белгілеңіз.',
  },
  {
    title: 'Мәтін мен аудионы қатар қолданыңыз',
    text: 'Қиын терминдерді түсіну үшін «Тыңдау» батырмасын басып, қазақша дыбыстаумен бірге оқыңыз.',
  },
  {
    title: '3D модельмен көрнекі зерттеңіз',
    text: '«2. Көрнекілік, сызбалар, 3D модельдер және анимациялар» бөлімінде нысанды бұрып, құрылымын визуалды түрде салыстырыңыз.',
  },
  {
    title: 'Терминдерді глоссарийден тексеріңіз',
    text: 'Бейтаныс ұғым кездессе, «3. Кірістірілген кеңестер және глоссарий» бөлімінен іздеу арқылы анықтамасын оқыңыз.',
  },
  {
    title: 'Ашық сабақ · 45 минут режимі',
    text: '45 минуттық сабақта әр кезеңді нақты уақытпен жүргізіңіз: теория (10–12 мин), 3D көрнекілік (8–10 мин), зертхана және бақылау.',
  },
];

const DIAGRAM_NODES = [
  {
    id: 'input',
    label: 'Кіріс дерек',
    desc: 'Пайдаланушыдан, сенсордан немесе файлдан түсетін бастапқы ақпарат (мәтін, сан, сурет, дыбыс).',
  },
  {
    id: 'cpu',
    label: 'CPU · Өңдеу',
    desc: 'Орталық процессор алгоритм бойынша есептеулер мен логикалық операцияларды орындайды.',
  },
  {
    id: 'ram',
    label: 'RAM · Жад',
    desc: 'Жедел жад ағымдағы бағдарламалар мен деректерді процессорға жылдам жеткізеді.',
  },
  {
    id: 'ssd',
    label: 'SSD · Сақтау',
    desc: 'Тұрақты жинақтағыш операциялық жүйе мен пайдаланушы файлдарын ұзақ уақыт сақтайды.',
  },
  {
    id: 'output',
    label: 'Нәтиже / 3D',
    desc: 'Өңделген ақпарат экранда, сызбада, 3D модельде немесе есеп түрінде көрсетіледі.',
  },
];

export function TheoryMaterialPage({
  lessonIndex,
  user,
  progress,
  onNavigate,
  onAward,
  onSubmitWork,
}: TheoryMaterialPageProps) {
  const safeIndex = lessonIndex >= 0 && lessonIndex < N ? lessonIndex : 0;
  const lesson = L[safeIndex];
  const k = secOf(safeIndex);

  const [activeTab, setActiveTab] = useState<TheoryTabId>('lectures');
  const [visualMode, setVisualMode] = useState<VisualMode>('studio3d');
  const [m1VisualMode, setM1VisualMode] = useState<Module1VisualMode>('stand');
  const [vis11Mode, setVis11Mode] = useState<'scene3d' | 'blueprint2d'>('scene3d');
  const [vis21Mode, setVis21Mode] = useState<'neuron3d' | 'timeline2d'>('neuron3d');
  const [vis22Mode, setVis22Mode] = useState<'chain3d' | 'tx2d'>('chain3d');
  const [vis32Mode, setVis32Mode] = useState<'sync3d' | 'roles2d'>('sync3d');
  const [vis42Mode, setVis42Mode] = useState<'timeline3d' | 'balance2d'>('timeline3d');
  const [vis52Mode, setVis52Mode] = useState<'sphere3d' | 'parallax2d'>('sphere3d');
  const [vis62Mode, setVis62Mode] = useState<'layers3d' | 'media2d'>('layers3d');
  const [vis72Mode, setVis72Mode] = useState<'stream3d' | 'modes2d'>('stream3d');
  const [vis82Mode, setVis82Mode] = useState<'thumb3d' | 'flow2d'>('thumb3d');
  const [vis92Mode, setVis92Mode] = useState<'stages3d' | 'funnel2d'>('stages3d');
  const [vis102Mode, setVis102Mode] = useState<'packet3d' | 'mask2d'>('packet3d');
  const [vis23Mode, setVis23Mode] = useState<'kaz3d' | 'timeline2d'>('kaz3d');
  const [vis33Mode, setVis33Mode] = useState<'sheets3d' | 'ref2d'>('sheets3d');
  const [vis34Mode, setVis34Mode] = useState<'levels3d' | 'layers2d'>('levels3d');
  const [vis41Mode, setVis41Mode] = useState<'avs3d' | 'color2d'>('avs3d');
  const [vis51Mode, setVis51Mode] = useState<'vrar3d' | 'nodal2d'>('vrar3d');
  const [vis53Mode, setVis53Mode] = useState<'room3d' | 'scale2d'>('room3d');
  const [vis61Mode, setVis61Mode] = useState<'pillars3d' | 'zoom2d'>('pillars3d');
  const [showAudio, setShowAudio] = useState(true);
  const [glossaryFilter, setGlossaryFilter] = useState('');
  const [selectedNode, setSelectedNode] = useState(DIAGRAM_NODES[1]);
  const speech = useKazakhSpeech();

  const moduleLessons = useMemo(
    () =>
      L.map((item, idx) => ({ item, idx })).filter(({ idx }) => secOf(idx) === k),
    [k]
  );

  const sections = useMemo<ParsedSection[]>(() => {
    const paragraphs = (lesson.lc || lesson.th).split('\n').filter((x) => x.trim());
    const out: ParsedSection[] = [];
    let current: ParsedSection | null = null;

    paragraphs.forEach((p, idx) => {
      // Skip embedded "questions" block so Theory stays strictly without tasks/questions
      if (/^Бекітуге арналған сұрақтар[.:]/i.test(p)) return;

      const blockMatch = p.match(/^(\d{1,2})-блок\.\s*([^\n]+)$/);
      const numMatch =
        blockMatch
          ? [blockMatch[0], blockMatch[1], blockMatch[2], '']
          : p.match(/^(\d{1,2})\.\s+([^.]{3,75})\.\s+([\s\S]+)$/) ||
            p.match(/^(\d{1,2})\.\s+([^.\n]{3,90}[.?]?)$/);
      const introMatch = p.match(/^Кіріспе\.\s*([\s\S]*)$/);
      const summaryMatch = p.match(/^Қорытынды\.\s*([\s\S]*)$/);

      if (numMatch) {
        current = {
          kind: 'numbered',
          numLabel: numMatch[1].padStart(2, '0'),
          heading: numMatch[2],
          body: numMatch[3] ? [numMatch[3]] : [],
        };
        out.push(current);
      } else if (introMatch) {
        current = {
          kind: 'intro',
          heading: 'Кіріспе',
          body: introMatch[1] ? [introMatch[1]] : [],
        };
        out.push(current);
      } else if (summaryMatch) {
        current = {
          kind: 'summary',
          heading: 'Қорытынды',
          body: summaryMatch[1] ? [summaryMatch[1]] : [],
        };
        out.push(current);
      } else if (!current || idx === 0) {
        current = {
          kind: 'intro',
          heading: 'Кіріспе',
          body: [p],
        };
        out.push(current);
      } else {
        current.body.push(p);
      }
    });

    return out;
  }, [lesson]);

  const lectureSpeechItems = useMemo(() => {
    if (safeIndex === 0) {
      return LESSON11_AUDIO_SCRIPT;
    }
    if (safeIndex === 2) {
      return LESSON21_AUDIO_SCRIPT;
    }
    if (safeIndex === 3) {
      return LESSON22_AUDIO_SCRIPT;
    }
    if (safeIndex === 6) {
      return LESSON32_AUDIO_SCRIPT;
    }
    if (safeIndex === 10) {
      return LESSON42_AUDIO_SCRIPT;
    }
    if (safeIndex === 12) {
      return LESSON52_AUDIO_SCRIPT;
    }
    if (safeIndex === 15) {
      return LESSON62_AUDIO_SCRIPT;
    }
    if (safeIndex === 19) {
      return LESSON72_AUDIO_SCRIPT;
    }
    if (safeIndex === 22) {
      return LESSON82_AUDIO_SCRIPT;
    }
    if (safeIndex === 25) {
      return LESSON92_AUDIO_SCRIPT;
    }
    if (safeIndex === 28) {
      return LESSON102_AUDIO_SCRIPT;
    }
    if (safeIndex === 4) {
      return LESSON23_AUDIO_SCRIPT;
    }
    if (safeIndex === 7) {
      return LESSON33_AUDIO_SCRIPT;
    }
    if (safeIndex === 8) {
      return LESSON34_AUDIO_SCRIPT;
    }
    if (safeIndex === 9) {
      return LESSON41_AUDIO_SCRIPT;
    }
    if (safeIndex === 11) {
      return LESSON51_AUDIO_SCRIPT;
    }
    if (safeIndex === 13) {
      return LESSON53_AUDIO_SCRIPT;
    }
    if (safeIndex === 14) {
      return LESSON61_AUDIO_SCRIPT;
    }
    return sections.map((sec, sIdx) => ({
      id: `theory-mat-${safeIndex}-sec-${sIdx}`,
      label:
        sec.kind === 'numbered'
          ? `${Number(sec.numLabel)}-бөлім: ${sec.heading}`
          : sec.heading,
      text: `${sec.heading}. ${sec.body.join(' ')}`.trim().slice(0, 3400),
    }));
  }, [sections, safeIndex]);

  const topicTerms = useMemo(() => LESSON_GLOSSARY[safeIndex] ?? [], [safeIndex]);

  const filteredTerms = useMemo(() => {
    const q = glossaryFilter.trim().toLowerCase();
    if (!q) return topicTerms;
    return topicTerms.filter((entry) =>
      `${entry.term} ${entry.translation} ${entry.definition} ${entry.note ?? ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [topicTerms, glossaryFilter]);

  useEffect(() => {
    return () => {
      ttsManager.stop();
    };
  }, [safeIndex, activeTab]);

  const mins = 15 + Math.min(30, Math.round((lesson.lc || lesson.th || '').length / 1000) * 5);

  const sidebarItems: { id: TheoryTabId; label: string }[] = [
    { id: 'lectures', label: '1. Электрондық дәрістер' },
    { id: 'visual3d', label: '2. Көрнекілік, сызбалар, 3D модельдер және анимациялар' },
    { id: 'tips_glossary', label: '3. Кірістірілген кеңестер және глоссарий' },
  ];

  const tabOrder: TheoryTabId[] = ['lectures', 'visual3d', 'tips_glossary'];
  const curTabIdx = tabOrder.indexOf(activeTab);

  return (
    <div>
      {/* Header: Ашық сабақ 45 мин + Интерактивті теориялық материал */}
      <div className="mb-6">
        <div className="tk-screen-title">
          <div>
            <div className="tk-eyebrow">Ашық сабақ · 45 мин</div>
            <h1 className="tk-h1 !mb-2">Интерактивті теориялық материал</h1>
          </div>
          <span className="tk-chip">
            {user.role === 't' ? 'Оқытушы' : 'Профиль'}: {user.group || user.name}
          </span>
        </div>
      </div>

      {/* Compact Module (1–10) & Lesson Picker across all subsections */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#526291] mr-1">
              Модуль:
            </span>
            {D.SEC.map((sec, modIdx) => {
              const active = modIdx === k;
              return (
                <button
                  key={modIdx}
                  type="button"
                  title={sec[1]}
                  onClick={() => onNavigate(`#/theory/${firstLessonOf(modIdx)}`)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white/85 text-[#0f1b4d] border-blue-200 hover:bg-white'
                  }`}
                >
                  {modIdx + 1}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#526291] mr-1">
              Сабақ:
            </span>
            {moduleLessons.map(({ item, idx }) => {
              const isCur = idx === safeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  title={item.t}
                  onClick={() => onNavigate(`#/theory/${idx}`)}
                  className={`px-3 py-1 rounded-full text-xs font-mono font-bold border transition-colors cursor-pointer ${
                    isCur
                      ? 'bg-[#c99142] text-white border-[#c99142]'
                      : 'bg-white/85 text-[#526291] border-blue-200 hover:bg-white'
                  }`}
                >
                  {lessonNum(idx)}
                </button>
              );
            })}
          </div>
        </div>

      <div className="tk-layout">
        {/* Left Sidebar: ONLY the 3 Theory parts (no tasks inside Theory) */}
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
        <article className="tk-card !rounded-[20px] !p-6 sm:!p-9 min-w-0">
          {/* 1. LECTURES (NO TASKS / NO QUIZZES) */}
          {activeTab === 'lectures' && (
            <>
              <div className="flex items-center justify-between gap-3 mb-4">
                <span className="inline-flex items-center px-3.5 py-1 rounded-full text-[13px] font-semibold border border-blue-200/90 bg-white/70 text-[#526291]">
                  {mins} минут · {k + 1}-модуль
                </span>

                <button
                  type="button"
                  onClick={() => setShowAudio((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    showAudio
                      ? 'bg-blue-600 text-white'
                      : 'text-[#526291] hover:text-[#0f1b4d] hover:bg-blue-50/80'
                  }`}
                  aria-pressed={showAudio}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{showAudio ? 'Аудионы жабу' : 'Тыңдау'}</span>
                </button>
              </div>

              <h2 className="text-2xl sm:text-[30px] font-extrabold text-[#0f1b4d] leading-tight tracking-tight mb-4">
                {lessonNum(safeIndex)}. {lesson.t.replace(/\.$/, '')}
              </h2>
              <p className="text-[16px] text-slate-800 leading-relaxed mb-7 max-w-[72ch]">
                <b className="text-[#0f1b4d]">Нәтиже:</b> {lesson.g}
              </p>

              {showAudio && (
                <div className="aurora-cosmic-card rounded-2xl p-4 sm:p-5 text-white border border-white/25 shadow-md mb-7 max-w-[72ch]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-200">
                      Аудиодәріс · {sections.length} бөлім
                    </div>
                    <span className="text-xs font-semibold text-white/80">
                      Gemini AI · Автоматты қазақша дыбыстау
                    </span>
                  </div>
                  <AudioTheoryPlayer
                    lessonPrefix={`theory-mat-${safeIndex}-sec-`}
                    items={lectureSpeechItems}
                  />
                </div>
              )}

              <div className="space-y-6 max-w-[72ch]">
                {sections.map((sec, sIdx) => {
                  const sectionSpeech = lectureSpeechItems[sIdx];
                  const showHeading = !(sIdx === 0 && sec.kind === 'intro');
                  return (
                    <section key={sIdx}>
                      {showHeading && (
                        <div className="flex items-center justify-between gap-3 pt-2 mb-2.5">
                          <h3 className="text-[18px] font-extrabold text-[#0f1b4d] leading-snug">
                            {sec.kind === 'numbered'
                              ? `${Number(sec.numLabel)}. ${sec.heading}`
                              : sec.heading}
                          </h3>
                          {showAudio && sectionSpeech && (
                            <SpeakButton
                              id={sectionSpeech.id}
                              label={sectionSpeech.label}
                              text={sectionSpeech.text}
                              variant="section"
                              onPlayQueue={() => void speech.playQueue(lectureSpeechItems, sIdx)}
                            />
                          )}
                        </div>
                      )}
                      <div className="space-y-4 text-[16px] leading-[1.82] text-slate-800">
                        {sec.body.map((para, pIdx) => (
                          <p key={pIdx}>{para}</p>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </>
          )}

          {/* 2. VISUALIZATION, DIAGRAMS, 3D MODELS & ANIMATIONS */}
          {activeTab === 'visual3d' && (
            <div className="space-y-5">
              <div>
                <span className="inline-flex items-center px-3.5 py-1 rounded-full text-[13px] font-semibold border border-blue-200/90 bg-white/70 text-[#526291] mb-3">
                  Көрнекілік және 3D модельдер
                </span>
                <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#0f1b4d] leading-tight">
                  Көрнекілік, сызбалар, 3D модельдер және анимациялар
                </h2>
              </div>

              {k === 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setM1VisualMode('stand')}
                      className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                        m1VisualMode === 'stand'
                          ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                          : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                      }`}
                    >
                      1-модуль ({lessonNum(safeIndex)}) интерактивті стенд
                    </button>
                    <button
                      type="button"
                      onClick={() => setM1VisualMode('html')}
                      className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                        m1VisualMode === 'html'
                          ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                          : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                      }`}
                    >
                      Мұғалімнің HTML слоты (Оқшауланған)
                    </button>
                    <button
                      type="button"
                      onClick={() => setM1VisualMode('studio')}
                      className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                        m1VisualMode === 'studio'
                          ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                          : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                      }`}
                    >
                      Жалпы 3D студия / Сызба
                    </button>
                  </div>

                  {m1VisualMode === 'stand' && (
                    safeIndex === 0 ? (
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setVis11Mode('scene3d')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              vis11Mode === 'scene3d'
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                            }`}
                          >
                            1.4.1. Интерактивті 3D-модель: «Идеал IT-жұмыс орны»
                          </button>
                          <button
                            type="button"
                            onClick={() => setVis11Mode('blueprint2d')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              vis11Mode === 'blueprint2d'
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                            }`}
                          >
                            1.4.2. 2D-сызба: «Компьютер кабинетінің жоспары»
                          </button>
                        </div>

                        <div className="rounded-2xl border border-blue-100 bg-white p-4 sm:p-5">
                          {vis11Mode === 'scene3d' ? (
                            <Workstation3DScene />
                          ) : (
                            <ClassroomBlueprint2D />
                          )}
                        </div>
                      </div>
                    ) : (
                      <Module1VisualFallback
                        lessonIndex={safeIndex}
                        alreadyAwarded={!!progress.ans[`${safeIndex}:m1_vis_${safeIndex}`]}
                        canAward={user.role === 's'}
                        onAwardXp={() => {
                          onAward(safeIndex, `m1_vis_${safeIndex}`, 25);
                          onSubmitWork?.({
                            lessonIndex: safeIndex,
                            workKey: `m1_vis_${safeIndex}`,
                            workType: 'lab',
                            workTitle: `${lessonNum(safeIndex)} · Көрнекілік стенді`,
                            summaryAnswer: 'Интерактивті стенд тапсырмасы орындалды',
                            items: [{ q: '1-модуль көрнекілік стенді', a: 'Орындалды', ok: true, xp: 25 }],
                            score: 100,
                            earnedXp: 25,
                          });
                        }}
                      />
                    )
                  )}

                  {m1VisualMode === 'html' && (
                    <Module1HtmlSlot
                      slotKey={`theory-1-${safeIndex}`}
                      lessonNumLabel={lessonNum(safeIndex)}
                      slotTitle={`Теория · 1-модуль ${lessonNum(safeIndex)} көрнекілігі және анимациясы`}
                      xpReward={25}
                      alreadyAwarded={!!progress.ans[`${safeIndex}:m1_vis_html`]}
                      canAward={user.role === 's'}
                      onCompleteXp={(xp) => {
                        const reward = xp || 25;
                        onAward(safeIndex, 'm1_vis_html', reward);
                        onSubmitWork?.({
                          lessonIndex: safeIndex,
                          workKey: 'm1_vis_html',
                          workType: 'lab',
                          workTitle: `${lessonNum(safeIndex)} · HTML көрнекілік слоты`,
                          summaryAnswer: 'HTML көрнекілік модулі аяқталды',
                          items: [{ q: 'HTML көрнекілік', a: 'Аяқталды', ok: true, xp: reward }],
                          score: 100,
                          earnedXp: reward,
                        });
                      }}
                    />
                  )}
                </div>
              )}

              {safeIndex === 2 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis21Mode('neuron3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis21Mode === 'neuron3d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      1.4.2. 3D-модель: «Жасанды нейрон және синапс салмағы»
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis21Mode('timeline2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis21Mode === 'timeline2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      1.4.1 / 1.4.3. Уақыт шкаласы және экожүйе сызбасы
                    </button>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                    {vis21Mode === 'neuron3d' ? (
                      <Neuron3DScene />
                    ) : (
                      <AITimelineAndEcosystem2D />
                    )}
                  </div>
                </div>
              )}

              {safeIndex === 3 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis22Mode('chain3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis22Mode === 'chain3d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-модель: «Blockchain тізбегінің бүтіндігі»
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis22Mode('tx2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis22Mode === 'tx2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-сызба: 6 қадамдық транзакция және 8 сала
                    </button>
                  </div>

                  {vis22Mode === 'chain3d' ? (
                    <Blockchain3DScene />
                  ) : (
                    <BlockchainTxAndMap2D />
                  )}
                </div>
              )}

              {safeIndex === 6 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis32Mode('sync3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis32Mode === 'sync3d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-модель: «Бұлттық синхрондау экожүйесі»
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis32Mode('roles2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis32Mode === 'roles2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-схема: 3 рөл матрицасы және Кеңес беру
                    </button>
                  </div>

                  {vis32Mode === 'sync3d' ? (
                    <CloudSync3DScene />
                  ) : (
                    <CloudRolesAndLifecycle2D />
                  )}
                </div>
              )}

              {safeIndex === 10 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis42Mode('timeline3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis42Mode === 'timeline3d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-модель: «Уақыт шкаласының 3 қабаты»
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis42Mode('balance2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis42Mode === 'balance2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-сызба: 6 қадамдық цикл және 200 сек баланс
                    </button>
                  </div>

                  {vis42Mode === 'timeline3d' ? (
                    <Timeline3DScene />
                  ) : (
                    <VideoLifecycleAndBalance2D />
                  )}
                </div>
              )}

              {safeIndex === 12 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis52Mode('sphere3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis52Mode === 'sphere3d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-модель: «8+8+Z+N сфералық торы»
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis52Mode('parallax2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis52Mode === 'parallax2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-салыстыру: Параллакс vs Нодалды нүкте
                    </button>
                  </div>

                  {vis52Mode === 'sphere3d' ? (
                    <Sphere88ZN3DScene />
                  ) : (
                    <ParallaxVsNodal2D />
                  )}
                </div>
              )}

              {safeIndex === 15 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis62Mode('layers3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis62Mode === 'layers3d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-модель: «Header — Content — Footer»
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis62Mode('media2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis62Mode === 'media2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-таразы: Медиа салмағы және жүктелу
                    </button>
                  </div>

                  {vis62Mode === 'layers3d' ? (
                    <WebLayers3DScene />
                  ) : (
                    <MediaWeightBalance2D />
                  )}
                </div>
              )}

              {safeIndex === 19 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis72Mode('stream3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis72Mode === 'stream3d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-модель: «Файлдық ағын және буферлік шлюз»
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis72Mode('modes2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis72Mode === 'modes2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-схема: Кіру режимдері және read/readline курсоры
                    </button>
                  </div>

                  {vis72Mode === 'stream3d' ? (
                    <FileStream3DScene />
                  ) : (
                    <ModesAndCursor2D />
                  )}
                </div>
              )}

              {safeIndex === 22 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis82Mode('thumb3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis82Mode === 'thumb3d'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-сахна: Смартфонның бас бармақ аймағы (94%)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis82Mode('flow2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis82Mode === 'flow2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-схема: Дизайнер ↔ Блоктар ↔ Құрылғы
                    </button>
                  </div>

                  {vis82Mode === 'thumb3d' ? (
                    <ThumbErgonomics3DScene />
                  ) : (
                    <AppInventorFlow2D />
                  )}
                </div>
              )}

              {safeIndex === 25 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis92Mode('stages3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis92Mode === 'stages3d'
                          ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-баспалдақ: Стартаптың 5 даму сатысы
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis92Mode('funnel2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis92Mode === 'funnel2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-шұңқыр: Жылжытудың 8 арнасы
                    </button>
                  </div>

                  {vis92Mode === 'stages3d' ? (
                    <StartupStages3DScene />
                  ) : (
                    <MarketingFunnel2D />
                  )}
                </div>
              )}

              {safeIndex === 28 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis102Mode('packet3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis102Mode === 'packet3d'
                          ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-модель: Пакеттер саяхаты (PC → Switch → Router → Server)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis102Mode('mask2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis102Mode === 'mask2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-калькулятор: Биттік ЖӘНЕ (IP &amp; Маска)
                    </button>
                  </div>

                  {vis102Mode === 'packet3d' ? (
                    <PacketJourney3DScene />
                  ) : (
                    <SubnetBitwiseAnd2D />
                  )}
                </div>
              )}

              {safeIndex === 4 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis23Mode('kaz3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis23Mode === 'kaz3d'
                          ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-карта: «Цифрлық Қазақстан» экожүйесі
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis23Mode('timeline2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis23Mode === 'timeline2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-схема: eGov.kz 4 сатысы және ЭЦҚ авторизациясы
                    </button>
                  </div>

                  {vis23Mode === 'kaz3d' ? (
                    <DigitalKazakhstan3DScene />
                  ) : (
                    <EGovTimelineAndAuth2D />
                  )}
                </div>
              )}

              {safeIndex === 7 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis33Mode('sheets3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis33Mode === 'sheets3d'
                          ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-қабаттар: 5 парақты Google Кесте
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis33Mode('ref2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis33Mode === 'ref2d'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-сызба: $F$4 сілтемесі және Google Форма конвейері
                    </button>
                  </div>

                  {vis33Mode === 'sheets3d' ? (
                    <MultiSheetWorkbook3DScene />
                  ) : (
                    <AbsoluteRefAndFormPipeline2D />
                  )}
                </div>
              )}

              {safeIndex === 8 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis34Mode('levels3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis34Mode === 'levels3d'
                          ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-сахна: Презентацияның 3 эволюциялық деңгейі
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis34Mode('layers2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis34Mode === 'layers2d'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-сызба: 4 қабат және бірлескен жұмыс
                    </button>
                  </div>

                  {vis34Mode === 'levels3d' ? (
                    <PresentationLevels3DScene />
                  ) : (
                    <SlideLayersAndCollab2D />
                  )}
                </div>
              )}

              {safeIndex === 9 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis41Mode('avs3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis41Mode === 'avs3d'
                          ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-сұлба: AVS Video Editor интерфейсі
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis41Mode('color2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis41Mode === 'color2d'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-құрал: Түс корректоры және 9 қадамдық конвейер
                    </button>
                  </div>

                  {vis41Mode === 'avs3d' ? (
                    <AVSEditor3DScene />
                  ) : (
                    <PipelineAndColorGrading2D />
                  )}
                </div>
              )}

              {safeIndex === 11 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis51Mode('vrar3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis51Mode === 'vrar3d'
                          ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-сахна: VR және AR құрылғылары (180° / 140°)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis51Mode('nodal2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        vis51Mode === 'nodal2d'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-зертхана: Нодалды нүкте және 8+8+Z+N сферасы
                    </button>
                  </div>

                  {vis51Mode === 'vrar3d' ? (
                    <VRARCompare3DScene />
                  ) : (
                    <NodalAndSphere2D />
                  )}
                </div>
              )}

              {safeIndex === 13 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis53Mode('room3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        vis53Mode === 'room3d'
                          ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-сахна: VR/AR смарт-сынып архитектурасы
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis53Mode('scale2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        vis53Mode === 'scale2d'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-зертхана: Масштаб шкаласы және қауіпсіздік
                    </button>
                  </div>

                  {vis53Mode === 'room3d' ? (
                    <SmartClassroom3DScene />
                  ) : (
                    <ImmersiveScaleAndSafety2D />
                  )}
                </div>
              )}

              {safeIndex === 14 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVis61Mode('pillars3d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        vis61Mode === 'pillars3d'
                          ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      3D-сахна: Компьютерлік дизайнның 4 тірегі
                    </button>
                    <button
                      type="button"
                      onClick={() => setVis61Mode('zoom2d')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        vis61Mode === 'zoom2d'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                      }`}
                    >
                      2D-зертхана: Растр vs Вектор (Zoom x10)
                    </button>
                  </div>

                  {vis61Mode === 'pillars3d' ? (
                    <DesignPillars3DScene />
                  ) : (
                    <RasterVsVectorZoom2D />
                  )}
                </div>
              )}

              {((k !== 0 && safeIndex !== 2 && safeIndex !== 3 && safeIndex !== 4 && safeIndex !== 6 && safeIndex !== 7 && safeIndex !== 8 && safeIndex !== 9 && safeIndex !== 10 && safeIndex !== 11 && safeIndex !== 12 && safeIndex !== 13 && safeIndex !== 14 && safeIndex !== 15 && safeIndex !== 19 && safeIndex !== 22 && safeIndex !== 25 && safeIndex !== 28) || m1VisualMode === 'studio') && (
              <>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setVisualMode('studio3d')}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                    visualMode === 'studio3d'
                      ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                      : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                  }`}
                >
                  3D Модельдеу және анимация
                </button>
                <button
                  type="button"
                  onClick={() => setVisualMode('builder3d')}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                    visualMode === 'builder3d'
                      ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                      : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                  }`}
                >
                  3D Құрастыру (Пирамида, Робот)
                </button>
                <button
                  type="button"
                  onClick={() => setVisualMode('diagram')}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                    visualMode === 'diagram'
                      ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                      : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                  }`}
                >
                  Интерактивті сызба
                </button>
              </div>

              {visualMode === 'studio3d' && (
                <div className="rounded-2xl border border-blue-100 overflow-hidden bg-white">
                  <Hand3DStudioGame
                    progress={progress}
                    canAward={user.role === 's'}
                    onAward={(key, xp) => onAward(-1, key, xp)}
                    onBack={() => setActiveTab('lectures')}
                  />
                </div>
              )}

              {visualMode === 'builder3d' && (
                <div className="rounded-2xl border border-blue-100 overflow-hidden bg-white">
                  <Hand3DBuilderGame
                    progress={progress}
                    canAward={user.role === 's'}
                    onAward={(key, xp) => onAward(-1, key, xp)}
                    onBack={() => setActiveTab('lectures')}
                  />
                </div>
              )}

              {visualMode === 'diagram' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-4 overflow-x-auto">
                    <svg
                      viewBox="0 0 640 220"
                      className="w-full h-auto min-w-[440px]"
                      role="img"
                      aria-label="Ақпаратты өңдеу сызбасы"
                    >
                      <line x1="115" y1="110" x2="195" y2="110" stroke="#0284c7" strokeWidth="4" />
                      <line x1="295" y1="110" x2="365" y2="110" stroke="#0284c7" strokeWidth="4" />
                      <line x1="245" y1="70" x2="245" y2="42" stroke="#94a3b8" strokeWidth="4" />
                      <line x1="445" y1="110" x2="515" y2="110" stroke="#0284c7" strokeWidth="4" />

                      {/* Input */}
                      <g className="cursor-pointer" onClick={() => setSelectedNode(DIAGRAM_NODES[0])}>
                        <rect
                          x="20"
                          y="75"
                          width="95"
                          height="70"
                          rx="12"
                          fill="#fff"
                          stroke={selectedNode.id === 'input' ? '#c99142' : '#0284c7'}
                          strokeWidth="3"
                        />
                        <text x="67" y="115" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="700">
                          Кіріс дерек
                        </text>
                      </g>

                      {/* CPU */}
                      <g className="cursor-pointer" onClick={() => setSelectedNode(DIAGRAM_NODES[1])}>
                        <rect
                          x="195"
                          y="70"
                          width="100"
                          height="80"
                          rx="12"
                          fill="#fff"
                          stroke={selectedNode.id === 'cpu' ? '#c99142' : '#0284c7'}
                          strokeWidth="3"
                        />
                        <text x="245" y="106" textAnchor="middle" fill="#0f1b4d" fontSize="15" fontWeight="800">
                          CPU
                        </text>
                        <text x="245" y="126" textAnchor="middle" fill="#526291" fontSize="12" fontWeight="700">
                          Өңдеу
                        </text>
                      </g>

                      {/* RAM */}
                      <g className="cursor-pointer" onClick={() => setSelectedNode(DIAGRAM_NODES[2])}>
                        <rect
                          x="185"
                          y="10"
                          width="120"
                          height="34"
                          rx="10"
                          fill="#fff"
                          stroke={selectedNode.id === 'ram' ? '#c99142' : '#94a3b8'}
                          strokeWidth="3"
                        />
                        <text x="245" y="32" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="700">
                          RAM · Жедел жад
                        </text>
                      </g>

                      {/* SSD */}
                      <g className="cursor-pointer" onClick={() => setSelectedNode(DIAGRAM_NODES[3])}>
                        <rect
                          x="365"
                          y="75"
                          width="80"
                          height="70"
                          rx="12"
                          fill="#fff"
                          stroke={selectedNode.id === 'ssd' ? '#c99142' : '#0284c7'}
                          strokeWidth="3"
                        />
                        <text x="405" y="108" textAnchor="middle" fill="#0f1b4d" fontSize="14" fontWeight="800">
                          SSD
                        </text>
                        <text x="405" y="126" textAnchor="middle" fill="#526291" fontSize="11" fontWeight="700">
                          Сақтау
                        </text>
                      </g>

                      {/* Output */}
                      <g className="cursor-pointer" onClick={() => setSelectedNode(DIAGRAM_NODES[4])}>
                        <rect
                          x="515"
                          y="75"
                          width="105"
                          height="70"
                          rx="12"
                          fill="#fff"
                          stroke={selectedNode.id === 'output' ? '#c99142' : '#0284c7'}
                          strokeWidth="3"
                        />
                        <text x="567" y="115" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="700">
                          Нәтиже / 3D
                        </text>
                      </g>
                    </svg>
                  </div>

                  <div className="border-l-4 border-[#0284c7] bg-sky-50/90 px-4 py-3 rounded-r-xl text-sm text-[#0f1b4d]">
                    <b>{selectedNode.label}:</b> {selectedNode.desc}
                  </div>
                </div>
              )}
              </>
              )}
            </div>
          )}

          {/* 3. BUILT-IN TIPS & GLOSSARY */}
          {activeTab === 'tips_glossary' && (
            <div className="space-y-7">
              <div>
                <span className="inline-flex items-center px-3.5 py-1 rounded-full text-[13px] font-semibold border border-blue-200/90 bg-white/70 text-[#526291] mb-3">
                  Ашық сабақ · 45 мин
                </span>
                <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#0f1b4d] leading-tight">
                  Кірістірілген кеңестер және глоссарий
                </h2>
              </div>

              {/* Built-in hints */}
              <div className="space-y-3 max-w-[72ch]">
                <h3 className="text-lg font-extrabold text-[#0f1b4d]">Кірістірілген кеңестер</h3>
                <div className="grid grid-cols-1 gap-3">
                  {STUDY_TIPS.map((tip, i) => (
                    <details
                      key={i}
                      open={i === 0}
                      className="rounded-2xl border border-blue-100 bg-white/85 px-4 py-3"
                    >
                      <summary className="cursor-pointer font-bold text-[#0f1b4d] text-[15px]">
                        {i + 1}. {tip.title}
                      </summary>
                      <p className="mt-2 text-sm text-slate-700 leading-relaxed">{tip.text}</p>
                    </details>
                  ))}
                </div>
              </div>

              {/* Glossary with audio & search (topic-specific only) */}
              <div className="pt-6 border-t border-blue-100 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#0f1b4d]">
                      Глоссарий · {lessonNum(safeIndex)} ({topicTerms.length} термин)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {lesson.t.replace(/\.$/, '')}
                    </p>
                  </div>
                  {topicTerms.length > 0 && (
                    <input
                      type="search"
                      value={glossaryFilter}
                      onChange={(e) => setGlossaryFilter(e.target.value)}
                      placeholder="Терминді іздеу…"
                      className="tk-input w-full sm:w-72"
                    />
                  )}
                </div>

                {topicTerms.length > 0 ? (
                  <>
                    <GlossaryAudioBar />

                    {filteredTerms.length > 0 ? (
                      <div className="grid grid-cols-1 gap-3">
                        {filteredTerms.map((entry, kIdx) => {
                          const termId = `theory-gl-${safeIndex}-${entry.term}`;
                          return (
                            <div
                              key={`${safeIndex}-${entry.term}-${kIdx}`}
                              className="rounded-2xl border border-blue-100 bg-white/90 p-4 flex items-start justify-between gap-3"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-baseline gap-2">
                                  <span className="font-extrabold text-[15px] text-[#0f1b4d]">
                                    {entry.term}
                                  </span>
                                  {entry.note && (
                                    <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md">
                                      {entry.note}
                                    </span>
                                  )}
                                  <span className="text-xs font-semibold text-blue-700">
                                    {entry.translation}
                                  </span>
                                </div>
                                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                                  {entry.definition}
                                </p>
                              </div>
                              <SpeakButton
                                id={termId}
                                label={entry.term}
                                text={`${entry.term}. ${entry.definition}`}
                                variant="term"
                              />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-blue-100 bg-white/80 p-5 text-sm text-slate-600">
                        Іздеу бойынша термин табылмады.
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-blue-200 bg-white/75 p-5 text-sm text-slate-600">
                    {lessonNum(safeIndex)} тақырыбы бойынша терминдер әлі қосылмаған.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom step-through buttons inside Theory */}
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
              onClick={() => onNavigate('#/lab')}
            >
              Зертханаға өту →
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
