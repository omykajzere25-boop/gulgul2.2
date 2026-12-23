import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from './firebase';
import {
  fetchCloudProgress,
  fetchUserProfile,
  resetCloudProgress,
  syncCloudProgress,
} from './services/backend';
import {
  D,
  L,
  N,
  emptyProgress,
  lessonNum,
  loadLocalStore,
  makeWorkId,
  normalizeProfileCode,
  saveLocalStore,
  scoreToGrade,
  type LocalProfileStore,
} from './utils/storage';
import type {
  AppRoute,
  LessonTab,
  StudentWorkRecord,
  UserProgress,
  UserSession,
  WorkAnswerItem,
  WorkSubmitPayload,
} from './types/curriculum';
import { AuroraParticles } from './components/AuroraParticles';
import { AuthGate } from './components/AuthGate';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { Navbar } from './components/Navbar';
import { SkyClouds } from './components/SkyClouds';
import { LanguageProvider } from './i18n/LanguageContext';
import { HomePage } from './components/HomePage';
import { LessonWorkspace } from './components/LessonWorkspace';
import { ProgressPage, TeacherCabinetPage } from './components/SecondaryPages';
import {
  CourseGuidePage,
  DiagnosticsTasksPage,
  LabSectionPage,
  LibraryGlossaryPage,
  SearchCoursePage,
  TestsControlPage,
  TheorySectionPage,
} from './components/CourseSections';

function clampLesson(raw: string | undefined, fallbackIdx: number): number {
  if (raw === undefined) return fallbackIdx;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 && parsed < L.length ? parsed : fallbackIdx;
}

function extractLessonFromHash(hash: string): number | null {
  const cleaned = hash.replace(/^#\/?/, '');
  const parts = cleaned.split('/').filter(Boolean);
  const root = parts[0] || '';
  const withLesson = ['theory', 'lab', 'schemes', 'tasks', 'tests', 'guide', 'library', 'lib', 'gl', 'l'];
  if (!withLesson.includes(root) || parts[1] === undefined) return null;
  const parsed = Number(parts[1]);
  return Number.isInteger(parsed) && parsed >= 0 && parsed < L.length ? parsed : null;
}

function parseHash(hash: string, activeLessonIndex: number): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '');
  const parts = cleaned.split('/').filter(Boolean);
  const root = parts[0] || 'home';

  if (root === 'theory') {
    return { page: 'theory', lessonIndex: clampLesson(parts[1], activeLessonIndex) };
  }
  if (root === 'lab') {
    return { page: 'lab', lessonIndex: clampLesson(parts[1], activeLessonIndex) };
  }
  if (root === 'schemes' || root === 'tasks') {
    return { page: 'schemes', lessonIndex: clampLesson(parts[1], activeLessonIndex) };
  }
  if (root === 'tests') {
    if (parts[1] === 'diag') {
      return { page: 'tests', lessonIndex: activeLessonIndex, mode: 'diag' };
    }
    return { page: 'tests', lessonIndex: clampLesson(parts[1], activeLessonIndex), mode: 'lesson' };
  }
  if (root === 'library' || root === 'lib' || root === 'gl') {
    return { page: 'library', lessonIndex: clampLesson(parts[1], activeLessonIndex) };
  }
  if (root === 'guide') {
    return { page: 'guide', lessonIndex: clampLesson(parts[1], activeLessonIndex) };
  }
  if (root === 'teacher') {
    return { page: 'teacher' };
  }
  if (root === 'progress') {
    return { page: 'progress' };
  }
  if (root === 'search') {
    return { page: 'search' };
  }
  if (root === 'l') {
    const lessonIndex = clampLesson(parts[1], activeLessonIndex);
    const validTabs: LessonTab[] = ['th', 'lab', 'tk', 'sc', 'sm'];
    const rawTab = parts[2] as LessonTab | undefined;
    const tab: LessonTab = rawTab && validTabs.includes(rawTab) ? rawTab : 'th';
    return { page: 'l', lessonIndex, tab };
  }
  return { page: 'home' };
}

