export type AppLang = 'kk' | 'ru' | 'en';

export interface LangMeta {
  code: AppLang;
  shortLabel: string;
  label: string;
  nativeLabel: string;
  htmlLang: string;
  title: string;
  description: string;
}

export const SUPPORTED_LANGS: LangMeta[] = [
  {
    code: 'kk',
    shortLabel: 'ҚАЗ',
    label: 'Қазақша',
    nativeLabel: 'Қазақ тілі',
    htmlLang: 'kk',
    title: 'INFORMATIKA — Цифрлық білім платформасы',
    description:
      'Информатика пәні бойынша интерактивті цифрлық білім платформасы: теория, виртуалды зертханалар, тапсырмалар және өзін-өзі тексеру.',
  },
  {
    code: 'ru',
    shortLabel: 'РУС',
    label: 'Русский',
    nativeLabel: 'Русский язык',
    htmlLang: 'ru',
    title: 'INFORMATIKA — Цифровая образовательная платформа',
    description:
      'Интерактивная цифровая образовательная платформа по информатике: теория, виртуальные лаборатории, задания и самопроверка.',
  },
  {
    code: 'en',
    shortLabel: 'ENG',
    label: 'English',
    nativeLabel: 'English',
    htmlLang: 'en',
    title: 'INFORMATIKA — Digital Learning Platform',
    description:
      'Interactive digital learning platform for computer science: theory, virtual labs, practical tasks, and self-assessment.',
  },
];

