import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  RefreshCw,
  Search,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  fetchTeacherDashboardData,
  gradeStudentWorkOnCloud,
  grantTeacherRoleByUid,
} from '../services/backend';
import type {
  StudentWorkRecord,
  TeacherStudentEntry,
  UserSession,
  WorkCategory,
} from '../types/curriculum';
import { N, gradeLabel, scoreToGrade } from '../utils/storage';

type CabinetTab = 'works' | 'students';
type StatusFilter = 'all' | 'submitted' | 'graded';
type TypeFilter = 'all' | WorkCategory;

interface FlattenedSubmission {
  entry: TeacherStudentEntry;
  work: StudentWorkRecord;
}

const WORK_TYPE_LABELS: Record<WorkCategory, string> = {
  selftest: 'Сабақ тесті',
  task: 'Тапсырма',
  case: 'Кейс',
  lab: 'Зертхана / 3D',
  creative: 'Шығармашылық',
  diagnostic: 'Диагностика',
};

function formatDateTime(ts: number): string {
  if (!ts) return 'Бұрын орындалған';
  try {
    return new Date(ts).toLocaleString('kk-KZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date(ts).toLocaleDateString();
  }
}

export function TeacherCabinetPage({
  user,
  onNavigate,
  onOpenGoogleLogin,
}: {
  user: UserSession;
  onNavigate?: (hash: string) => void;
  onOpenGoogleLogin?: () => void;
}) {
  const [entries, setEntries] = useState<TeacherStudentEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState('');

  const [tab, setTab] = useState<CabinetTab>('works');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedStudentUid, setSelectedStudentUid] = useState<string>('all');
  const [activeKey, setActiveKey] = useState<string>('');

  // Grading form state for the active submission
  const [gradeScoreInput, setGradeScoreInput] = useState<string>('100');
  const [gradeScaleInput, setGradeScaleInput] = useState<number>(5);
  const [gradeCommentInput, setGradeCommentInput] = useState<string>('');
  const [savingGrade, setSavingGrade] = useState(false);
  const [gradeFeedback, setGradeFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Grant teacher form
  const [grantUid, setGrantUid] = useState('');
  const [grantMsg, setGrantMsg] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setLoadErr('');
    try {
      const list = await fetchTeacherDashboardData(120);
      setEntries(list);
    } catch {
      setLoadErr(
        'Студенттер мен тапсырылған жұмыстарды жүктеу мүмкін болмады. Оқытушы Google аккаунтымен кіргеніңізді тексеріңіз.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user.role === 't') {
      void loadDashboard();
    } else {
      setLoading(false);
    }
  }, [user.role]);

  const allGroups = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.profile.group) set.add(e.profile.group);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const allSubmissions = useMemo<FlattenedSubmission[]>(() => {
    const out: FlattenedSubmission[] = [];
    entries.forEach((entry) => {
      entry.works.forEach((work) => {
        out.push({ entry, work });
      });
    });
    return out.sort(
      (a, b) =>
        (b.work.submittedAt || 0) - (a.work.submittedAt || 0) ||
        a.entry.profile.name.localeCompare(b.entry.profile.name) ||
        a.work.lessonIndex - b.work.lessonIndex
    );
  }, [entries]);

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allSubmissions.filter(({ entry, work }) => {
      if (groupFilter !== 'all' && entry.profile.group !== groupFilter) return false;
      if (selectedStudentUid !== 'all' && entry.profile.uid !== selectedStudentUid) return false;
      if (typeFilter !== 'all' && work.workType !== typeFilter) return false;
      if (statusFilter !== 'all' && work.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${entry.profile.name} ${entry.profile.group} ${work.lessonCode} ${work.workTitle} ${work.summaryAnswer}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allSubmissions, groupFilter, selectedStudentUid, typeFilter, statusFilter, searchQuery]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter(({ profile }) => {
      if (groupFilter !== 'all' && profile.group !== groupFilter) return false;
      if (!q) return true;
      return `${profile.name} ${profile.group}`.toLowerCase().includes(q);
    });
  }, [entries, groupFilter, searchQuery]);

  const activeItem = useMemo(() => {
    if (filteredSubmissions.length === 0) return null;
    const found = filteredSubmissions.find(
      ({ entry, work }) => `${entry.profile.uid}::${work.id}` === activeKey
    );
    return found || filteredSubmissions[0];
  }, [filteredSubmissions, activeKey]);

  useEffect(() => {
    if (!activeItem) return;
    const w = activeItem.work;
    const currentScore = w.teacherScore ?? w.score;
    const currentGrade = w.teacherGrade ?? w.autoGrade ?? scoreToGrade(currentScore);
    setGradeScoreInput(String(currentScore));
    setGradeScaleInput(currentGrade);
    setGradeCommentInput(w.teacherComment || '');
    setGradeFeedback(null);
  }, [activeItem?.entry.profile.uid, activeItem?.work.id]);

  // Global KPI stats
  const totalSubmittedCount = allSubmissions.length;
  const ungradedCount = allSubmissions.filter((x) => x.work.status !== 'graded').length;
  const avgScore = useMemo(() => {
    if (allSubmissions.length === 0) return 0;
    const sum = allSubmissions.reduce(
      (acc, { work }) => acc + (work.teacherScore ?? work.score),
      0
    );
    return Math.round(sum / allSubmissions.length);
  }, [allSubmissions]);

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    const parsedScore = Math.max(0, Math.min(100, Math.round(Number(gradeScoreInput) || 0)));
    setSavingGrade(true);
    setGradeFeedback(null);
    try {
      const updated = await gradeStudentWorkOnCloud({
        studentUid: activeItem.entry.profile.uid,
        work: activeItem.work,
        teacherScore: parsedScore,
        teacherGrade: gradeScaleInput,
        teacherComment: gradeCommentInput,
        gradedByUid: user.id,
        gradedByName: user.name,
      });

      setEntries((prev) =>
        prev.map((ent) => {
          if (ent.profile.uid !== activeItem.entry.profile.uid) return ent;
          const exists = ent.works.some((w) => w.id === updated.id);
          const nextWorks = exists
            ? ent.works.map((w) => (w.id === updated.id ? updated : w))
            : [updated, ...ent.works];
          return { ...ent, works: nextWorks };
        })
      );
      setGradeFeedback({
        ok: true,
        msg: 'Баға және пікір сақталды — оқушы кабинетінде бірден көрінеді.',
      });
    } catch {
      setGradeFeedback({
        ok: false,
        msg: 'Бағаны сақтау сәтсіз аяқталды. Қосылымды тексеріңіз.',
      });
    } finally {
      setSavingGrade(false);
    }
  };

  const exportCsv = () => {
    const header =
      '\ufeffАты-жөні;Топ;Тапсырылған жұмыстар;Жұмыс атауы;Оқушы жауабы;Балл;Баға;Мәртебе\n';
    const rows = allSubmissions
      .map(({ entry, work }) => {
        const score = work.teacherScore ?? work.score;
        const grade = work.teacherGrade ?? work.autoGrade;
        const status = work.status === 'graded' ? 'Оқытушы бағалады' : 'Тексерілді (авто)';
        return [
          `"${entry.profile.name.replace(/"/g, '""')}"`,
          `"${entry.profile.group.replace(/"/g, '""')}"`,
          entry.works.length,
          `"${work.workTitle.replace(/"/g, '""')}"`,
          `"${(work.summaryAnswer || '').replace(/"/g, '""')}"`,
          score,
          grade,
          status,
        ].join(';');
      })
      .join('\n');

    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([header + rows], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'oku-natizheleri.csv';
    a.click();
  };

  const handleGrantTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setGrantMsg('');
    try {
      await grantTeacherRoleByUid(grantUid, user.id);
      setGrantUid('');
      setGrantMsg('Оқытушы рұқсаты сәтті берілді.');
    } catch (err) {
      setGrantMsg(err instanceof Error ? err.message : 'Қате шықты.');
    }
  };

  if (user.role !== 't') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl p-8 border border-blue-100 shadow-sm space-y-4 text-center">
          <h1 className="text-2xl font-extrabold text-[#0f1b4d]">Оқытушы кабинеті</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Бұл бөлімде оқушылардың тапсырған жұмыстары, жауаптары және бағалау журналы
            орналасқан. Жалғастыру үшін оқытушы Google аккаунтымен кіріңіз.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {onOpenGoogleLogin && (
              <button
                type="button"
                onClick={onOpenGoogleLogin}
                className="tk-btn tk-btn-primary"
              >
                Оқытушы ретінде Google-мен кіру
              </button>
            )}
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('#/home')}
                className="tk-btn"
              >
                Басты бетке оралу
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-6 sm:py-8 pb-20 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="tk-eyebrow">Оқытушы кабинеті · Бағалау журналы</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f1b4d] tracking-tight">
            Оқушылардың тапсырған жұмыстары мен бағалары
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Әр оқушының орындаған тапсырмасы, нақты жауаптары, жинаған балы мен бағасын қарап,
            кері байланыс беріңіз.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={allSubmissions.length === 0}
            className="tk-btn disabled:opacity-50"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>CSV жүктеу</span>
          </button>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="tk-btn tk-btn-primary disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 shrink-0 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Жүктелуде…' : 'Жаңарту'}</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-blue-100 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#526291]">
            <span>Тіркелген оқушылар</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#0f1b4d] tabular-nums mt-2">
            {entries.length}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-blue-100 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#526291]">
            <span>Тапсырылған жұмыстар</span>
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-700 tabular-nums mt-2">
            {totalSubmittedCount}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-blue-100 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#526291]">
            <span>Оқытушы тексеруінде</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-700 tabular-nums mt-2">
            {ungradedCount}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-blue-100 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#526291]">
            <span>Орташа нәтиже</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tabular-nums mt-2">
            {totalSubmittedCount > 0 ? `${avgScore}% · ${scoreToGrade(avgScore)} баға` : '—'}
          </div>
        </div>
      </div>

      {loadErr && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
          {loadErr}
        </div>
      )}

      {/* Segmented Tabs + Filters */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-blue-100 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setTab('works')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer inline-flex items-center gap-2 ${
                tab === 'works'
                  ? 'bg-white text-[#0f1b4d] shadow-xs'
                  : 'text-slate-600 hover:text-[#0f1b4d]'
              }`}
            >
              <ClipboardCheck className="w-4 h-4 text-blue-600" />
              <span>Тапсырылған жұмыстар ({filteredSubmissions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('students')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer inline-flex items-center gap-2 ${
                tab === 'students'
                  ? 'bg-white text-[#0f1b4d] shadow-xs'
                  : 'text-slate-600 hover:text-[#0f1b4d]'
              }`}
            >
              <UserCheck className="w-4 h-4 text-indigo-600" />
              <span>Оқушылар журналы ({filteredStudents.length})</span>
            </button>
          </div>

          {selectedStudentUid !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedStudentUid('all')}
              className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
            >
              Барлық оқушыны көрсету ×
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <label className="relative block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Оқушы, топ немесе жұмыс іздеу…"
              className="tk-input w-full !pl-9 !text-xs sm:!text-sm"
            />
          </label>

          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            aria-label="Топ бойынша сүзгі"
            className="tk-input w-full !text-xs sm:!text-sm"
          >
            <option value="all">Барлық топтар</option>
            {allGroups.map((g) => (
              <option key={g} value={g}>
                Топ: {g}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            aria-label="Жұмыс түрі бойынша сүзгі"
            className="tk-input w-full !text-xs sm:!text-sm"
          >
            <option value="all">Жұмыстың барлық түрі</option>
            {Object.entries(WORK_TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            aria-label="Бағалау мәртебесі"
            className="tk-input w-full !text-xs sm:!text-sm"
          >
            <option value="all">Барлық мәртебелер</option>
            <option value="submitted">Тексерілмеген (авто-балл)</option>
            <option value="graded">Оқытушы бағалаған</option>
          </select>
        </div>
      </div>

      {/* TAB 1: SUBMITTED WORKS + DETAIL INSPECTOR & GRADING */}
      {tab === 'works' && (
        <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-5 items-start">
          {/* Left Feed */}
          <div className="bg-white rounded-3xl p-4 border border-blue-100 shadow-sm space-y-2.5 max-h-[760px] overflow-y-auto">
            {loading ? (
              <div className="p-6 text-sm text-slate-500 text-center">
                Тапсырылған жұмыстар жүктелуде…
              </div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="p-6 text-sm text-slate-500 text-center">
                Таңдалған сүзгі бойынша тапсырылған жұмыс табылмады.
              </div>
            ) : (
              filteredSubmissions.map(({ entry, work }) => {
                const key = `${entry.profile.uid}::${work.id}`;
                const isActive =
                  activeItem &&
                  activeItem.entry.profile.uid === entry.profile.uid &&
                  activeItem.work.id === work.id;
                const finalScore = work.teacherScore ?? work.score;
                const finalGrade = work.teacherGrade ?? work.autoGrade;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveKey(key)}
                    className={`w-full text-left rounded-2xl p-3.5 border transition-colors cursor-pointer space-y-1.5 ${
                      isActive
                        ? 'border-blue-500 bg-blue-50/75'
                        : 'border-slate-200/80 bg-white hover:border-blue-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-[#0f1b4d] truncate">
                        {entry.profile.name} · {entry.profile.group}
                      </span>
                      <span
                        className={`font-extrabold tabular-nums shrink-0 ${
                          work.status === 'graded' ? 'text-emerald-700' : 'text-blue-700'
                        }`}
                      >
                        {finalScore} балл · {finalGrade}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-[#0f1b4d] leading-snug">
                      {work.workTitle}
                    </div>

                    {work.summaryAnswer && (
                      <div className="text-xs text-slate-600 line-clamp-2">{work.summaryAnswer}</div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 tabular-nums">
                      <span>
                        {WORK_TYPE_LABELS[work.workType]} · {work.items.length} жауап
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          work.status === 'graded' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {work.status === 'graded' ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Бағаланды
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5" /> Тексеруге дайын
                          </>
                        )}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Inspection & Grading Panel */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-blue-100 shadow-sm min-w-0">
            {!activeItem ? (
              <div className="py-16 text-center text-sm text-slate-500">
                Оқушының жауабы мен бағасын көру үшін сол жақтан жұмысты таңдаңыз.
              </div>
            ) : (
              <div className="space-y-6">
                {/* Work & Student Metadata */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[#526291]">
                      {activeItem.entry.profile.name} · {activeItem.entry.profile.group} ·{' '}
                      {WORK_TYPE_LABELS[activeItem.work.workType]} ·{' '}
                      {formatDateTime(activeItem.work.submittedAt)}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f1b4d] leading-snug">
                      {activeItem.work.workTitle}
                    </h2>
                  </div>

                  <div className="text-right tabular-nums">
                    <div className="text-2xl font-extrabold text-blue-700">
                      {activeItem.work.teacherScore ?? activeItem.work.score} балл
                    </div>
                    <div className="text-xs font-bold text-slate-600">
                      Баға: {gradeLabel(activeItem.work.teacherGrade ?? activeItem.work.autoGrade)}
                    </div>
                  </div>
                </div>

                {/* Auto vs Teacher Summary Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="text-xs text-slate-500 font-semibold">Автоматты балл / баға</div>
                    <div className="text-base font-extrabold text-[#0f1b4d] mt-1">
                      {activeItem.work.score}% · {gradeLabel(activeItem.work.autoGrade)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="text-xs text-slate-500 font-semibold">Оқытушы бағасы</div>
                    <div className="text-base font-extrabold text-emerald-700 mt-1">
                      {activeItem.work.status === 'graded' && activeItem.work.teacherGrade
                        ? `${activeItem.work.teacherScore ?? activeItem.work.score} балл · ${gradeLabel(activeItem.work.teacherGrade)}`
                        : 'Әлі қойылмаған'}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="text-xs text-slate-500 font-semibold">Жинаған XP</div>
                    <div className="text-base font-extrabold text-violet-700 mt-1">
                      +{activeItem.work.earnedXp} XP
                    </div>
                  </div>
                </div>

                {/* Student's Main Written Answer / Summary */}
                <div className="space-y-2">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#526291]">
                    Оқушының жауабы
                  </h3>
                  <div className="rounded-2xl border border-blue-100 bg-sky-50/50 p-4 text-sm text-[#0f1b4d] leading-relaxed whitespace-pre-wrap">
                    {activeItem.work.summaryAnswer || 'Жазбаша жауап тіркелмеген.'}
                  </div>
                </div>

                {/* Detailed Per-Question Answer Log */}
                {activeItem.work.items.length > 0 && (
                  <div className="space-y-2.5">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#526291]">
                      Сұрақтар мен жауаптар кестесі ({activeItem.work.items.length})
                    </h3>
                    <div className="space-y-2">
                      {activeItem.work.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-slate-200/90 bg-white p-3.5 space-y-1.5 text-xs sm:text-sm"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="font-bold text-[#0f1b4d]">
                              {idx + 1}. {item.q}
                            </div>
                            {item.ok !== undefined && (
                              <span
                                className={`inline-flex items-center gap-1 font-extrabold text-xs shrink-0 ${
                                  item.ok ? 'text-emerald-700' : 'text-rose-700'
                                }`}
                              >
                                {item.ok ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Дұрыс
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-3.5 h-3.5" /> Қате
                                  </>
                                )}
                                {item.xp ? ` (+${item.xp} XP)` : ''}
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                            <div className="rounded-xl bg-slate-50 px-3 py-2 border border-slate-100">
                              <span className="text-slate-500 font-semibold block">Оқушы жауабы:</span>
                              <span className="font-bold text-[#0f1b4d]">{item.a}</span>
                            </div>
                            {item.c && (
                              <div className="rounded-xl bg-emerald-50/50 px-3 py-2 border border-emerald-100">
                                <span className="text-emerald-800/80 font-semibold block">
                                  Эталон / дұрыс жауап:
                                </span>
                                <span className="font-bold text-emerald-950">{item.c}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Teacher Grading Form */}
                <form
                  onSubmit={handleSaveGrade}
                  className="rounded-2xl border border-blue-200/80 bg-slate-50/70 p-4 sm:p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[#0f1b4d]">
                      Оқытушы бағасын қою және кері байланыс
                    </h3>
                    {activeItem.work.gradedByName && activeItem.work.gradedAt && (
                      <span className="text-xs text-slate-500">
                        Соңғы бағалаған: {activeItem.work.gradedByName} ·{' '}
                        {formatDateTime(activeItem.work.gradedAt)}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-4 items-start">
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-[#526291] block">Балл (0–100)</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={gradeScoreInput}
                        onChange={(e) => {
                          setGradeScoreInput(e.target.value);
                          const n = Number(e.target.value);
                          if (Number.isFinite(n)) setGradeScaleInput(scoreToGrade(n));
                        }}
                        className="tk-input w-full tabular-nums font-bold"
                      />
                    </label>

                    <div className="space-y-1">
                      <span className="text-xs font-bold text-[#526291] block">
                        Баға (5 балдық шәкіл)
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {[5, 4, 3, 2].map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setGradeScaleInput(g)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                              gradeScaleInput === g
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-[#0f1b4d] border-blue-200 hover:bg-blue-50'
                            }`}
                          >
                            {gradeLabel(g)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-[#526291] block">
                      Оқытушы пікірі (оқушыға көрінеді)
                    </span>
                    <textarea
                      rows={3}
                      value={gradeCommentInput}
                      onChange={(e) => setGradeCommentInput(e.target.value)}
                      placeholder="Мысалы: Жұмыс толық орындалған, қауіпсіздік стандарттары дұрыс көрсетілген…"
                      className="tk-input w-full"
                    />
                  </label>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={savingGrade}
                      className="tk-btn tk-btn-primary disabled:opacity-60"
                    >
                      {savingGrade ? 'Сақталуда…' : 'Бағаны сақтау'}
                    </button>
                    {gradeFeedback && (
                      <span
                        className={`text-xs sm:text-sm font-bold ${
                          gradeFeedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {gradeFeedback.msg}
                      </span>
                    )}
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STUDENTS ROSTER */}
      {tab === 'students' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-blue-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm border-collapse tabular-nums">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600">
                <th className="p-3 border-b border-slate-200">Аты-жөні</th>
                <th className="p-3 border-b border-slate-200">Топ</th>
                <th className="p-3 border-b border-slate-200">Аяқталған сабақ</th>
                <th className="p-3 border-b border-slate-200">Тапсырған жұмыстар</th>
                <th className="p-3 border-b border-slate-200">Орташа балл / баға</th>
                <th className="p-3 border-b border-slate-200">XP</th>
                <th className="p-3 border-b border-slate-200 text-right">Әрекет</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-6 text-slate-500 text-center">
                    Деректер серверден жүктелуде…
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-slate-500 text-center">
                    Оқушы табылмады.
                  </td>
                </tr>
              ) : (
                filteredStudents.map(({ profile, works }) => {
                  const avg =
                    works.length > 0
                      ? Math.round(
                          works.reduce((s, w) => s + (w.teacherScore ?? w.score), 0) / works.length
                        )
                      : null;
                  const gradedCnt = works.filter((w) => w.status === 'graded').length;
                  return (
                    <tr key={profile.uid} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="p-3 font-bold text-[#0f1b4d]">{profile.name}</td>
                      <td className="p-3 font-mono">{profile.group}</td>
                      <td className="p-3">
                        {profile.doneCount} / {N}
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-[#0f1b4d]">{works.length}</span>{' '}
                        <span className="text-xs text-slate-500">({gradedCnt} бағаланды)</span>
                      </td>
                      <td className="p-3">
                        {avg !== null ? (
                          <span className="font-bold text-emerald-700">
                            {avg}% · {scoreToGrade(avg)} баға
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="p-3 font-bold text-blue-700">{profile.pts} XP</td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStudentUid(profile.uid);
                            setTab('works');
                          }}
                          className="tk-btn !py-1.5 !px-3.5 !text-xs"
                        >
                          Жұмыстарын көру ({works.length})
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Grant teacher role */}
      <form
        onSubmit={handleGrantTeacher}
        className="bg-white rounded-3xl p-5 sm:p-6 border border-violet-100 shadow-sm space-y-3 max-w-xl"
      >
        <h2 className="text-base font-extrabold text-[#0f1b4d]">Басқа оқытушыға рұқсат беру</h2>
        <p className="text-xs text-slate-600">
          Әріптесіңіз Google арқылы кірген соң көрсетілетін UID кодын осында қосыңыз.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={grantUid}
            onChange={(e) => setGrantUid(e.target.value)}
            placeholder="Оқытушы UID коды"
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:border-violet-500"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold cursor-pointer"
          >
            Рұқсат беру
          </button>
        </div>
        {grantMsg && <p className="text-xs font-semibold text-violet-700">{grantMsg}</p>}
      </form>
    </div>
  );
}