function buildLocalSession(store: LocalProfileStore): UserSession {
  const code = store.current;
  const entry = store.profiles[code] || {
    name: `Оқушы ${code}`,
    group: code,
    progress: emptyProgress(),
  };
  return {
    id: `local:${code}`,
    name: entry.name,
    group: entry.group,
    role: 's',
  };
}

function AppContent() {
  const [localStore, setLocalStore] = useState<LocalProfileStore>(() => loadLocalStore());
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  const [cloudUser, setCloudUser] = useState<UserSession | null>(null);
  const [showGoogleGate, setShowGoogleGate] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(() => {
    const store = loadLocalStore();
    return store.profiles[store.current]?.progress || emptyProgress();
  });
  const [hash, setHash] = useState<string>(() => window.location.hash || '#/home');
  const [activeLessonIndex, setActiveLessonIndex] = useState<number>(() => {
    const fromHash = extractLessonFromHash(window.location.hash || '');
    if (fromHash !== null) return fromHash;
    const store = loadLocalStore();
    const prog = store.profiles[store.current]?.progress || emptyProgress();
    const nextIncomplete = L.findIndex((_, idx) => !prog.done[idx]);
    return nextIncomplete < 0 ? 0 : nextIncomplete;
  });
  const [notice, setNotice] = useState('');
  const noticeTimerRef = useRef<number | null>(null);

  const isCloudUser = cloudUser !== null;
  const activeUser: UserSession = cloudUser || buildLocalSession(localStore);

  const showNotice = (msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(''), 3200);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCloudUser(null);
        setPendingUser(null);
        const store = loadLocalStore();
        setLocalStore(store);
        setProgress(store.profiles[store.current]?.progress || emptyProgress());
        return;
      }

      try {
        const profile = await fetchUserProfile(fbUser.uid);
        if (profile) {
          setCloudUser({
            id: profile.uid,
            name: profile.name,
            group: profile.group,
            role: profile.role,
            email: fbUser.email || undefined,
            photoURL: fbUser.photoURL || undefined,
          });
          setPendingUser(null);
          setShowGoogleGate(false);
          if (profile.role === 's') {
            const cloud = await fetchCloudProgress(profile.uid);
            setProgress(cloud);
          } else {
            setProgress(emptyProgress());
          }
        } else {
          setCloudUser(null);
          setPendingUser(fbUser);
        }
      } catch (err) {
        console.error('Failed to hydrate Google session:', err);
        setCloudUser(null);
        setPendingUser(null);
      }
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash || '#/home';
      const parsed = extractLessonFromHash(next);
      if (parsed !== null) setActiveLessonIndex(parsed);
      setHash(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextHash: string) => {
    const bareSections = ['#/theory', '#/lab', '#/tests', '#/guide', '#/schemes', '#/library'];
    let resolvedHash = nextHash;
    if (bareSections.includes(nextHash)) {
      resolvedHash = `${nextHash}/${activeLessonIndex}`;
    } else {
      const parsed = extractLessonFromHash(nextHash);
      if (parsed !== null) setActiveLessonIndex(parsed);
    }

    if (window.location.hash === resolvedHash) {
      setHash(resolvedHash);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      window.location.hash = resolvedHash;
    }
  };

  const handleSwitchLocalProfile = (rawCode: string) => {
    const code = normalizeProfileCode(rawCode);
    setLocalStore((prev) => {
      const existing = prev.profiles[code];
      const next: LocalProfileStore = {
        current: code,
        profiles: {
          ...prev.profiles,
          [code]: existing || {
            name: `Оқушы ${code}`,
            group: code,
            progress: emptyProgress(),
          },
        },
      };
      saveLocalStore(next);
      setProgress(next.profiles[code].progress);
      return next;
    });
    showNotice(`Профиль ашылды: ${code}`);
  };

  const handleAuthenticated = async (session: UserSession) => {
    setCloudUser(session);
    setPendingUser(null);
    setShowGoogleGate(false);
    if (session.role === 's') {
      const cloud = await fetchCloudProgress(session.id);
      setProgress(cloud);
    } else {
      setProgress(emptyProgress());
    }
    const target = session.role === 't' ? '#/teacher' : '#/home';
    window.location.hash = target;
    setHash(target);
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCloudUser(null);
    setPendingUser(null);
    setShowGoogleGate(false);
    const store = loadLocalStore();
    setLocalStore(store);
    setProgress(store.profiles[store.current]?.progress || emptyProgress());
    showNotice('Жергілікті профильге ауысты.');
  };

  const updateProgress = (updater: (prev: UserProgress) => UserProgress) => {
    if (cloudUser) {
      if (cloudUser.role !== 's') return;
      setProgress((prev) => {
        const next = updater(prev);
        if (next !== prev) {
          void syncCloudProgress(cloudUser.id, next).catch((err) => {
            console.error('Cloud progress sync error:', err);
          });
        }
        return next;
      });
      return;
    }

    // Local profile mode (no Google account needed)
    setProgress((prev) => {
      const next = updater(prev);
      if (next !== prev) {
        setLocalStore((store) => {
          const code = store.current;
          const entry = store.profiles[code] || {
            name: `Оқушы ${code}`,
            group: code,
            progress: emptyProgress(),
          };
          const updated: LocalProfileStore = {
            ...store,
            profiles: {
              ...store.profiles,
              [code]: { ...entry, progress: next },
            },
          };
          saveLocalStore(updated);
          return updated;
        });
      }
      return next;
    });
  };

  const handleAward = (lessonIndex: number, key: string, xp: number) => {
    updateProgress((prev) => {
      const k = `${lessonIndex}:${key}`;
      if (prev.ans[k]) return prev;
      return {
        ...prev,
        ans: { ...prev.ans, [k]: 1 },
        pts: prev.pts + xp,
      };
    });
  };

  const handleSubmitWork = (payload: WorkSubmitPayload) => {
    const id = makeWorkId(payload.lessonIndex, payload.workKey);
    const safeScore = Math.max(0, Math.min(100, Math.round(payload.score)));
    const record: StudentWorkRecord = {
      id,
      lessonIndex: payload.lessonIndex,
      lessonCode: payload.lessonIndex >= 0 ? lessonNum(payload.lessonIndex) : 'Жалпы',
      lessonTitle:
        payload.lessonIndex >= 0 && L[payload.lessonIndex]
          ? L[payload.lessonIndex].t.split('.')[0]
          : 'Кіріспе диагностика',
      workKey: payload.workKey,
      workType: payload.workType,
      workTitle: payload.workTitle,
      summaryAnswer: payload.summaryAnswer,
      items: payload.items,
      score: safeScore,
      earnedXp: payload.earnedXp ?? 0,
      autoGrade: scoreToGrade(safeScore),
      submittedAt: Date.now(),
      status: 'submitted',
    };

    updateProgress((prev) => ({
      ...prev,
      works: {
        ...(prev.works || {}),
        [id]: record,
      },
    }));
  };

  const handleSelfTestComplete = (
    lessonIndex: number,
    pct: number,
    passed: boolean,
    details?: WorkAnswerItem[]
  ) => {
    const id = makeWorkId(lessonIndex, 'selftest');
    const safeScore = Math.max(0, Math.min(100, Math.round(pct)));
    updateProgress((prev) => {
      const prevBest = prev.st[lessonIndex] || 0;
      const alreadyDone = !!prev.done[lessonIndex];
      const gain = passed && !alreadyDone ? 50 : 0;
      const items: WorkAnswerItem[] =
        details && details.length > 0
          ? details
          : [
              {
                q: `${lessonNum(lessonIndex)} қорытынды өзін-өзі тексеру тесті`,
                a: `${safeScore}% (${passed ? 'Өтті' : 'Қайталау қажет'})`,
                ok: passed,
                xp: gain,
              },
            ];
      const okCount = items.filter((it) => it.ok).length;
      const record: StudentWorkRecord = {
        id,
        lessonIndex,
        lessonCode: lessonNum(lessonIndex),
        lessonTitle: L[lessonIndex]?.t.split('.')[0] || '',
        workKey: 'selftest',
        workType: 'selftest',
        workTitle: `${lessonNum(lessonIndex)} · Сабақ тесті (10 сұрақ)`,
        summaryAnswer:
          details && details.length > 0
            ? `${okCount} / ${details.length} дұрыс жауап (${safeScore}% · ${passed ? 'Меңгерілді' : 'Қайта пысықтау'})`
            : `Тест нәтижесі: ${safeScore}%`,
        items,
        score: safeScore,
        earnedXp: gain || (alreadyDone ? 50 : 0),
        autoGrade: scoreToGrade(safeScore),
        submittedAt: Date.now(),
        status: 'submitted',
      };

      return {
        ...prev,
        st: { ...prev.st, [lessonIndex]: Math.max(prevBest, pct) },
        done: passed ? { ...prev.done, [lessonIndex]: 1 } : prev.done,
        pts: prev.pts + gain,
        works: {
          ...(prev.works || {}),
          [id]: record,
        },
      };
    });
    if (passed) showNotice(`Сабақ меңгерілді! (+50 XP)`);
  };

  const handleSaveCreative = (lessonIndex: number, text: string) => {
    const clean = text.trim();
    const id = makeWorkId(lessonIndex, 'creative');
    const termName = L[lessonIndex]?.tm.split('|')[0] || 'Тақырып';
    const record: StudentWorkRecord = {
      id,
      lessonIndex,
      lessonCode: lessonNum(lessonIndex),
      lessonTitle: L[lessonIndex]?.t.split('.')[0] || '',
      workKey: 'creative',
      workType: 'creative',
      workTitle: `${lessonNum(lessonIndex)} · Шығармашылық жазбаша жұмыс`,
      summaryAnswer: clean,
      items: [
        {
          q: `«${termName}» тақырыбы бойынша өмірлік мысал (3–5 сөйлем)`,
          a: clean,
        },
      ],
      score: 100,
      earnedXp: 0,
      autoGrade: 5,
      submittedAt: Date.now(),
      status: 'submitted',
    };

    updateProgress((prev) => ({
      ...prev,
      cr: { ...prev.cr, [lessonIndex]: clean },
      works: {
        ...(prev.works || {}),
        [id]: record,
      },
    }));
    showNotice('Жауап оқытушыға жіберілді');
  };

  const handleResetProgress = () => {
    if (cloudUser && cloudUser.role === 's') {
      void resetCloudProgress(cloudUser.id)
        .then(() => {
          setProgress(emptyProgress());
          showNotice('Оқу прогресі тазаланды.');
        })
        .catch((err) => {
          console.error('Reset cloud progress error:', err);
        });
      return;
    }

    setLocalStore((store) => {
      const code = store.current;
      const entry = store.profiles[code] || {
        name: `Оқушы ${code}`,
        group: code,
        progress: emptyProgress(),
      };
      const updated: LocalProfileStore = {
        ...store,
        profiles: {
          ...store.profiles,
          [code]: { ...entry, progress: emptyProgress() },
        },
      };
      saveLocalStore(updated);
      setProgress(emptyProgress());
      return updated;
    });
    showNotice('Жергілікті прогресс тазаланды.');
  };

  if (showGoogleGate) {
    return (
      <div className="min-h-screen sky-page-bg relative overflow-hidden">
        <div className="relative z-40 bg-white/90 backdrop-blur-xl border-b border-blue-100 px-4 py-2.5 flex flex-wrap gap-2 justify-between items-center shadow-sm">
          <span className="text-sm text-[#526291] font-medium">
            Оқушы немесе Оқытушы ретінде Google аккаунт + Аты-жөні, тобы арқылы кіру.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="tk-btn"
              onClick={() => setShowGoogleGate(false)}
            >
              ← Артқа қайту
            </button>
            <LanguageSwitcher />
          </div>
        </div>
        <AuthGate pendingUser={pendingUser} onAuthenticated={handleAuthenticated} />
      </div>
    );
  }

  const route = parseHash(hash, activeLessonIndex);

  return (
    <div className="min-h-screen flex flex-col relative sky-page-bg">
      <SkyClouds />
      <AuroraParticles />

      <div className="relative z-10 flex flex-col min-h-screen">
      <a
        href="#screen"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 tk-btn tk-btn-primary"
      >
        Мазмұнға өту
      </a>

      <Navbar
        user={activeUser}
        pts={progress.pts}
        activePage={route.page}
        isCloudUser={isCloudUser}
        onNavigate={navigate}
        onLogout={handleLogout}
        onGoogleSignIn={() => setShowGoogleGate(true)}
      />

      <main id="screen" tabIndex={-1} className="tk-main flex-1 w-full">
        {route.page === 'home' && (
          <HomePage
            user={activeUser}
            progress={progress}
            isCloudUser={isCloudUser}
            onSwitchLocalProfile={handleSwitchLocalProfile}
            onOpenGoogleLogin={() => setShowGoogleGate(true)}
            onNavigate={navigate}
          />
        )}

        {route.page === 'theory' && (
          <TheorySectionPage
            lessonIndex={route.lessonIndex}
            user={activeUser}
            progress={progress}
            onNavigate={navigate}
            onAward={handleAward}
            onSelfTestComplete={handleSelfTestComplete}
            onSaveCreative={handleSaveCreative}
            onSubmitWork={handleSubmitWork}
          />
        )}

        {route.page === 'l' && (
          <div className="tk-light-surface">
            <LessonWorkspace
              lessonIndex={route.lessonIndex}
              tab={route.tab}
              user={activeUser}
              progress={progress}
              onNavigate={navigate}
              onAward={handleAward}
              onSelfTestComplete={handleSelfTestComplete}
              onSaveCreative={handleSaveCreative}
              onSubmitWork={handleSubmitWork}
            />
          </div>
        )}

        {route.page === 'lab' && (
          <LabSectionPage
            lessonIndex={route.lessonIndex}
            user={activeUser}
            progress={progress}
            onNavigate={navigate}
            onAward={handleAward}
            onSubmitWork={handleSubmitWork}
          />
        )}

        {route.page === 'schemes' && (
          <DiagnosticsTasksPage
            lessonIndex={route.lessonIndex}
            user={activeUser}
            progress={progress}
            onNavigate={navigate}
            onAward={handleAward}
            onSubmitWork={handleSubmitWork}
          />
        )}

        {route.page === 'tests' && (
          <TestsControlPage
            lessonIndex={route.lessonIndex}
            mode={route.mode || 'lesson'}
            user={activeUser}
            progress={progress}
            onNavigate={navigate}
            onAward={handleAward}
            onSelfTestComplete={handleSelfTestComplete}
            onSubmitWork={handleSubmitWork}
          />
        )}

        {route.page === 'library' && (
          <LibraryGlossaryPage
            lessonIndex={route.lessonIndex}
            user={activeUser}
            progress={progress}
            onNavigate={navigate}
          />
        )}

        {route.page === 'teacher' && (
          <TeacherCabinetPage
            user={activeUser}
            onNavigate={navigate}
            onOpenGoogleLogin={() => setShowGoogleGate(true)}
          />
        )}

        {route.page === 'progress' && (
          <ProgressPage
            user={activeUser}
            progress={progress}
            onNavigate={navigate}
            onResetProgress={handleResetProgress}
          />
        )}

        {route.page === 'search' && (
          <SearchCoursePage user={activeUser} onNavigate={navigate} />
        )}

        {route.page === 'guide' && (
          <CourseGuidePage
            lessonIndex={route.lessonIndex}
            user={activeUser}
            progress={progress}
            onNavigate={navigate}
            onNotify={showNotice}
          />
        )}
      </main>

      <footer className="tk-footer no-print">
        <span>
          «DigitalPed Lab: Информатикалық практикум» атты интерактивті мультимедиялық оқыту кешені
        </span>
        <span>
          01140700 Информатика мамандығы бойынша «Информатиканың теориялық негіздері» пәнінен
        </span>
      </footer>

      {notice && (
        <div role="status" aria-live="polite" className="tk-notice">
          {notice}
        </div>
      )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ErrorBoundary>
  );
}