export const STATIC_DICT: Record<string, { ru: string; en: string }> = {
  // Brand & Header
  '«DigitalPed Lab: Информатикалық практикум» атты интерактивті мультимедиялық оқыту кешені': {
    ru: 'Интерактивный мультимедийный учебный комплекс «DigitalPed Lab: Практикум по информатике»',
    en: 'Interactive Multimedia Learning Complex "DigitalPed Lab: Informatics Practicum"',
  },
  '01140700 Информатика мамандығы бойынша «Информатиканың теориялық негіздері» пәнінен': {
    ru: 'По дисциплине «Теоретические основы информатики» для специальности 01140700 «Информатика»',
    en: 'For the course "Theoretical Foundations of Informatics", major 01140700 Informatics',
  },
  'Іздеу': { ru: 'Поиск', en: 'Search' },
  'Кешен бойынша іздеу': { ru: 'Поиск по комплексу', en: 'Search the platform' },
  'Толық экран': { ru: 'Полный экран', en: 'Full screen' },
  'Оқытушы журналы': { ru: 'Журнал преподавателя', en: 'Teacher Journal' },
  'Оқушылардың тапсырған жұмыстары, жауаптары мен бағалары': {
    ru: 'Сданные работы, ответы и оценки учащихся',
    en: 'Submitted student work, answers, and grades',
  },
  'Тапсырған жұмыстар, балл және бағаларым': {
    ru: 'Сданные работы, баллы и мои оценки',
    en: 'Submitted work, points, and my grades',
  },
  'Шығу': { ru: 'Выйти', en: 'Sign out' },
  'Google аккаунтынан шығу': { ru: 'Выйти из аккаунта Google', en: 'Sign out of Google account' },
  'Оқушы / Оқытушы · Кіру': { ru: 'Ученик / Преподаватель · Войти', en: 'Student / Teacher · Sign in' },
  'Оқушы немесе Оқытушы болып Google аккаунтымен кіру': {
    ru: 'Войти через Google как ученик или преподаватель',
    en: 'Sign in with Google as a student or teacher',
  },
  'Кешен бөлімдері': { ru: 'Разделы комплекса', en: 'Platform sections' },
  'Мазмұнға өту': { ru: 'Перейти к содержимому', en: 'Skip to content' },
  '← Артқа қайту': { ru: '← Назад', en: '← Go back' },
  'Тіл': { ru: 'Язык', en: 'Language' },
  'Тілді таңдау': { ru: 'Выбрать язык', en: 'Select language' },

  // Navigation items
  'Басты бет': { ru: 'Главная', en: 'Home' },
  'Интерактивті теориялық материал': {
    ru: 'Интерактивный теоретический материал',
    en: 'Interactive Theory',
  },
  'Мультимедиялық практикалық тапсырмалар': {
    ru: 'Мультимедийные практические задания',
    en: 'Multimedia Practical Tasks',
  },
  'Интерактивті тесттер және бақылау құралдары': {
    ru: 'Интерактивные тесты и средства контроля',
    en: 'Interactive Tests & Control',
  },
  'Электрондық әдістемелік ұсынымдар': {
    ru: 'Электронные методические рекомендации',
    en: 'Methodological Guidelines',
  },
  'Цифрлық диагностикалық және аналитикалық құралдар': {
    ru: 'Цифровые диагностические и аналитические инструменты',
    en: 'Digital Diagnostics & Analytics',
  },
  'Электрондық кітапхана және ресурстарға сілтемелер': {
    ru: 'Электронная библиотека и ссылки на ресурсы',
    en: 'E-Library & Resources',
  },

  // Home Page
  'ОҚУ · ТӘЖІРИБЕ · ӨЗІН-ӨЗІ ТЕКСЕРУ': {
    ru: 'ОБУЧЕНИЕ · ПРАКТИКА · САМОПРОВЕРКА',
    en: 'LEARN · PRACTICE · SELF-CHECK',
  },
  'Кіріспе диагностикадан бастау': {
    ru: 'Начать с входной диагностики',
    en: 'Start with diagnostic test',
  },
  'Оқуды жалғастыру →': { ru: 'Продолжить обучение →', en: 'Continue learning →' },
  'Теорияны ашу →': { ru: 'Открыть теорию →', en: 'Open theory →' },
  'Практикумды ашу →': { ru: 'Открыть практикум →', en: 'Open practicum →' },
  '5 интерактивті ойын': { ru: '5 интерактивных игр', en: '5 interactive games' },
  'Сіздің оқу профиліңіз': { ru: 'Ваш учебный профиль', en: 'Your learning profile' },
  'Сіз оқытушы режимінде Google аккаунтымен кірдіңіз.': {
    ru: 'Вы вошли в режиме преподавателя через аккаунт Google.',
    en: 'You are signed in as a teacher via Google.',
  },
  'Google аккаунтымен байланған — барлық нәтиже бұлтта сақталады.': {
    ru: 'Привязано к аккаунту Google — все результаты сохраняются в облаке.',
    en: 'Linked to Google — all progress is saved in the cloud.',
  },
  'Google аккаунтсыз кіру белсенді. Оқу кодын (мысалы, О01) енгізіңіз — деректер осы браузерде сақталады.': {
    ru: 'Активен вход без аккаунта Google. Введите учебный код (например, О01) — данные сохраняются в этом браузере.',
    en: 'Local mode active without Google sign-in. Enter a study code (e.g. О01) — data is saved in this browser.',
  },
  'Мысалы: О01': { ru: 'Например: О01', en: 'Example: О01' },
  'Оқу профилінің коды': { ru: 'Код учебного профиля', en: 'Study profile code' },
  'Ашу': { ru: 'Открыть', en: 'Open' },
  'Рөлі:': { ru: 'Роль:', en: 'Role:' },
  'Оқытушы': { ru: 'Преподаватель', en: 'Teacher' },
  'Оқушы': { ru: 'Ученик', en: 'Student' },
  'Аты-жөні:': { ru: 'ФИО:', en: 'Full name:' },
  'Тобы:': { ru: 'Группа:', en: 'Group:' },
  'Режим:': { ru: 'Режим:', en: 'Mode:' },
  'Google бұлттық': { ru: 'Google Облако', en: 'Google Cloud' },
  'Жергілікті профиль': { ru: 'Локальный профиль', en: 'Local profile' },
  'Деңгей / XP:': { ru: 'Уровень / XP:', en: 'Level / XP:' },
  'Курс прогресі': { ru: 'Прогресс курса', en: 'Course progress' },
  'Оқытушы кабинеті · Жұмыстар мен бағалар →': {
    ru: 'Кабинет преподавателя · Работы и оценки →',
    en: 'Teacher Cabinet · Submissions & Grades →',
  },
  'Тапсырған жұмыстар мен бағаларым →': {
    ru: 'Сданные работы и мои оценки →',
    en: 'Submitted work & my grades →',
  },
  'Тесттер': { ru: 'Тесты', en: 'Tests' },
  'Оқушы / Оқытушы · Google': { ru: 'Ученик / Преподаватель · Google', en: 'Student / Teacher · Google' },
  'Оқу жолы.': { ru: 'Учебный путь.', en: 'Learning path.' },
  '6 бөлім.': { ru: '6 разделов.', en: '6 sections.' },
  'Интерактивті теория, практикалық тапсырмалар, тесттер, әдістемелік ұсынымдар, диагностика және электрондық кітапхана жүйелі түрде құрылымдалған.': {
    ru: 'Интерактивная теория, практические задания, тесты, методические рекомендации, диагностика и электронная библиотека системно структурированы.',
    en: 'Interactive theory, practical tasks, tests, methodological guides, diagnostics, and the e-library are structured step by step.',
  },
  '1. Интерактивті теориялық материал': {
    ru: '1. Интерактивный теоретический материал',
    en: '1. Interactive Theory Material',
  },
  '2. Мультимедиялық практикалық тапсырмалар': {
    ru: '2. Мультимедийные практические задания',
    en: '2. Multimedia Practical Tasks',
  },
  'Виртуалды зертхана, симуляторлар және тренажерлер': {
    ru: 'Виртуальная лаборатория, симуляторы и тренажёры',
    en: 'Virtual lab, simulators, and interactive trainers',
  },
  '3. Интерактивті тесттер және бақылау құралдары': {
    ru: '3. Интерактивные тесты и средства контроля',
    en: '3. Interactive Tests & Assessment',
  },
  '4. Электрондық әдістемелік ұсынымдар': {
    ru: '4. Электронные методические рекомендации',
    en: '4. Methodological Guidelines',
  },
  'Оқытушы мен білім алушы нұсқаулықтары, чек-парақтар': {
    ru: 'Инструкции для преподавателя и студента, чек-листы',
    en: 'Guides for teachers and students, checklists',
  },
  '5. Цифрлық диагностикалық және аналитикалық құралдар': {
    ru: '5. Цифровые диагностические и аналитические инструменты',
    en: '5. Digital Diagnostics & Analytics',
  },
  '3D бөлшектеу/құрастыру, электр/гидравликалық сұлбалар, сенсорлар': {
    ru: '3D-сборка/разборка, схемы, сенсоры и диагностика',
    en: '3D assembly/inspection, schematics, sensors & faults',
  },
  '6. Электрондық кітапхана және ресурстарға сілтемелер': {
    ru: '6. Электронная библиотека и ресурсы',
    en: '6. E-Library & Resource Links',
  },
  'Стандарттар, нұсқаулықтар, бейне және өндірушілер базасы': {
    ru: 'Стандарты, руководства, видео и база производителей',
    en: 'Standards, manuals, videos, and vendor database',
  },
  'Он модуль.': { ru: 'Десять модулей.', en: 'Ten modules.' },
  'Қауіпсіздіктен желіге дейін.': {
    ru: 'От безопасности до сетей.',
    en: 'From safety to networking.',
  },
  'Барлық 30 сабақ →': { ru: 'Все 30 уроков →', en: 'All 30 lessons →' },
  'Нені түсіндіре аласыз': { ru: 'Чему вы научитесь', en: 'What you will master' },
  'Цифрлық қауіпсіздік, жасанды интеллект және Қазақстандағы цифрландыру негіздерін.': {
    ru: 'Основы цифровой безопасности, искусственного интеллекта и цифровизации в Казахстане.',
    en: 'Foundations of digital safety, artificial intelligence, and digitalization in Kazakhstan.',
  },
  'Бұлтты технологиялармен, медиа және 3D модельдеу құралдарымен жұмыс істеуді.': {
    ru: 'Работу с облачными технологиями, медиаконтентом и инструментами 3D-моделирования.',
    en: 'Working with cloud services, multimedia editing, and 3D modeling tools.',
  },
  'Алгоритмдеу, Python, Scratch блоктары және кодтағы қателерді жөндеуді.': {
    ru: 'Алгоритмизацию, Python, блоки Scratch и отладку ошибок в коде.',
    en: 'Algorithms, Python, Scratch blocks, and code debugging.',
  },
  'IT стартап жобалау және компьютерлік желілердің жұмыс принципін.': {
    ru: 'Проектирование IT-стартапов и принципы работы компьютерных сетей.',
    en: 'IT startup planning and how computer networks operate.',
  },
  'Тәжірибелік бағыт': { ru: 'Практическая направленность', en: 'Practical focus' },
  'Платформадағы барлық 30 сабақ толық дәріспен, қазақша дыбыстаумен, виртуалды зертханамен, 5 түрлі тапсырмамен және 10 сұрақтық тексерумен қамтылған.': {
    ru: 'Все 30 уроков на платформе включают полную лекцию, озвучку, виртуальную лабораторию, 5 видов заданий и тест из 10 вопросов.',
    en: 'All 30 lessons include full lectures, audio narration, virtual labs, 5 task types, and a 10-question assessment.',
  },
  'Интерактивті 3D модельдеу мен зертханалар браузерде тікелей жұмыс істейді. Оқу прогресі жергілікті профильде (немесе қаласаңыз Google аккаунтымен бұлтта) сақталады.': {
    ru: 'Интерактивное 3D-моделирование и лаборатории работают прямо в браузере. Прогресс сохраняется локально или в облаке Google.',
    en: 'Interactive 3D models and labs run directly in the browser. Progress saves locally or in the Google cloud.',
  },
  'Сабақты қалай өткізуге болады →': {
    ru: 'Как проводить занятие →',
    en: 'How to conduct a lesson →',
  },

  // 10 Modules
  'Денсаулық және қауіпсіздік': { ru: 'Здоровье и безопасность', en: 'Health and Safety' },
  'Ақпараттық процестер мен жүйелер': {
    ru: 'Информационные процессы и системы',
    en: 'Information Processes & Systems',
  },
  'Ақпараттық процестер мен жүйелер. Қазақстандағы цифрландыру': {
    ru: 'Информационные процессы и системы. Цифровизация в Казахстане',
    en: 'Information Processes & Systems. Digitalization in Kazakhstan',
  },
  'Ақпараттық объектілерді құру және түрлендіру': {
    ru: 'Создание и преобразование информационных объектов',
    en: 'Creating & Transforming Digital Objects',
  },
  'Ақпараттық объектілерді құру және түрлендіру. Бұлтты технологиялар': {
    ru: 'Создание и преобразование информационных объектов. Облачные технологии',
    en: 'Creating & Transforming Digital Objects. Cloud Technologies',
  },
  'Бейне контентті жасау': { ru: 'Создание видеоконтента', en: 'Video Content Creation' },
  '3D модельдеу': { ru: '3D-моделирование', en: '3D Modeling' },
  'Білім берудегі дизайн': { ru: 'Дизайн в образовании', en: 'Design in Education' },
  'Алгоритмдеу және бағдарламалау': {
    ru: 'Алгоритмизация и программирование',
    en: 'Algorithms & Programming',
  },
  'Қосымшаларды әзірлеу': { ru: 'Разработка приложений', en: 'App Development' },
  'IT Startup': { ru: 'IT Startup', en: 'IT Startup' },
  'Компьютерлік желілер': { ru: 'Компьютерные сети', en: 'Computer Networks' },

  // Levels & Grades
  'Жаңадан бастаушы': { ru: 'Новичок', en: 'Beginner' },
  'Үйренуші': { ru: 'Ученик', en: 'Learner' },
  'Білгір': { ru: 'Знаток', en: 'Practitioner' },
  'Сарапшы': { ru: 'Эксперт', en: 'Expert' },
  'Шебер': { ru: 'Мастер', en: 'Master' },
  '5 (Өте жақсы)': { ru: '5 (Отлично)', en: '5 (Excellent)' },
  '4 (Жақсы)': { ru: '4 (Хорошо)', en: '4 (Good)' },
  '3 (Қанағаттанарлық)': { ru: '3 (Удовлетворительно)', en: '3 (Satisfactory)' },
  '2 (Қайта пысықтау)': { ru: '2 (Повторить)', en: '2 (Needs review)' },

  // Common UI controls
  'Сақтау': { ru: 'Сохранить', en: 'Save' },
  'Тексеру': { ru: 'Проверить', en: 'Check' },
  'Тазалау': { ru: 'Очистить', en: 'Clear' },
  'Қайталау': { ru: 'Повторить', en: 'Retry' },
  'Қалпына келтіру': { ru: 'Сбросить', en: 'Reset' },
  'Жабу': { ru: 'Закрыть', en: 'Close' },
  'Келесі': { ru: 'Далее', en: 'Next' },
  'Алдыңғы': { ru: 'Назад', en: 'Previous' },
  'Бастау': { ru: 'Начать', en: 'Start' },
  'Дайын': { ru: 'Готово', en: 'Done' },
  'Өтті': { ru: 'Пройдено', en: 'Passed' },
  'Қайталау қажет': { ru: 'Нужно повторить', en: 'Needs retry' },
  'Меңгерілді': { ru: 'Освоено', en: 'Mastered' },
  'Барлығы': { ru: 'Все', en: 'All' },
  '1-деңгей': { ru: 'Уровень 1', en: 'Level 1' },
  '2-деңгей': { ru: 'Уровень 2', en: 'Level 2' },
  '3-деңгей': { ru: 'Уровень 3', en: 'Level 3' },
  'Жауап оқытушыға жіберілді': { ru: 'Ответ отправлен преподавателю', en: 'Answer sent to teacher' },
  'Жергілікті профильге ауысты.': { ru: 'Переключено на локальный профиль.', en: 'Switched to local profile.' },
  'Оқу прогресі тазаланды.': { ru: 'Учебный прогресс очищен.', en: 'Learning progress cleared.' },
  'Жергілікті прогресс тазаланды.': { ru: 'Локальный прогресс очищен.', en: 'Local progress cleared.' },
  'Сабақ меңгерілді! (+50 XP)': { ru: 'Урок освоен! (+50 XP)', en: 'Lesson mastered! (+50 XP)' },
  'Оқушы немесе Оқытушы ретінде Google аккаунт + Аты-жөні, тобы арқылы кіру.': {
    ru: 'Вход через Google аккаунт + ФИО и группа (ученик или преподаватель).',
    en: 'Sign in with Google + Full Name and Group as a student or teacher.',
  },
  'Модульді таңдау': { ru: 'Выбор модуля', en: 'Select module' },
  'Сабақты таңдау': { ru: 'Выбор урока', en: 'Select lesson' },
  'Теория': { ru: 'Теория', en: 'Theory' },
  'Практика': { ru: 'Практика', en: 'Practice' },
  'Глоссарий': { ru: 'Глоссарий', en: 'Glossary' },
  'Дәріс мәтіні': { ru: 'Текст лекции', en: 'Lecture text' },
  'Аудиодәріс': { ru: 'Аудиолекция', en: 'Audio lecture' },
  'Симулятор': { ru: 'Симулятор', en: 'Simulator' },
  'Тренажер': { ru: 'Тренажёр', en: 'Trainer' },
  'Кейстер': { ru: 'Кейсы', en: 'Cases' },
  'Нәтиже': { ru: 'Результат', en: 'Result' },
  'Балл': { ru: 'Балл', en: 'Score' },
  'Сұрақ': { ru: 'Вопрос', en: 'Question' },
  'Жауап': { ru: 'Ответ', en: 'Answer' },

  // Section sidebars & workspace headings
  '1. Электрондық дәрістер, бейне/аудио материалдар': {
    ru: '1. Электронные лекции, видео/аудио материалы',
    en: '1. Digital lectures, video/audio materials',
  },
  '2. 3D-модельдер және схемалар': {
    ru: '2. 3D-модели и схемы',
    en: '2. 3D models and diagrams',
  },
  '3. Кірістірілген кеңестер және глоссарий': {
    ru: '3. Встроенные подсказки и глоссарий',
    en: '3. Built-in tips and glossary',
  },
  '1. Қадамдық нұсқаулармен виртуалды зертханалық жұмыс': {
    ru: '1. Виртуальная лабораторная работа с пошаговыми инструкциями',
    en: '1. Virtual lab work with step-by-step instructions',
  },
  '2. Техникамен, жабдықпен немесе өндірістік процестермен жұмыс істеу симуляторлары': {
    ru: '2. Симуляторы работы с техникой, оборудованием и процессами',
    en: '2. Simulators for equipment and technical workflows',
  },
  '3. Кәсіби дағдыларды пысықтауға арналған тренажерлер': {
    ru: '3. Тренажёры для отработки профессиональных навыков',
    en: '3. Trainers for practicing professional skills',
  },
  'Зертханалық нұсқаулық және қадамдар': {
    ru: 'Лабораторная инструкция и шаги',
    en: 'Lab guide and steps',
  },
  'Тренажер режимі мен бағалау': {
    ru: 'Режим тренажёра и оценивание',
    en: 'Trainer mode and grading',
  },
  'Python ортасы симуляторы': { ru: 'Симулятор среды Python', en: 'Python environment simulator' },
  'Scratch визуалды үдеріс симуляторы': { ru: 'Визуальный симулятор Scratch', en: 'Scratch visual simulator' },
  'Код пен логиканы жөндеу (Debug)': { ru: 'Отладка кода и логики (Debug)', en: 'Code & logic debugging (Debug)' },
  '3D жабдық/модель құрастыру симуляторы': { ru: 'Симулятор сборки 3D-моделей', en: '3D model assembly simulator' },
  'Флеш-карталар тренажері': { ru: 'Тренажёр флеш-карточек', en: 'Flashcard trainer' },
  'Жұп табу (Сәйкестендіру) · +20 XP': { ru: 'Найди пару (Сопоставление) · +20 XP', en: 'Match pairs · +20 XP' },
  'Блиц-баптау тексерісі · +20 XP': { ru: 'Блиц-проверка · +20 XP', en: 'Blitz check · +20 XP' },
  '1. Әр түрлі қиындық деңгейлеріндегі тест тапсырмалары': {
    ru: '1. Тестовые задания разных уровней сложности',
    en: '1. Multi-level test questions',
  },
  '2. Тәжірибеге бағытталған кейстер мен ситуациялық тапсырмалар': {
    ru: '2. Практико-ориентированные кейсы и ситуационные задачи',
    en: '2. Practical cases and situational tasks',
  },
  '3. Нәтижелерді автоматты түрде тексеру және білім алушылармен кері байланыс': {
    ru: '3. Автоматическая проверка результатов и обратная связь',
    en: '3. Auto-grading results and learner feedback',
  },
  'Бақылау режимі мен деңгейі': { ru: 'Режим и уровень контроля', en: 'Assessment mode & level' },
  'Кейстерді талдау панелі': { ru: 'Панель разбора кейсов', en: 'Case analysis panel' },
  'Кері байланыс және бағыт': { ru: 'Обратная связь и навигация', en: 'Feedback and guidance' },
  '1. Оқытушыға арналған нұсқаулық (сабақ өткізу, бағалау, бақылау әдістемесі)': {
    ru: '1. Руководство для преподавателя (методика проведения и оценивания)',
    en: '1. Teacher guide (delivery, assessment, and control methodology)',
  },
  '2. Білім алушыға арналған нұсқаулық (іс-қимыл алгоритмдері, ұсыныстар, талаптар)': {
    ru: '2. Руководство для обучающегося (алгоритмы действий, рекомендации, требования)',
    en: '2. Student guide (step-by-step workflows, tips, and requirements)',
  },
  '3. Құзыреттерді бағалау критерийлері және тапсырмаларды орындау чек-парақтары': {
    ru: '3. Критерии оценивания компетенций и чек-листы выполнения заданий',
    en: '3. Competency assessment criteria and task checklists',
  },
  'Оқытушы панелі және экспорт': { ru: 'Панель преподавателя и экспорт', en: 'Teacher panel & export' },
  'Талаптар мен сақтау кеңесі': { ru: 'Требования и советы по сохранению', en: 'Requirements & saving tips' },
  '1. Анықтамалық материалдар, стандарттар, техниканы пайдалану жөніндегі нұсқаулықтар': {
    ru: '1. Справочные материалы, стандарты и руководства по эксплуатации',
    en: '1. Reference materials, standards, and operating manuals',
  },
  '2. Бейне материалдар, цифрлық нұсқаулықтар, өндірушілердің мәліметтер базасы': {
    ru: '2. Видеоматериалы, цифровые руководства и база данных производителей',
    en: '2. Video materials, digital guides, and vendor databases',
  },
  'Кітапхана сүзгісі мен іздеу': { ru: 'Фильтр и поиск в библиотеке', en: 'Library filter & search' },
  'Сценарийді таңдаңыз:': { ru: 'Выберите сценарий:', en: 'Select a scenario:' },
  'Дұрыс түзету жолын таңдаңыз:': { ru: 'Выберите правильный способ исправления:', en: 'Choose the correct fix:' },
  'Студент көретін көрініс': { ru: 'Что видит студент', en: 'What the student sees' },
  'Түзетуді қолдану (+15 XP)': { ru: 'Применить исправление (+15 XP)', en: 'Apply fix (+15 XP)' },
  '✔ Түзетілді': { ru: '✔ Исправлено', en: '✔ Fixed' },

  // All 30 Lesson Titles
  'Жұмыс орнының эргономикасы және қауіпсіздік. Ақпараттық қауіпсіздік.': {
    ru: 'Эргономика рабочего места и безопасность. Информационная безопасность.',
    en: 'Workplace Ergonomics and Safety. Information Security.',
  },
  'Киберқауіпсіздік және кибермәдениет.': {
    ru: 'Кибербезопасность и киберкультура.',
    en: 'Cybersecurity and Cyberculture.',
  },
  'Жасанды интеллект негіздері. Білім берудегі жасанды интеллекттің болашағы.': {
    ru: 'Основы искусственного интеллекта. Будущее ИИ в образовании.',
    en: 'Foundations of Artificial Intelligence. The Future of AI in Education.',
  },
  'Заманауи цифрлық технологиялар. Blockchain технологиясы.': {
    ru: 'Современные цифровые технологии. Технология Blockchain.',
    en: 'Modern Digital Technologies. Blockchain Technology.',
  },
  'Қазақстандағы цифрландыру процесінің заманауи үрдістері. Электрондық үкімет.': {
    ru: 'Современные тенденции цифровизации в Казахстане. Электронное правительство.',
    en: 'Modern Digitalization Trends in Kazakhstan. E-Government.',
  },
  'Бұлтты технологияның міндеттері мен жіктелуі. Бұлтты технологияларды қолдану салалары.': {
    ru: 'Задачи и классификация облачных технологий. Области применения.',
    en: 'Cloud Technology Functions, Classification, and Use Cases.',
  },
  'Google бұлтты қызметтері. Құжатпен жұмыс.': {
    ru: 'Облачные сервисы Google. Работа с документами.',
    en: 'Google Cloud Services. Working with Documents.',
  },
  'Google бұлтты қызметтері. Кестемен жұмыс.': {
    ru: 'Облачные сервисы Google. Работа с таблицами.',
    en: 'Google Cloud Services. Working with Spreadsheets.',
  },
  'Google бұлтты қызметтері. Презентациямен жұмыс.': {
    ru: 'Облачные сервисы Google. Работа с презентациями.',
    en: 'Google Cloud Services. Working with Presentations.',
  },
  'Бейне контентпен жұмыс істеуге арналған бағдарламалар. Бейне контент түсіру, монтаждау және өңдеу.': {
    ru: 'Программы для работы с видеоконтентом. Съёмка, монтаж и обработка видео.',
    en: 'Video Editing Software. Shooting, Editing, and Processing Video.',
  },
  'Практикум. Жобаны әзірлеу және қорғау.': {
    ru: 'Практикум. Разработка и защита проекта.',
    en: 'Practicum. Project Development and Defense.',
  },
  '3D модельдеу және панорамалық бейнелерді құру негіздері.': {
    ru: 'Основы 3D-моделирования и создания панорамных изображений.',
    en: 'Basics of 3D Modeling and Panoramic Imaging.',
  },
  'Виртуалды тур мен сфералық панорама құру.': {
    ru: 'Создание виртуальных туров и сферических панорам.',
    en: 'Creating Virtual Tours and Spherical Panoramas.',
  },
  'Білім беруде VR және AR технологияларын қолдану. Иммерсивті оқытуға кіріспе.': {
    ru: 'Применение VR и AR в образовании. Введение в иммерсивное обучение.',
    en: 'Using VR and AR in Education. Introduction to Immersive Learning.',
  },
  'Сандық дизайн принциптері мен тәсілдері. Компьютерлік дизайн негіздері.': {
    ru: 'Принципы и приёмы цифрового дизайна. Основы компьютерного дизайна.',
    en: 'Principles of Digital Design. Basics of Computer Design.',
  },
  'Сайт құрылымы: сайттың басты беті, контент мазмұны, мультимедиа элементтері.': {
    ru: 'Структура сайта: главная страница, контент, мультимедийные элементы.',
    en: 'Website Structure: Homepage, Content, and Multimedia Elements.',
  },
  'Web-сайтты жобалау және әзірлеу.': {
    ru: 'Проектирование и разработка веб-сайта.',
    en: 'Designing and Developing a Website.',
  },
  'Сайтты жариялау және жылжыту.': {
    ru: 'Публикация и продвижение сайта.',
    en: 'Publishing and Promoting a Website.',
  },
  'Пайдаланушылар функциясы мен рәсімдері.': {
    ru: 'Пользовательские функции и процедуры.',
    en: 'User-Defined Functions and Procedures.',
  },
  'Файлдармен жұмыс.': {
    ru: 'Работа с файлами.',
    en: 'Working with Files.',
  },
  'Графикалық объектілерді бағдарламалау.': {
    ru: 'Программирование графических объектов.',
    en: 'Programming Graphical Objects.',
  },
  'Қазіргі заманғы мобильді қосымшалар. Мобильді интернет пен мобильді қосымшалардың тарихы.': {
    ru: 'Современные мобильные приложения. История мобильного интернета и приложений.',
    en: 'Modern Mobile Apps. History of Mobile Internet and Applications.',
  },
  'Мобильді қосымшаларды әзірлеуге арналған конструкторлар.': {
    ru: 'Конструкторы для разработки мобильных приложений.',
    en: 'Mobile App Development Builders.',
  },
  'Педагогикалық бағытта қолданылатын мобильді қосымшалар. Білім беру мақсаттары үшін мобильді қосымшаларды әзірлеу.': {
    ru: 'Мобильные приложения педагогической направленности. Разработка для обучения.',
    en: 'Educational Mobile Apps. Developing Apps for Learning.',
  },
  'Білім алушылардың стартап жобаларының мақсаттары мен міндеттері.': {
    ru: 'Цели и задачи стартап-проектов обучающихся.',
    en: 'Goals and Objectives of Student Startup Projects.',
  },
  'Стартап-жобаларды коммерцияландыру негіздері: іске қосу, жылжыту және маркетинг.': {
    ru: 'Основы коммерциализации стартапов: запуск, продвижение и маркетинг.',
    en: 'Startup Commercialization: Launch, Promotion, and Marketing.',
  },
  'Білім беру стартаптарын жобалау және әзірлеу бойынша практикум.': {
    ru: 'Практикум по проектированию и разработке образовательных стартапов.',
    en: 'Practicum on Designing and Building Educational Startups.',
  },
  'Компьютерлік желілер. Компьютерлік желілерді ұйымдастыру.': {
    ru: 'Компьютерные сети. Организация компьютерных сетей.',
    en: 'Computer Networks. Organizing Computer Networks.',
  },
  'Желілерді жіктеу, хаттамалар, адрестеу, IP, DNS.': {
    ru: 'Классификация сетей, протоколы, адресация, IP, DNS.',
    en: 'Network Classification, Protocols, Addressing, IP, and DNS.',
  },
  'Жергілікті және ғаламдық желілер.': {
    ru: 'Локальные и глобальные сети.',
    en: 'Local and Wide Area Networks (LAN & WAN).',
  },
};

