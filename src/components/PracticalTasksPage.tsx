import { useEffect, useMemo, useState } from 'react';
import { LESSON11_AUDIT_STEPS } from '../data/lesson11Content';
import { LESSON21_AUDIT_STEPS, LESSON21_PROTOTYPE_STEPS } from '../data/lesson21Content';
import { LESSON22_PRACTICE_STEPS } from '../data/lesson22Content';
import { LESSON32_PRACTICE_STEPS } from '../data/lesson32Content';
import { LESSON42_PRACTICE_STEPS } from '../data/lesson42Content';
import { LESSON52_PRACTICE_STEPS } from '../data/lesson52Content';
import { LESSON62_PRACTICE_STEPS } from '../data/lesson62Content';
import { LESSON72_PRACTICE_STEPS } from '../data/lesson72Content';
import { LESSON82_PRACTICE_STEPS } from '../data/lesson82Content';
import { LESSON92_PRACTICE_STEPS } from '../data/lesson92Content';
import { LESSON102_PRACTICE_STEPS } from '../data/lesson102Content';
import { LESSON23_PRACTICE_STEPS } from '../data/lesson23Content';
import { LESSON33_PRACTICE_STEPS } from '../data/lesson33Content';
import { LESSON34_PRACTICE_STEPS } from '../data/lesson34Content';
import { LESSON41_PRACTICE_STEPS } from '../data/lesson41Content';
import { LESSON51_PRACTICE_STEPS } from '../data/lesson51Content';
import { LESSON53_PRACTICE_STEPS } from '../data/lesson53Content';
import { LESSON61_PRACTICE_STEPS } from '../data/lesson61Content';
import { D, L, N, lessonNum, secOf } from '../utils/storage';
import type {
  UserProgress,
  UserSession,
  WorkSubmitPayload,
} from '../types/curriculum';
import { CodeDebugGame } from './CodeDebugGame';
import { Hand3DBuilderGame } from './Hand3DBuilderGame';
import { LabGames, type LabArenaMode } from './LabGames';
import { ErgoLab3DSimulator } from './Lesson11Visuals';
import { AIProctorSimulator, NeuronLabCalculator21 } from './Lesson21Visuals';
import { BlockchainArchLab22, BlockChainInspectorSim } from './Lesson22Visuals';
import { CloudDocsSimulator, CloudDocsTeamLab32 } from './Lesson32Visuals';
import { VideoCutStudioSim, VideoProjectChecklist42 } from './Lesson42Visuals';
import { PanoLab360Sim, PanoramaProjectChecklist52 } from './Lesson52Visuals';
import { WebSitePassport62, WebStructMediaSim } from './Lesson62Visuals';
import { PyFileDebuggerSim, StaffFilterChecklist72 } from './Lesson72Visuals';
import { AppCraft3DSim, ITDictionaryChecklist82 } from './Lesson82Visuals';
import { CommercializationChecklist92, StartupLaunchSim } from './Lesson92Visuals';
import { NetPacketLabSim, NetworkDiagChecklist102 } from './Lesson102Visuals';
import { EGovCryptoLabSim, EGovMapChecklist23 } from './Lesson23Visuals';
import { ITLabBudgetChecklist33, SheetLabSimulator } from './Lesson33Visuals';
import { InteractiveSlidesChecklist34, SlideCraftLabSim } from './Lesson34Visuals';
import { CutMasterSim, ITDayVideoChecklist41 } from './Lesson41Visuals';
import { PanoTourSim, PanoramaQRChecklist51 } from './Lesson51Visuals';
import { ARCardAndClassroomChecklist53, ImmersiveEduSim } from './Lesson53Visuals';
import { DesignAuditLabSim, WebLayoutChecklist61 } from './Lesson61Visuals';
import { Module1HtmlSlot } from './Module1HtmlSlot';
import { Module1ProTrainer } from './Module1ProTrainer';
import {
  INITIAL_SIM_12,
  Module1SimControls12,
  Module1SimStage12,
  type Module1SimState12,
} from './Module1SimulatorFallback';
import { ModuleLessonSelector, TwoZoneWorkspace } from './ModuleLessonSelector';
import { PythonCompilerGame } from './PythonCompilerGame';
import { ScratchBlockGame } from './ScratchBlockGame';
import { VirtualLab, hasVirtualLab } from './VirtualLabs';

type PracticalTabId = 'virtual_lab' | 'simulators' | 'trainers';
type SimulatorKind = 'python' | 'scratch' | 'debug' | 'builder3d';

interface PracticalTasksPageProps {
  lessonIndex: number;
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
  onAward: (lessonIndex: number, key: string, xp: number) => void;
  onSubmitWork?: (payload: WorkSubmitPayload) => void;
}

function defaultSimulatorForModule(moduleIdx: number): SimulatorKind {
  if (moduleIdx <= 1) return 'debug';
  if (moduleIdx === 2 || moduleIdx === 6) return 'python';
  if (moduleIdx === 4 || moduleIdx === 5) return 'builder3d';
  if (moduleIdx === 7 || moduleIdx === 8) return 'scratch';
  return 'debug';
}

