import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { UserProgress, UserSession } from '../types/curriculum';
import { ttsManager } from '../utils/ttsPlayer';
import { NormativeLibraryPinnedBlock } from './NormativeLibraryPinnedBlock';

const PAGE_LABELS = {
  kk: {
    eyebrow: 'Нормативтік-құқықтық актілер · Ы. Алтынсарин атындағы ҰБА (2026)',
    title: 'Электрондық кітапхана және ресурстарға сілтемелер',
    teacherRole: 'Оқытушы',
    studentRole: 'Профиль',
    searchPlaceholder: 'Заң, бұйрық, сынып немесе оқу мақсаты бойынша іздеу…',
    clearSearch: 'Тазарту',
    backHome: 'Басты бетке оралу →',
  },
  ru: {
    eyebrow: 'Нормативно-правовые акты · НАО им. Ы. Алтынсарина (2026)',
    title: 'Электронная библиотека и ссылки на ресурсы',
    teacherRole: 'Преподаватель',
    studentRole: 'Профиль',
    searchPlaceholder: 'Поиск по законам, приказам, классам и целям обучения…',
    clearSearch: 'Очистить',
    backHome: 'Вернуться на главную →',
  },
  en: {
    eyebrow: 'Normative Legal Acts · Altynsarin National Academy of Education (2026)',
    title: 'Electronic Library & Resource Links',
    teacherRole: 'Instructor',
    studentRole: 'Profile',
    searchPlaceholder: 'Search by laws, decrees, grade, or learning objectives…',
    clearSearch: 'Clear',
    backHome: 'Back to Home →',
  },
} as const;

export function LibraryResourcesPage({
  user,
  onNavigate,
}: {
  lessonIndex: number;
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
}) {
  const { lang } = useLanguage();
  const labels = PAGE_LABELS[lang];
  const [filter, setFilter] = useState('');

  useEffect(() => {
    return () => {
      ttsManager.stop();
    };
  }, []);

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <div className="tk-screen-title">
          <div>
            <div className="tk-eyebrow">{labels.eyebrow}</div>
            <h1 className="tk-h1 !mb-2">{labels.title}</h1>
          </div>
          <span className="tk-chip">
            {user.role === 't' ? labels.teacherRole : labels.studentRole}:{' '}
            {user.group || user.name}
          </span>
        </div>
      </div>

      {/* Main Container: Only teacher-provided normative acts & 2026 Altynsarin methodical guides */}
      <article className="tk-card !rounded-[20px] !p-6 sm:!p-9 min-w-0 space-y-6">
        {/* Quick search bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#526291] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={labels.searchPlaceholder}
              className="tk-input w-full !pl-10"
            />
          </div>
          {filter.trim() && (
            <button
              type="button"
              onClick={() => setFilter('')}
              className="tk-btn whitespace-nowrap shrink-0"
            >
              {labels.clearSearch}
            </button>
          )}
        </div>

        <NormativeLibraryPinnedBlock
          searchQuery={filter}
          onResetSearch={() => setFilter('')}
        />

        {/* Bottom bar */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-5 border-t border-blue-100">
          <button
            type="button"
            className="tk-btn tk-btn-primary"
            onClick={() => onNavigate('#/home')}
          >
            {labels.backHome}
          </button>
        </div>
      </article>
    </div>
  );
}