/**
 * Translates common dynamic UI strings (with numbers/XP) instantaneously
 * before hitting the server translation endpoint.
 */
export function translateDynamicPattern(text: string, lang: AppLang): string | null {
  if (lang === 'kk') return null;

  let m = text.match(/^Бағаларым\s*·\s*(\d+)\s*XP$/);
  if (m) {
    return lang === 'ru' ? `Мои оценки · ${m[1]} XP` : `My Grades · ${m[1]} XP`;
  }

  m = text.match(/^(\d+)\s+электрондық модуль$/);
  if (m) {
    return lang === 'ru' ? `${m[1]} электронных модулей` : `${m[1]} digital modules`;
  }

  m = text.match(/^(\d+)\s+толық сабақ$/);
  if (m) {
    return lang === 'ru' ? `${m[1]} полных уроков` : `${m[1]} full lessons`;
  }

  m = text.match(/^(\d+)\s+тапсырма$/);
  if (m) {
    return lang === 'ru' ? `${m[1]} заданий` : `${m[1]} tasks`;
  }

  m = text.match(/^(\d+)\/(\d+)\s+сабақ меңгерілді\s*·\s*3D модельдер мен глоссарий$/);
  if (m) {
    return lang === 'ru'
      ? `${m[1]}/${m[2]} уроков освоено · 3D-модели и глоссарий`
      : `${m[1]}/${m[2]} lessons mastered · 3D models & glossary`;
  }

  m = text.match(/^(\d+)\/(\d+)\s+сабақ тесті\s*·\s*(\d+)\/(\d+)\s+жауап$/);
  if (m) {
    return lang === 'ru'
      ? `${m[1]}/${m[2]} тестов · ${m[3]}/${m[4]} ответов`
      : `${m[1]}/${m[2]} lesson tests · ${m[3]}/${m[4]} answers`;
  }

  m = text.match(/^(\d+)-модуль\s*·\s*(\d+)\s+сабақ$/);
  if (m) {
    return lang === 'ru'
      ? `Модуль ${m[1]} · ${m[2]} урока`
      : `Module ${m[1]} · ${m[2]} lessons`;
  }

  m = text.match(/^(\d+)\s*\/\s*(\d+)\s+аяқталды$/);
  if (m) {
    return lang === 'ru' ? `${m[1]} / ${m[2]} завершено` : `${m[1]} / ${m[2]} completed`;
  }

  m = text.match(/^Сабақ\s+([\d.]+)$/);
  if (m) {
    return lang === 'ru' ? `Урок ${m[1]}` : `Lesson ${m[1]}`;
  }

  m = text.match(/^Профиль ашылды:\s*(.+)$/);
  if (m) {
    return lang === 'ru' ? `Профиль открыт: ${m[1]}` : `Profile opened: ${m[1]}`;
  }

  m = text.match(/^Оқушы\s+(.+)$/);
  if (m && m[1].length <= 16 && !/\s/.test(m[1])) {
    return lang === 'ru' ? `Ученик ${m[1]}` : `Student ${m[1]}`;
  }

  return null;
}