const SIMULATOR_OPTIONS: { id: SimulatorKind; label: string; desc: string }[] = [
  {
    id: 'python',
    label: 'Python ортасы симуляторы',
    desc: 'Алгоритмдер, деректер өңдеу, функциялар және шартты логика бойынша орындалатын код симуляторы.',
  },
  {
    id: 'scratch',
    label: 'Scratch визуалды үдеріс симуляторы',
    desc: 'Блокты басқару, циклдер және орындаушы робот қозғалысын модельдеу.',
  },
  {
    id: 'debug',
    label: 'Код пен логиканы жөндеу (Debug)',
    desc: 'Бағдарламалық және желілік қауіпсіздік ақауларын тауып, түзету симуляторы.',
  },
  {
    id: 'builder3d',
    label: '3D жабдық/модель құрастыру симуляторы',
    desc: 'Қолмен немесе сенсормен 3D тораптар мен нысандарды қабаттап құрастыру.',
  },
];

export function PracticalTasksPage({
  lessonIndex,
  user,
  progress,
  onNavigate,
  onAward,
  onSubmitWork,
}: PracticalTasksPageProps) {
  const safeIndex = lessonIndex >= 0 && lessonIndex < N ? lessonIndex : 0;
  const lesson = L[safeIndex];
  const k = secOf(safeIndex);

  const [activeTab, setActiveTab] = useState<PracticalTabId>('virtual_lab');
  const [simKind, setSimKind] = useState<SimulatorKind>(() => defaultSimulatorForModule(k));
  const [m1SimSource, setM1SimSource] = useState<'stand' | 'html'>('stand');
  const [sim12State, setSim12State] = useState<Module1SimState12>(INITIAL_SIM_12);
  const [trainerMode, setTrainerMode] = useState<Exclude<LabArenaMode, 'lab'>>('cards');
  const [m1TrainerMode, setM1TrainerMode] = useState<'pro' | Exclude<LabArenaMode, 'lab'>>('pro');
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [auditDist, setAuditDist] = useState('65');
  const [auditKnee, setAuditKnee] = useState('90');
  const [auditLight, setAuditLight] = useState('left');
  const [auditSaved, setAuditSaved] = useState(false);

  useEffect(() => {
    setSimKind(defaultSimulatorForModule(k));
  }, [k]);

  const labDone = !!progress.ans[`${safeIndex}:lb`];
  const pairDone = !!progress.ans[`${safeIndex}:pr`];
  const blitzDone = !!progress.ans[`${safeIndex}:sw`];
  const m1ProDone = !!progress.ans[`${safeIndex}:m1_pro_trainer`];

  const stepInstructions = useMemo(() => {
    if (safeIndex === 0) {
      return LESSON11_AUDIT_STEPS;
    }
    if (safeIndex === 2) {
      return LESSON21_AUDIT_STEPS;
    }
    if (safeIndex === 3) {
      return LESSON22_PRACTICE_STEPS;
    }
    if (safeIndex === 6) {
      return LESSON32_PRACTICE_STEPS;
    }
    if (safeIndex === 10) {
      return LESSON42_PRACTICE_STEPS;
    }
    if (safeIndex === 12) {
      return LESSON52_PRACTICE_STEPS;
    }
    if (safeIndex === 15) {
      return LESSON62_PRACTICE_STEPS;
    }
    if (safeIndex === 19) {
      return LESSON72_PRACTICE_STEPS;
    }
    if (safeIndex === 22) {
      return LESSON82_PRACTICE_STEPS;
    }
    if (safeIndex === 25) {
      return LESSON92_PRACTICE_STEPS;
    }
    if (safeIndex === 28) {
      return LESSON102_PRACTICE_STEPS;
    }
    if (safeIndex === 4) {
      return LESSON23_PRACTICE_STEPS;
    }
    if (safeIndex === 7) {
      return LESSON33_PRACTICE_STEPS;
    }
    if (safeIndex === 8) {
      return LESSON34_PRACTICE_STEPS;
    }
    if (safeIndex === 9) {
      return LESSON41_PRACTICE_STEPS;
    }
    if (safeIndex === 11) {
      return LESSON51_PRACTICE_STEPS;
    }
    if (safeIndex === 13) {
      return LESSON53_PRACTICE_STEPS;
    }
    if (safeIndex === 14) {
      return LESSON61_PRACTICE_STEPS;
    }
    return [
      {
        title: '1-қадам. Бастапқы шарттар мен мақсатты оқу',
        text: `${lesson.g} Қажетті кіріс мәндері мен шектеулерді тексеріңіз.`,
      },
      {
        title: '2-қадам. Интерактивті тәжірибені орындау',
        text: 'Төмендегі виртуалды стендте параметрлерді өзгертіп, жүйенің реакциясын бақылаңыз.',
      },
      {
        title: '3-қадам. Қорытындыны бекіту',
        text: `Негізгі түйін: ${lesson.e.split('|')[0] || lesson.th}`,
      },
    ];
  }, [lesson, safeIndex]);

  const sidebarItems: { id: PracticalTabId; label: string; badge?: string }[] = [
    {
      id: 'virtual_lab',
      label: '1. Қадамдық нұсқаулармен виртуалды зертханалық жұмыс',
      badge: labDone ? '✓' : undefined,
    },
    {
      id: 'simulators',
      label: '2. Техникамен, жабдықпен немесе өндірістік процестермен жұмыс істеу симуляторлары',
    },
    {
      id: 'trainers',
      label: '3. Кәсіби дағдыларды пысықтауға арналған тренажерлер',
      badge: (k === 0 ? m1ProDone || (pairDone && blitzDone) : pairDone && blitzDone) ? '✓' : undefined,
    },
  ];

  const tabOrder: PracticalTabId[] = ['virtual_lab', 'simulators', 'trainers'];
  const curTabIdx = tabOrder.indexOf(activeTab);

  return (
    <div>
      {/* Header matching TheoryMaterialPage */}
      <div className="mb-6">
        <div className="tk-screen-title">
          <div>
            <div className="tk-eyebrow">Ашық сабақ · 45 мин · {k + 1}-модуль</div>
            <h1 className="tk-h1 !mb-2">Мультимедиялық практикалық тапсырмалар</h1>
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
        onSelectLesson={(idx) => onNavigate(`#/lab/${idx}`)}
      />

      <div className="tk-layout">
        {/* Left Sidebar: 3 switchable subsections */}
        <aside className="space-y-2 md:sticky md:top-[72px]">
          {sidebarItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-left px-4 py-3.5 rounded-[14px] text-[14px] leading-snug border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                  active
                    ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906] font-extrabold shadow-xs'
                    : 'bg-white/88 border-blue-200/85 text-[#0f1b4d] font-bold hover:bg-white hover:border-blue-300'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="text-emerald-600 text-xs font-extrabold shrink-0 mt-0.5">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Right Card */}
        <article className="tk-card !rounded-[20px] !p-6 sm:!p-9 min-w-0">
          {/* 1. STEP-BY-STEP VIRTUAL LAB */}
          {activeTab === 'virtual_lab' && (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="lab"
              onNavigate={onNavigate}
              panelTitle="Зертханалық нұсқаулық және қадамдар"
              subsectionLabel="1. Қадамдық нұсқаулармен виртуалды зертханалық жұмыс"
              stage={
                <div className="space-y-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#526291]">
                        Сабақ {lessonNum(safeIndex)} · Қадамдық нұсқау
                      </span>
                      {labDone && (
                        <span className="text-emerald-700 text-xs font-extrabold">
                          ✔ Зертхана орындалды (+30 XP)
                        </span>
                      )}
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      {lessonNum(safeIndex)}. {lesson.t.replace(/\.$/, '')}
                    </h2>
                  </div>

                  {safeIndex === 0 && (
                    <div className="rounded-2xl border border-blue-100 bg-sky-50/75 p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-[#0f1b4d]">
                          2.1. Практикалық аудит: «Өз жұмыс орныңды тексер» (Салыстырмалы кесте)
                        </h3>
                        <span className="text-xs font-bold text-blue-700">
                          Файл атауы: Тегі_Топ_1.1_Эргономика.pdf
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <label className="rounded-xl bg-white border border-blue-100 p-3 text-xs space-y-1">
                          <span className="font-bold text-[#0f1b4d] block">Көз–монитор (см)</span>
                          <input
                            type="number"
                            value={auditDist}
                            onChange={(e) => {
                              setAuditDist(e.target.value);
                              setAuditSaved(false);
                            }}
                            className="tk-input w-full !py-1.5 !text-xs"
                          />
                          <span className={`block font-bold ${Number(auditDist) >= 60 && Number(auditDist) <= 70 ? 'text-emerald-700' : 'text-rose-700'}`}>
                            Стандарт: 60–70 см
                          </span>
                        </label>

                        <label className="rounded-xl bg-white border border-blue-100 p-3 text-xs space-y-1">
                          <span className="font-bold text-[#0f1b4d] block">Тізе бұрышы (°)</span>
                          <input
                            type="number"
                            value={auditKnee}
                            onChange={(e) => {
                              setAuditKnee(e.target.value);
                              setAuditSaved(false);
                            }}
                            className="tk-input w-full !py-1.5 !text-xs"
                          />
                          <span className={`block font-bold ${Number(auditKnee) >= 85 && Number(auditKnee) <= 95 ? 'text-emerald-700' : 'text-rose-700'}`}>
                            Стандарт: ~90° (аяқ еденде)
                          </span>
                        </label>

                        <label className="rounded-xl bg-white border border-blue-100 p-3 text-xs space-y-1">
                          <span className="font-bold text-[#0f1b4d] block">Табиғи жарық</span>
                          <select
                            value={auditLight}
                            onChange={(e) => {
                              setAuditLight(e.target.value);
                              setAuditSaved(false);
                            }}
                            className="tk-input w-full !py-1.5 !text-xs"
                          >
                            <option value="left">Сол жақтан</option>
                            <option value="right">Оң жақтан</option>
                            <option value="back">Арттан (шағылысу)</option>
                          </select>
                          <span className={`block font-bold ${auditLight === 'left' ? 'text-emerald-700' : 'text-rose-700'}`}>
                            Стандарт: Сол жақтан
                          </span>
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-slate-600">
                          Кабинет нормасы: қатарлар ≥ 2 м, үстелдер ≥ 1,2 м · Сымдар және экран құпиялылығы тексеріледі.
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setAuditSaved(true);
                            onAward(safeIndex, 'lb', 30);
                            const distNum = Number(auditDist);
                            const kneeNum = Number(auditKnee);
                            const distOk = distNum >= 60 && distNum <= 70;
                            const kneeOk = kneeNum >= 85 && kneeNum <= 95;
                            const lightOk = auditLight === 'left';
                            const lightLabel =
                              auditLight === 'left'
                                ? 'Сол жақтан'
                                : auditLight === 'right'
                                  ? 'Оң жақтан'
                                  : 'Арттан (шағылысу)';
                            const okCount = [distOk, kneeOk, lightOk].filter(Boolean).length;
                            const pct = Math.round((okCount / 3) * 100);
                            onSubmitWork?.({
                              lessonIndex: 0,
                              workKey: 'audit_11',
                              workType: 'lab',
                              workTitle: '1.1 · «Өз жұмыс орныңды тексер» аудиті',
                              summaryAnswer: `Көз–монитор: ${auditDist} см, Тізе бұрышы: ${auditKnee}°, Жарық: ${lightLabel} (${pct}% сәйкес)`,
                              items: [
                                {
                                  q: 'Көз–монитор қашықтығы (см)',
                                  a: `${auditDist} см`,
                                  c: '60–70 см',
                                  ok: distOk,
                                  xp: distOk ? 10 : 0,
                                },
                                {
                                  q: 'Тізе бұрышы (°)',
                                  a: `${auditKnee}°`,
                                  c: '85–95° (~90°)',
                                  ok: kneeOk,
                                  xp: kneeOk ? 10 : 0,
                                },
                                {
                                  q: 'Табиғи жарық бағыты',
                                  a: lightLabel,
                                  c: 'Сол жақтан',
                                  ok: lightOk,
                                  xp: lightOk ? 10 : 0,
                                },
                              ],
                              score: pct,
                              earnedXp: 30,
                            });
                          }}
                          className="tk-btn tk-btn-primary !py-1.5 !px-3.5 !text-xs"
                        >
                          Аудит нәтижесін тіркеу (+30 XP)
                        </button>
                      </div>

                      {auditSaved && (
                        <div className="tk-feedback good !text-xs">
                          Аудит деректері тіркелді! Енді 1–2 беттік PDF есепті (Тегі_Топ_1.1_Эргономика.pdf) рәсімдеңіз.
                        </div>
                      )}
                    </div>
                  )}

                  {safeIndex === 2 && (
                    <div className="space-y-4">
                      <NeuronLabCalculator21
                        alreadyAwarded={!!progress.ans['2:neuron_21']}
                        onSave={({ summary, items, score }) => {
                          onAward(2, 'lb', 30);
                          onSubmitWork?.({
                            lessonIndex: 2,
                            workKey: 'neuron_21',
                            workType: 'lab',
                            workTitle: '2.1 · Қарапайым нейрон моделі',
                            summaryAnswer: summary,
                            items,
                            score,
                            earnedXp: 30,
                          });
                        }}
                      />

                      <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 sm:p-5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-extrabold text-[#0f1b4d]">
                            2.2. «Болашақтың бейімделгіш колледж платформасы» прототипін жобалау
                          </h3>
                          <span className="text-xs font-bold text-blue-700">
                            Figma / Canva · 3 экран
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {LESSON21_PROTOTYPE_STEPS.map((ps) => (
                            <div
                              key={ps.title}
                              className="rounded-xl border border-slate-200 bg-white p-3 space-y-1"
                            >
                              <div className="text-xs font-extrabold text-[#0f1b4d]">{ps.title}</div>
                              <p className="text-xs text-slate-600 leading-relaxed">{ps.text}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {safeIndex === 3 && (
                    <BlockchainArchLab22
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(3, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 3,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 6 && (
                    <CloudDocsTeamLab32
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(6, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 6,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 10 && (
                    <VideoProjectChecklist42
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(10, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 10,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 12 && (
                    <PanoramaProjectChecklist52
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(12, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 12,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 15 && (
                    <WebSitePassport62
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(15, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 15,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 19 && (
                    <StaffFilterChecklist72
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(19, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 19,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 22 && (
                    <ITDictionaryChecklist82
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(22, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 22,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 25 && (
                    <CommercializationChecklist92
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(25, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 25,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 28 && (
                    <NetworkDiagChecklist102
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(28, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 28,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 4 && (
                    <EGovMapChecklist23
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(4, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 4,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 7 && (
                    <ITLabBudgetChecklist33
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(7, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 7,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 8 && (
                    <InteractiveSlidesChecklist34
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(8, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 8,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 9 && (
                    <ITDayVideoChecklist41
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(9, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 9,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 11 && (
                    <PanoramaQRChecklist51
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(11, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 11,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 13 && (
                    <ARCardAndClassroomChecklist53
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(13, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 13,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex === 14 && (
                    <WebLayoutChecklist61
                      onSave={({ workKey, title, summaryAnswer, items, score, earnedXp }) => {
                        onAward(14, 'lb', earnedXp);
                        onSubmitWork?.({
                          lessonIndex: 14,
                          workKey,
                          workType: 'lab',
                          workTitle: title,
                          summaryAnswer,
                          items,
                          score,
                          earnedXp,
                        });
                      }}
                    />
                  )}

                  {safeIndex !== 2 && safeIndex !== 3 && safeIndex !== 4 && safeIndex !== 6 && safeIndex !== 7 && safeIndex !== 8 && safeIndex !== 9 && safeIndex !== 10 && safeIndex !== 11 && safeIndex !== 12 && safeIndex !== 13 && safeIndex !== 14 && safeIndex !== 15 && safeIndex !== 19 && safeIndex !== 22 && safeIndex !== 25 && safeIndex !== 28 && (hasVirtualLab(safeIndex) ? (
                    <div className="rounded-2xl border border-blue-100 bg-white p-4 sm:p-5">
                      <VirtualLab
                        key={safeIndex}
                        lessonIndex={safeIndex}
                        onInteract={() => {
                          onAward(safeIndex, 'lb', 30);
                          onSubmitWork?.({
                            lessonIndex: safeIndex,
                            workKey: 'lb',
                            workType: 'lab',
                            workTitle: `${lessonNum(safeIndex)} · Виртуалды зертханалық жұмыс`,
                            summaryAnswer: 'Виртуалды зертханалық стенд қадамдары толық орындалды',
                            items: [
                              {
                                q: `${lessonNum(safeIndex)} виртуалды зертхана`,
                                a: 'Тәжірибе орындалды',
                                c: 'Толық орындау',
                                ok: true,
                                xp: 30,
                              },
                            ],
                            score: 100,
                            earnedXp: 30,
                          });
                        }}
                      />
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 text-sm text-slate-700">
                      Бұл сабақ үшін тәжірибелік симуляторды «2. Симуляторлар» бөлімінен іске қосыңыз.
                    </div>
                  ))}
                </div>
              }
              extraControls={
                <div className="space-y-2.5">
                  <div className="text-xs font-extrabold text-[#0f1b4d]">Орындау қадамдары:</div>
                  {stepInstructions.map((st, idx) => {
                    const isChecked = !!checkedSteps[idx] || (idx === 1 && labDone);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className={`w-full text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                          isChecked
                            ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
                            : 'bg-white border-blue-100 text-[#0f1b4d] hover:bg-blue-50/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="text-xs font-extrabold text-blue-700">{st.title}</span>
                          <span className="text-xs font-bold">{isChecked ? '✓' : '○'}</span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{st.text}</p>
                      </button>
                    );
                  })}
                </div>
              }
            />
          )}

          {/* 2. EQUIPMENT / PROCESS SIMULATORS */}
          {activeTab === 'simulators' && (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="lab"
              onNavigate={onNavigate}
              panelTitle={
                k === 0
                  ? `1-модуль (${lessonNum(safeIndex)}) симулятор параметрлері`
                  : 'Симулятор параметрлері мен түсіндірме'
              }
              subsectionLabel="2. Техникамен, жабдықпен немесе өндірістік процестермен жұмыс істеу симуляторлары"
              stage={
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      {k + 1}-модуль · {D.SEC[k][1].split('.')[0]}
                      {k === 0 ? ` · Сабақ ${lessonNum(safeIndex)}` : ''}
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      {k === 0
                        ? safeIndex === 1
                          ? 'Анти-фишинг, 2FA және құпия сөз қауіпсіздігі симуляторы'
                          : 'ErgoLab 3D: Қауіпсіз IT-кеңістік конструкторы'
                        : safeIndex === 2
                          ? '«ЖИ-Проктор және бейімделгіш алгоритм» виртуалды симуляторы'
                          : safeIndex === 3
                            ? '«BlockChain Inspector: Блокты тексеру және тізбекті қорғау» симуляторы'
                            : safeIndex === 6
                              ? '«CloudDocs Simulator: Рөлдер мен форматтар шебері» симуляторы'
                              : safeIndex === 10
                                ? '«VideoCut Studio 3D: Монтаж және экспорт шебері» симуляторы'
                                : safeIndex === 12
                                  ? '«PanoLab 360: Түсіруден Виртуалды турға дейін» симуляторы'
                                  : safeIndex === 15
                                    ? '«WebStruct & Media Optimizer: Сайт құрылымы мен мультимедиа шебері»'
                                    : safeIndex === 19
                                      ? '«PyFile Debugger: Файл ағындарын басқару шебері»'
                                      : safeIndex === 22
                                        ? '«AppCraft 3D: Конструктор және Эмулятор зертханасы»'
                                        : safeIndex === 25
                                          ? '«StartupLaunch Sim: Нарыққа шығу және маркетинг»'
                                          : safeIndex === 28
                                            ? '«NetPacket Lab: Желі архитекторы және IP-маршруттау»'
                                            : safeIndex === 4
                                              ? '«eGov-Lab: Мемлекеттік қызмет көрсету және ЭЦҚ крипто-шлюзі»'
                                              : safeIndex === 7
                                                ? '«SheetLab: Бұлттық аналитика және формулалар тренажері»'
                                                : safeIndex === 8
                                                  ? '«SlideCraft Lab: Мультимедиялық презентация тренажері»'
                                                  : safeIndex === 9
                                                    ? '«CutMaster Sim: Монтаж ережелері мен түс балансы»'
                                                    : safeIndex === 11
                                                      ? '«PanoTour Sim: 3D панорама және виртуалды тур зертханасы»'
                                                      : safeIndex === 13
                                                        ? '«ImmersiveEdu Sim: VR/AR сабақ жобалау симуляторы»'
                                                        : safeIndex === 14
                                                          ? '«DesignAudit Lab: Растр, Вектор және UI/UX талдау симуляторы»'
                                                          : 'Техникамен, жабдықпен және өндірістік процестермен жұмыс симуляторлары'}
                    </h2>
                  </div>

                  {k === 0 ? (
                    m1SimSource === 'html' ? (
                      <Module1HtmlSlot
                        slotKey={`sim-1-${safeIndex}`}
                        lessonNumLabel={lessonNum(safeIndex)}
                        slotTitle={`Практикум · 1-модуль ${lessonNum(safeIndex)} симуляторы`}
                        xpReward={30}
                        alreadyAwarded={!!progress.ans[`${safeIndex}:m1_sim_html`]}
                        canAward={user.role === 's'}
                        onCompleteXp={(xp) => {
                          const reward = xp || 30;
                          onAward(safeIndex, 'm1_sim_html', reward);
                          onSubmitWork?.({
                            lessonIndex: safeIndex,
                            workKey: 'm1_sim_html',
                            workType: 'lab',
                            workTitle: `${lessonNum(safeIndex)} · Интерактивті HTML симулятор`,
                            summaryAnswer: 'HTML симулятор сәтті аяқталды',
                            items: [
                              {
                                q: `Симулятор (${lessonNum(safeIndex)})`,
                                a: 'Аяқталды',
                                ok: true,
                                xp: reward,
                              },
                            ],
                            score: 100,
                            earnedXp: reward,
                          });
                        }}
                      />
                    ) : safeIndex === 1 ? (
                      <Module1SimStage12 state={sim12State} onChange={setSim12State} />
                    ) : (
                      <ErgoLab3DSimulator
                        alreadyAwarded={!!progress.ans[`${safeIndex}:m1_sim_0`]}
                        canAward={user.role === 's'}
                        onAwardXp={() => {
                          onAward(safeIndex, 'm1_sim_0', 30);
                          onSubmitWork?.({
                            lessonIndex: safeIndex,
                            workKey: 'm1_sim_0',
                            workType: 'lab',
                            workTitle: '1.1 · ErgoLab 3D конструкторы',
                            summaryAnswer: 'Қауіпсіз IT-кеңістіктің барлық эргономикалық талаптары реттелді',
                            items: [
                              {
                                q: 'ErgoLab 3D жұмыс орнын реттеу',
                                a: 'Оңтайлы күйге келтірілді',
                                ok: true,
                                xp: 30,
                              },
                            ],
                            score: 100,
                            earnedXp: 30,
                          });
                        }}
                      />
                    )
                  ) : safeIndex === 2 ? (
                    <AIProctorSimulator
                      alreadyAwarded={!!progress.ans['2:m2_sim_0']}
                      onComplete={({ accuracy, passed, items }) => {
                        if (passed) onAward(2, 'm2_sim_0', 30);
                        onSubmitWork?.({
                          lessonIndex: 2,
                          workKey: 'm2_sim_0',
                          workType: 'lab',
                          workTitle: '2.1 · «ЖИ-Проктор» симуляторы',
                          summaryAnswer: `Дәлдік: ${accuracy}% (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score: accuracy,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 3 ? (
                    <BlockChainInspectorSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(3, 'm2_sim_1', 30);
                        onSubmitWork?.({
                          lessonIndex: 3,
                          workKey: 'm2_sim_1',
                          workType: 'lab',
                          workTitle: '2.2 · «BlockChain Inspector» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 6 ? (
                    <CloudDocsSimulator
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(6, 'm3_sim_32', 30);
                        onSubmitWork?.({
                          lessonIndex: 6,
                          workKey: 'm3_sim_32',
                          workType: 'lab',
                          workTitle: '3.2 · «CloudDocs Simulator» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 10 ? (
                    <VideoCutStudioSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(10, 'm4_sim_42', 30);
                        onSubmitWork?.({
                          lessonIndex: 10,
                          workKey: 'm4_sim_42',
                          workType: 'lab',
                          workTitle: '4.2 · «VideoCut Studio 3D» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 12 ? (
                    <PanoLab360Sim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(12, 'm5_sim_52', 30);
                        onSubmitWork?.({
                          lessonIndex: 12,
                          workKey: 'm5_sim_52',
                          workType: 'lab',
                          workTitle: '5.2 · «PanoLab 360» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 15 ? (
                    <WebStructMediaSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(15, 'm6_sim_62', 30);
                        onSubmitWork?.({
                          lessonIndex: 15,
                          workKey: 'm6_sim_62',
                          workType: 'lab',
                          workTitle: '6.2 · «WebStruct & Media Optimizer» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 19 ? (
                    <PyFileDebuggerSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(19, 'm7_sim_72', 30);
                        onSubmitWork?.({
                          lessonIndex: 19,
                          workKey: 'm7_sim_72',
                          workType: 'lab',
                          workTitle: '7.2 · «PyFile Debugger» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 22 ? (
                    <AppCraft3DSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(22, 'm8_sim_82', 30);
                        onSubmitWork?.({
                          lessonIndex: 22,
                          workKey: 'm8_sim_82',
                          workType: 'lab',
                          workTitle: '8.2 · «AppCraft 3D» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 25 ? (
                    <StartupLaunchSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(25, 'm9_sim_92', 30);
                        onSubmitWork?.({
                          lessonIndex: 25,
                          workKey: 'm9_sim_92',
                          workType: 'lab',
                          workTitle: '9.2 · «StartupLaunch Sim» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 28 ? (
                    <NetPacketLabSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(28, 'm10_sim_102', 30);
                        onSubmitWork?.({
                          lessonIndex: 28,
                          workKey: 'm10_sim_102',
                          workType: 'lab',
                          workTitle: '10.2 · «NetPacket Lab» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 4 ? (
                    <EGovCryptoLabSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(4, 'm2_sim_23', 30);
                        onSubmitWork?.({
                          lessonIndex: 4,
                          workKey: 'm2_sim_23',
                          workType: 'lab',
                          workTitle: '2.3 · «eGov-Lab» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 7 ? (
                    <SheetLabSimulator
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(7, 'm3_sim_33', 30);
                        onSubmitWork?.({
                          lessonIndex: 7,
                          workKey: 'm3_sim_33',
                          workType: 'lab',
                          workTitle: '3.3 · «SheetLab» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 8 ? (
                    <SlideCraftLabSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(8, 'm3_sim_34', 30);
                        onSubmitWork?.({
                          lessonIndex: 8,
                          workKey: 'm3_sim_34',
                          workType: 'lab',
                          workTitle: '3.4 · «SlideCraft Lab» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 9 ? (
                    <CutMasterSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(9, 'm4_sim_41', 30);
                        onSubmitWork?.({
                          lessonIndex: 9,
                          workKey: 'm4_sim_41',
                          workType: 'lab',
                          workTitle: '4.1 · «CutMaster Sim» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 11 ? (
                    <PanoTourSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(11, 'm5_sim_51', 30);
                        onSubmitWork?.({
                          lessonIndex: 11,
                          workKey: 'm5_sim_51',
                          workType: 'lab',
                          workTitle: '5.1 · «PanoTour Sim» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 13 ? (
                    <ImmersiveEduSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(13, 'm5_sim_53', 30);
                        onSubmitWork?.({
                          lessonIndex: 13,
                          workKey: 'm5_sim_53',
                          workType: 'lab',
                          workTitle: '5.3 · «ImmersiveEdu Sim» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : safeIndex === 14 ? (
                    <DesignAuditLabSim
                      onComplete={({ score, passed, items }) => {
                        if (passed) onAward(14, 'm6_sim_61', 30);
                        onSubmitWork?.({
                          lessonIndex: 14,
                          workKey: 'm6_sim_61',
                          workType: 'lab',
                          workTitle: '6.1 · «DesignAudit Lab» симуляторы',
                          summaryAnswer: `Нәтиже: ${score}/100 (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                          items,
                          score,
                          earnedXp: passed ? 30 : 0,
                        });
                      }}
                    />
                  ) : (
                    <div className="rounded-2xl border border-blue-100 overflow-hidden bg-white">
                      {simKind === 'python' && (
                        <PythonCompilerGame
                          progress={progress}
                          canAward={user.role === 's'}
                          onAward={(key, xp) => onAward(-1, key, xp)}
                          onBack={() => setActiveTab('virtual_lab')}
                        />
                      )}
                      {simKind === 'scratch' && (
                        <ScratchBlockGame
                          progress={progress}
                          canAward={user.role === 's'}
                          onAward={(key, xp) => onAward(-1, key, xp)}
                          onBack={() => setActiveTab('virtual_lab')}
                        />
                      )}
                      {simKind === 'debug' && (
                        <CodeDebugGame
                          progress={progress}
                          canAward={user.role === 's'}
                          onAward={(key, xp) => onAward(-1, key, xp)}
                          onBack={() => setActiveTab('virtual_lab')}
                        />
                      )}
                      {simKind === 'builder3d' && (
                        <Hand3DBuilderGame
                          progress={progress}
                          canAward={user.role === 's'}
                          onAward={(key, xp) => onAward(-1, key, xp)}
                          onBack={() => setActiveTab('virtual_lab')}
                        />
                      )}
                    </div>
                  )}
                </div>
              }
              extraControls={
                k === 0 ? (
                  <div className="space-y-3">
                    <div className="text-xs font-extrabold text-[#0f1b4d]">Симулятор режимі:</div>
                    <div className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => setM1SimSource('stand')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          m1SimSource === 'stand'
                            ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                            : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                        }`}
                      >
                        Кіріктірілген {lessonNum(safeIndex)} симуляторы
                      </button>
                      <button
                        type="button"
                        onClick={() => setM1SimSource('html')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          m1SimSource === 'html'
                            ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                            : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                        }`}
                      >
                        Мұғалімнің HTML слоты (Оқшауланған)
                      </button>
                    </div>

                    {m1SimSource === 'stand' ? (
                      safeIndex === 1 ? (
                        <Module1SimControls12
                          state={sim12State}
                          alreadyAwarded={!!progress.ans[`${safeIndex}:m1_sim_1`]}
                          canAward={user.role === 's'}
                          onChange={setSim12State}
                          onAwardXp={() => {
                            onAward(safeIndex, 'm1_sim_1', 30);
                            onSubmitWork?.({
                              lessonIndex: safeIndex,
                              workKey: 'm1_sim_1',
                              workType: 'lab',
                              workTitle: '1.2 · Анти-фишинг және 2FA симуляторы',
                              summaryAnswer: 'Құпия сөз бен 2FA қауіпсіздік параметрлері толық тексерілді',
                              items: [
                                {
                                  q: 'Анти-фишинг және 2FA баптауы',
                                  a: 'Қауіпсіз күйде бекітілді',
                                  ok: true,
                                  xp: 30,
                                },
                              ],
                              score: 100,
                              earnedXp: 30,
                            });
                          }}
                        />
                      ) : (
                        <div className="rounded-xl bg-white border border-blue-100 p-3 text-xs text-slate-700 space-y-1.5">
                          <div className="font-extrabold text-[#0f1b4d]">Бағалау жүйесі:</div>
                          <p>5 талаптың әрқайсысы 20% береді. «Өтті» мәртебесі үшін кемінде 80% жинау қажет.</p>
                        </div>
                      )
                    ) : (
                      <p className="text-xs text-slate-700 leading-relaxed bg-white rounded-xl p-3 border border-blue-100">
                        Оқытушының дербес <code>.html</code> симуляторын жүктеңіз — ол{' '}
                        <code>sandbox=&quot;allow-scripts&quot;</code> ішінде оқшауланып іске қосылады және
                        аяқталғанда +30 XP береді.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="text-xs font-extrabold text-[#0f1b4d]">Симуляторды таңдау:</div>
                    <div className="flex flex-col gap-1.5">
                      {SIMULATOR_OPTIONS.map((opt) => {
                        const active = simKind === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSimKind(opt.id)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed bg-white rounded-xl p-3 border border-blue-100">
                      {SIMULATOR_OPTIONS.find((o) => o.id === simKind)?.desc}
                    </p>
                  </div>
                )
              }
            />
          )}

          {/* 3. PROFESSIONAL SKILL TRAINERS */}
          {activeTab === 'trainers' && (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="lab"
              onNavigate={onNavigate}
              panelTitle="Тренажер режимі мен бағалау"
              subsectionLabel="3. Кәсіби дағдыларды пысықтауға арналған тренажерлер"
              stage={
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      Сабақ {lessonNum(safeIndex)} · Дағдыларды пысықтау
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      Кәсіби дағдыларды пысықтауға арналған тренажерлер
                    </h2>
                  </div>

                  {k === 0 && m1TrainerMode === 'pro' ? (
                    <Module1ProTrainer
                      key={safeIndex}
                      lessonIndex={safeIndex}
                      alreadyAwarded={m1ProDone}
                      canAward={user.role === 's'}
                      onAwardXp={(xp) => onAward(safeIndex, 'm1_pro_trainer', xp)}
                      onSubmitWork={onSubmitWork}
                    />
                  ) : (
                    <LabGames
                      key={`${safeIndex}-${k === 0 ? m1TrainerMode : trainerMode}`}
                      lessonIndex={safeIndex}
                      progress={progress}
                      mode={k === 0 ? (m1TrainerMode === 'pro' ? 'cards' : m1TrainerMode) : trainerMode}
                      onModeChange={(next) => {
                        if (next !== 'lab') {
                          if (k === 0) setM1TrainerMode(next);
                          else setTrainerMode(next);
                        }
                      }}
                      hideHeader
                      onAward={(key, xp) => {
                        onAward(safeIndex, key, xp);
                        const label =
                          key === 'pr'
                            ? 'Жұп табу (Сәйкестендіру)'
                            : key === 'sw'
                              ? 'Блиц-баптау тексерісі'
                              : 'Тренажер тапсырмасы';
                        onSubmitWork?.({
                          lessonIndex: safeIndex,
                          workKey: key,
                          workType: 'lab',
                          workTitle: `${lessonNum(safeIndex)} · ${label}`,
                          summaryAnswer: `${label} толық орындалды`,
                          items: [{ q: label, a: 'Орындалды', ok: true, xp }],
                          score: 100,
                          earnedXp: xp,
                        });
                      }}
                      onGoTasks={() => onNavigate(`#/tests/${safeIndex}`)}
                    />
                  )}
                </div>
              }
              extraControls={
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-[#0f1b4d]">Тренажер түрін таңдау:</div>
                  {(k === 0
                    ? [
                        {
                          id: 'pro' as const,
                          label: 'Кешенді тренажер (100 балл + Сызбалар) · +30 XP',
                          done: m1ProDone,
                        },
                        { id: 'cards' as const, label: 'Флеш-карталар тренажері' },
                        {
                          id: 'match' as const,
                          label: 'Жұп табу (Сәйкестендіру) · +20 XP',
                          done: pairDone,
                        },
                        {
                          id: 'blitz' as const,
                          label: 'Блиц-баптау тексерісі · +20 XP',
                          done: blitzDone,
                        },
                      ]
                    : [
                        { id: 'cards' as const, label: 'Флеш-карталар тренажері' },
                        {
                          id: 'match' as const,
                          label: 'Жұп табу (Сәйкестендіру) · +20 XP',
                          done: pairDone,
                        },
                        {
                          id: 'blitz' as const,
                          label: 'Блиц-баптау тексерісі · +20 XP',
                          done: blitzDone,
                        },
                      ]
                  ).map((item) => {
                    const active = k === 0 ? m1TrainerMode === item.id : trainerMode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (k === 0) setM1TrainerMode(item.id);
                          else if (item.id !== 'pro') setTrainerMode(item.id);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                            : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                        }`}
                      >
                        <span>{item.label}</span>
                        {'done' in item && item.done && (
                          <span className="text-emerald-700 font-extrabold">✓</span>
                        )}
                      </button>
                    );
                  })}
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
              onClick={() => onNavigate(`#/tests/${safeIndex}`)}
            >
              Тесттер мен бақылауға өту →
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
