import { useEffect, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { ttsManager, useKazakhSpeech } from '../utils/ttsPlayer';

interface VideoSlide {
  id: string;
  timeRange: string;
  title: string;
  subtitle: string;
  lines: string[];
}

const VIDEO_SLIDES: VideoSlide[] = [
  {
    id: 'lib-vid-1',
    timeRange: '0:00 – 0:15',
    title: 'Алдымен — деректер',
    subtitle: 'Нені зерттейміз және не үшін?',
    lines: [
      'Мәселенің шартын, мақсатын және кіріс деректерді нақтылаңыз.',
      'Қолданылатын формат, өлшем бірлік және шектеулерді тексеріңіз.',
      'Жетіспейтін мәліметтерді міндетті түрде сұратыңыз.',
    ],
  },
  {
    id: 'lib-vid-2',
    timeRange: '0:15 – 0:30',
    title: 'Ақпараттық қауіпсіздік',
    subtitle: 'Құпиялылық, тұтастық, қолжетімділік',
    lines: [
      'Күшті құпиясөз, екіфакторлы аутентификация және сақтық көшірме.',
      'Күмәнді сілтемелер мен фишинг хабарламаларын тексермей ашпаңыз.',
      'Деректерді өңдеуде заңдылық пен этиканы сақтаңыз.',
    ],
  },
  {
    id: 'lib-vid-3',
    timeRange: '0:30 – 0:45',
    title: 'Бұлтты және медиа технологиялар',
    subtitle: 'Бірлескен жұмыс пен сапалы контент',
    lines: [
      'Құжаттарды бұлтта сақтау нұсқаларды бақылауды жеңілдетеді.',
      'Бейне мен графикада авторлық құқықты сақтаңыз.',
      'Қолжетімділік құқықтарын (оқу, өңдеу) дұрыс баптаңыз.',
    ],
  },
  {
    id: 'lib-vid-4',
    timeRange: '0:45 – 1:00',
    title: '3D модельдеу және дизайн',
    subtitle: 'Көрнекілік пен пайдаланушы тәжірибесі',
    lines: [
      'Модель жасамас бұрын пропорция мен құрылымды жоспарлаңыз.',
      'Контраст, қаріп және бос орын — оқуды жеңілдететін басты құралдар.',
      'Интерактивті нысандарда пайдаланушыға түсінікті бағдар беріңіз.',
    ],
  },
  {
    id: 'lib-vid-5',
    timeRange: '1:00 – 1:15',
    title: 'Алгоритм және бағдарламалау',
    subtitle: 'Қадамдық логика және тестілеу',
    lines: [
      'Күрделі есепті шағын әрі түсінікті функцияларға бөліңіз.',
      'Шарттар мен циклдерді шеткі мәндерде тексеріп шығыңыз.',
      'Қатені тапқанда алдымен себебін анықтап, содан кейін түзетіңіз.',
    ],
  },
  {
    id: 'lib-vid-6',
    timeRange: '1:15 – 1:30',
    title: 'Желі және IT жоба',
    subtitle: 'Нәтижені қорғау және рефлексия',
    lines: [
      'Клиент, маршрутизатор, брандмауэр және сервер қызметін ажыратыңыз.',
      'Жобаны тестілеуден өткізіп, пайдаланушы пікірін ескеріңіз.',
      'Қорытындыда не үйренгеніңізді және келесі қадамыңызды белгілеңіз.',
    ],
  },
];

const TOTAL_SECONDS = 90;
const SLIDE_DURATION = 15;

function formatTime(sec: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_SECONDS, Math.floor(sec)));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function LibraryVideoSection({ onOpenGuide }: { onOpenGuide: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const speech = useKazakhSpeech();

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev >= TOTAL_SECONDS) {
          setPlaying(false);
          return TOTAL_SECONDS;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    return () => {
      ttsManager.stop();
    };
  }, []);

  const slideIdx = Math.min(
    VIDEO_SLIDES.length - 1,
    Math.floor(Math.max(0, elapsed - (elapsed === TOTAL_SECONDS ? 1 : 0)) / SLIDE_DURATION)
  );
  const slide = VIDEO_SLIDES[slideIdx];
  const isSpeakingSlide =
    speech.activeId === slide.id &&
    (speech.status === 'playing' || speech.status === 'loading');

  const handleTogglePlay = () => {
    if (elapsed >= TOTAL_SECONDS) {
      setElapsed(0);
      setPlaying(true);
    } else {
      setPlaying((v) => !v);
    }
  };

  const handleSpeakSlide = () => {
    if (isSpeakingSlide) {
      ttsManager.stop();
      return;
    }
    const text = `${slide.title}. ${slide.subtitle}. ${slide.lines.join(' ')}`;
    void speech.playSingle({ id: slide.id, label: slide.title, text });
  };

  return (
    <div className="space-y-6">
      <div className="tk-two">
        {/* Left Card: 90-second Educational Video */}
        <section className="tk-card !rounded-[20px] flex flex-col gap-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f1b4d]">
            Оқу бейнесі · 90 секунд
          </h2>

          <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#0b1726] via-[#0e2038] to-[#081321] text-white border border-slate-700/60 shadow-lg flex flex-col">
            {/* Visual slide area */}
            <div className="p-6 sm:p-7 min-h-[245px] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-cyan-300">
                  INFORMATIKA · ОҚУ БЕЙНЕСІ
                </span>
                <button
                  type="button"
                  onClick={handleSpeakSlide}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                    isSpeakingSlide
                      ? 'bg-cyan-400 text-[#0b1726]'
                      : 'bg-white/10 text-cyan-200 hover:bg-white/20'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isSpeakingSlide ? 'Тоқтату' : 'Дыбыстау'}</span>
                </button>
              </div>

              <div className="my-4">
                <h3 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-white leading-tight">
                  {slide.title}
                </h3>
                <p className="text-sm text-cyan-200/85 mt-1">{slide.subtitle}</p>

                <ul className="mt-4 space-y-2 text-sm text-slate-200/95 leading-relaxed">
                  {slide.lines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>

              <div className="text-[11px] text-slate-400 font-mono">
                {slideIdx + 1} / {VIDEO_SLIDES.length} · Оқу мақсатындағы шартты сызба
              </div>
            </div>

            {/* Video control bar */}
            <div className="px-4 py-3 bg-black/35 border-t border-white/10 flex items-center gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={playing ? 'Кідірту' : 'Ойнату'}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 grid place-items-center text-white cursor-pointer shrink-0"
              >
                {playing ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5" />
                )}
              </button>

              <span className="text-xs font-mono text-slate-200 tabular-nums shrink-0">
                {formatTime(elapsed)} / 1:30
              </span>

              <input
                type="range"
                min={0}
                max={TOTAL_SECONDS}
                value={elapsed}
                aria-label="Бейне уақыты"
                onChange={(e) => setElapsed(Number(e.target.value))}
                className="flex-1 accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#526291] leading-relaxed">
            Экрандағы мәтіні бар авторлық иллюстрациялық бейне. Апробация жазбасы емес.
          </p>

          <details className="border-t border-blue-100 pt-3">
            <summary className="cursor-pointer font-bold text-[#0284c7] text-sm">
              Бейне мазмұны
            </summary>
            <div className="mt-3 space-y-1.5">
              {VIDEO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setElapsed(idx * SLIDE_DURATION);
                    setPlaying(true);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    slideIdx === idx
                      ? 'bg-blue-50 text-[#0f1b4d] font-bold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>
                    {idx + 1}. {s.title}
                  </span>
                  <span className="font-mono text-xs text-[#526291] shrink-0">
                    {s.timeRange}
                  </span>
                </button>
              ))}
            </div>
          </details>
        </section>

        {/* Right Card: Teacher Materials */}
        <section className="tk-card !rounded-[20px] flex flex-col justify-start gap-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f1b4d]">
            Оқытушы материалдары
          </h2>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            Толық әзірлеме: түсіндірме жазба, сценарий, тапсырма карточкалары, жауаптар,
            бағалау рубрикалары, апробация нысандары және бейнетұсаукесер сценарийі.
          </p>

          <div className="flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={onOpenGuide}
              className="px-5 py-3 rounded-xl bg-[#f5b041] hover:bg-[#e59f30] text-[#3d2502] font-extrabold text-sm shadow-xs transition-colors cursor-pointer"
            >
              Әдістемелік нұсқаулықты ашу PDF
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="text-sm font-bold text-[#0284c7] underline underline-offset-4 hover:text-blue-800 cursor-pointer bg-transparent border-0 p-0 text-left"
            >
              Жеке бағалау критерийлері мен бланкілері PDF
            </button>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed mt-1">
            Интернетсіз жұмыс істеу үшін жүктелген жиынтықты пайдаланыңыз. Сыртқы
            дереккөздер желіге қосылғанда ашылады.
          </p>

          <div>
            <button
              type="button"
              onClick={onOpenGuide}
              className="text-sm font-bold text-[#0284c7] hover:text-blue-800 cursor-pointer bg-transparent border-0 p-0"
            >
              Электрондық нұсқаулыққа өту →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
