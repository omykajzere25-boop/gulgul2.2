import {
  Award,
  ClipboardCheck,
  GraduationCap,
  LogIn,
  LogOut,
  Maximize2,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { UserSession } from '../types/curriculum';
import { LanguageSwitcher } from './LanguageSwitcher';

interface NavbarProps {
  user: UserSession;
  pts: number;
  activePage: string;
  isCloudUser: boolean;
  onNavigate: (hash: string) => void;
  onLogout: () => void;
  onGoogleSignIn: () => void;
  overHero?: boolean;
}

export function BrandEmblem() {
  return (
    <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0 drop-shadow-[0_6px_14px_rgba(37,99,235,0.45)]" aria-hidden="true">
      <defs>
        <linearGradient id="brandCubeTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A5F3FC" />
          <stop offset="100%" stopColor="#60A5FA" />
        </linearGradient>
        <linearGradient id="brandCubeLeft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
        <linearGradient id="brandCubeRight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <polygon points="18,3 32,10.5 18,18 4,10.5" fill="url(#brandCubeTop)" />
      <polygon points="4,10.5 18,18 18,33 4,25.5" fill="url(#brandCubeLeft)" />
      <polygon points="32,10.5 18,18 18,33 32,25.5" fill="url(#brandCubeRight)" />
      <polygon points="18,8 26,12.5 18,17 10,12.5" fill="white" fillOpacity="0.45" />
    </svg>
  );
}

const NAV_ITEMS: { key: string; label: string; hash: string; match: string[] }[] = [
  { key: 'home', label: 'Басты бет', hash: '#/home', match: ['home'] },
  {
    key: 'theory',
    label: 'Интерактивті теориялық материал',
    hash: '#/theory',
    match: ['theory', 'l'],
  },
  {
    key: 'lab',
    label: 'Мультимедиялық практикалық тапсырмалар',
    hash: '#/lab',
    match: ['lab'],
  },
  {
    key: 'tests',
    label: 'Интерактивті тесттер және бақылау құралдары',
    hash: '#/tests',
    match: ['tests'],
  },
  {
    key: 'guide',
    label: 'Электрондық әдістемелік ұсынымдар',
    hash: '#/guide',
    match: ['guide'],
  },
  {
    key: 'schemes',
    label: 'Цифрлық диагностикалық және аналитикалық құралдар',
    hash: '#/schemes',
    match: ['schemes', 'tasks'],
  },
  {
    key: 'library',
    label: 'Электрондық кітапхана және ресурстарға сілтемелер',
    hash: '#/library',
    match: ['library', 'lib', 'gl'],
  },
];

export function Navbar({
  user,
  pts,
  activePage,
  isCloudUser,
  onNavigate,
  onLogout,
  onGoogleSignIn,
}: NavbarProps) {
  const isTeacher = user.role === 't';

  const handleFullScreen = () => {
    try {
      if (!document.fullscreenElement) {
        void document.documentElement.requestFullscreen?.();
      } else {
        void document.exitFullscreen?.();
      }
    } catch {
      // Ignore fullscreen denial inside sandboxed iframes
    }
  };

  return (
    <>
      <header className="tk-header no-print">
        <a
          className="tk-brand"
          href="#/home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#/home');
          }}
        >
          <BrandEmblem />
          <span className="max-w-[680px]">
            <span className="block text-[15px] sm:text-[17px] font-extrabold leading-snug text-[#0f1b4d]">
              «DigitalPed Lab: Информатикалық практикум» атты интерактивті мультимедиялық оқыту кешені
            </span>
            <small className="mt-1">
              01140700 Информатика мамандығы бойынша «Информатиканың теориялық негіздері» пәнінен
            </small>
          </span>
        </a>

        <div className="tk-header-tools">
          <button
            type="button"
            className="tk-btn"
            onClick={() => onNavigate('#/search')}
            aria-label="Кешен бойынша іздеу"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>Іздеу</span>
          </button>

          <button
            type="button"
            className="tk-btn"
            onClick={handleFullScreen}
            aria-label="Толық экран"
            title="Толық экран"
          >
            <Maximize2 className="w-4 h-4 shrink-0" />
          </button>

          {isTeacher ? (
            <button
              type="button"
              className={`tk-btn ${activePage === 'teacher' ? 'tk-btn-primary' : ''}`}
              onClick={() => onNavigate('#/teacher')}
              title="Оқушылардың тапсырған жұмыстары, жауаптары мен бағалары"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>Оқытушы журналы</span>
            </button>
          ) : (
            <button
              type="button"
              className={`tk-btn tabular-nums ${activePage === 'progress' ? 'tk-btn-primary' : ''}`}
              onClick={() => onNavigate('#/progress')}
              title="Тапсырған жұмыстар, балл және бағаларым"
            >
              <Award className="w-4 h-4 shrink-0" />
              <span>Бағаларым · {pts} XP</span>
            </button>
          )}

          {isCloudUser ? (
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
                  isTeacher
                    ? 'bg-violet-50 border-violet-200 text-violet-900'
                    : 'bg-sky-50 border-sky-200 text-[#0f1b4d]'
                }`}
                title={user.email || user.name}
              >
                {isTeacher ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                ) : (
                  <GraduationCap className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                )}
                <span className="max-w-[140px] truncate">{user.name}</span>
                <span className="text-[11px] opacity-75">· {user.group}</span>
              </span>

              <button
                type="button"
                className="tk-btn"
                onClick={onLogout}
                aria-label="Шығу"
                title="Google аккаунтынан шығу"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Шығу</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="tk-btn tk-btn-primary"
              onClick={onGoogleSignIn}
              title="Оқушы немесе Оқытушы болып Google аккаунтымен кіру"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>Оқушы / Оқытушы · Кіру</span>
            </button>
          )}

          <LanguageSwitcher />
        </div>
      </header>

      <nav className="tk-nav no-print" aria-label="Кешен бөлімдері">
        {NAV_ITEMS.map((item) => {
          const isActive = item.match.includes(activePage);
          return (
            <a
              key={item.key}
              href={item.hash}
              className={isActive ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.hash);
              }}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </>
  );
}
