import type { AppLang } from '../i18n/staticDict';

export type TrilingualText = Record<AppLang, string>;
export type TrilingualList = Record<AppLang, string[]>;

export interface NormativeLegalDoc {
  id: string;
  docType: TrilingualText;
  actNumber: string;
  regNumber?: string;
  adoptedDate: TrilingualText;
  issuer: TrilingualText;
  title: TrilingualText;
  summary: TrilingualText;
  keyProvisions: TrilingualList;
  url: string;
  relatedCourses: TrilingualText;
}

export interface MethodicalTopicItem {
  id: string;
  quarter: 1 | 2 | 3 | 4;
  unit: TrilingualText;
  topic: TrilingualText;
  codes: string[];
  isAiFocus?: boolean;
  assessment: TrilingualText;
  expectedResult: TrilingualText;
  teacherTip?: TrilingualText;
}

export interface MethodicalGradeData {
  grade: number;
  hoursLabel: TrilingualText;
  topics: MethodicalTopicItem[];
}

export interface MethodicalStageGuide {
  id: '1-4' | '5-9' | '10-11';
  gradesLabel: TrilingualText;
  subjectTitle: TrilingualText;
  publisherMeta: TrilingualText;
  pagesCount: number;
  weeklyLoad: TrilingualText;
  strands: TrilingualList;
  legalBasis: TrilingualList;
  overview: TrilingualText;
  grades: MethodicalGradeData[];
}

export const NORMATIVE_UI_TEXT: Record<
  AppLang,
  {
    pinnedKicker: string;
    pinnedTitle: string;
    pinnedSubtitle: string;
    tabLegal: string;
    tabGuides: string;
    collapseBtn: string;
    expandBtn: string;
    openAdilet: string;
    officialSource: string;
    keyProvisionsHeading: string;
    appliesTo: string;
    stageLabel: string;
    gradeLabel: string;
    quarterAll: string;
    quarterSuffix: string;
    aiFocusOnly: string;
    shownTopics: string;
    topicsTotal: string;
    assessmentLabel: string;
    expectedLabel: string;
    tipLabel: string;
    strandsLabel: string;
    legalBasisLabel: string;
    noMatches: string;
    resetFilters: string;
    gradeWord: string;
    readAloud: string;
    searchActiveNote: string;
  }
> = {
  kk: {
    pinnedKicker: 'Нормативтік база · Ы. Алтынсарин атындағы ҰБА (2026)',
    pinnedTitle: 'Нормативтік-құқықтық актілер және 2026 ж. Әдістемелік нұсқаулықтар',
    pinnedSubtitle:
      'Қазақстан Республикасының Заңы, Оқу-ағарту министрінің бұйрықтары (adilet.zan.kz) және 1–11-сыныптарға арналған 3 әдістемелік нұсқаулық.',
    tabLegal: 'Ресми НҚА (adilet.zan.kz)',
    tabGuides: 'Әдістемелік нұсқаулықтар 2026 (1–11-сынып)',
    collapseBtn: 'Жию',
    expandBtn: 'Ашу',
    openAdilet: '«Әділет» жүйесінде ашу ↗',
    officialSource: 'Ресми дереккөз',
    keyProvisionsHeading: 'Негізгі ережелері мен талаптары:',
    appliesTo: 'Қолдану аясы:',
    stageLabel: 'Білім беру деңгейі',
    gradeLabel: 'Сынып',
    quarterAll: 'Барлық тоқсан',
    quarterSuffix: '-тоқсан',
    aiFocusOnly: 'Тек ЖИ және цифрлық этика',
    shownTopics: 'Көрсетілген тақырыптар:',
    topicsTotal: 'барлығы',
    assessmentLabel: 'Бағалау бағдары',
    expectedLabel: 'Күтілетін нәтиже',
    tipLabel: 'Әдістемелік ұсыным / тәуекел',
    strandsLabel: 'Пәннің негізгі мазмұндық бағыттары:',
    legalBasisLabel: 'Бағдарламаның нормативтік негізі:',
    noMatches: 'Іздеу немесе таңдалған сүзгі бойынша тақырып табылмады.',
    resetFilters: 'Сүзгіні тазарту',
    gradeWord: '-сынып',
    readAloud: 'Тыңдау',
    searchActiveNote: 'Іздеу сұранысы:',
  },
  ru: {
    pinnedKicker: 'Нормативная база · НАО им. Ы. Алтынсарина (2026)',
    pinnedTitle: 'Нормативно-правовые акты и методические руководства 2026 года',
    pinnedSubtitle:
      'Закон РК, приказы Министерства просвещения (adilet.zan.kz) и 3 методических руководства для 1–11 классов.',
    tabLegal: 'Официальные НПА (adilet.zan.kz)',
    tabGuides: 'Методические руководства 2026 (1–11 класс)',
    collapseBtn: 'Свернуть',
    expandBtn: 'Развернуть',
    openAdilet: 'Открыть на adilet.zan.kz ↗',
    officialSource: 'Официальный источник',
    keyProvisionsHeading: 'Ключевые положения и требования:',
    appliesTo: 'Применение:',
    stageLabel: 'Ступень обучения',
    gradeLabel: 'Класс',
    quarterAll: 'Все четверти',
    quarterSuffix: ' четверть',
    aiFocusOnly: 'Только темы по ИИ и этике',
    shownTopics: 'Показано тем:',
    topicsTotal: 'всего',
    assessmentLabel: 'Фокус оценивания',
    expectedLabel: 'Ожидаемый результат',
    tipLabel: 'Методическая заметка / риски',
    strandsLabel: 'Содержательные направления предмета:',
    legalBasisLabel: 'Нормативная основа руководства:',
    noMatches: 'По текущему поиску или фильтру темы не найдены.',
    resetFilters: 'Сбросить фильтры',
    gradeWord: ' класс',
    readAloud: 'Озвучить',
    searchActiveNote: 'Активный поиск:',
  },
  en: {
    pinnedKicker: 'Regulatory Base · Altynsarin National Academy of Education (2026)',
    pinnedTitle: 'Normative Legal Acts & 2026 Methodical Guidelines',
    pinnedSubtitle:
      'Official Kazakhstan law, Ministry of Education decrees (adilet.zan.kz), and 3 methodical guidelines for grades 1–11.',
    tabLegal: 'Official Legal Acts (adilet.zan.kz)',
    tabGuides: '2026 Methodical Guides (Grades 1–11)',
    collapseBtn: 'Collapse',
    expandBtn: 'Expand',
    openAdilet: 'Open on adilet.zan.kz ↗',
    officialSource: 'Official source',
    keyProvisionsHeading: 'Key provisions and requirements:',
    appliesTo: 'Curriculum scope:',
    stageLabel: 'Education level',
    gradeLabel: 'Grade',
    quarterAll: 'All quarters',
    quarterSuffix: ' Q',
    aiFocusOnly: 'AI & digital ethics topics only',
    shownTopics: 'Shown topics:',
    topicsTotal: 'total',
    assessmentLabel: 'Assessment focus',
    expectedLabel: 'Expected learning outcome',
    tipLabel: 'Teaching guidance / risk note',
    strandsLabel: 'Core curriculum strands:',
    legalBasisLabel: 'Regulatory basis:',
    noMatches: 'No topics match your current search or filters.',
    resetFilters: 'Reset filters',
    gradeWord: ' Grade',
    readAloud: 'Listen',
    searchActiveNote: 'Active search:',
  },
};

export const NORMATIVE_LEGAL_DOCS: NormativeLegalDoc[] = [
  {
    id: 'law-ai-230',
    docType: {
      kk: 'Қазақстан Республикасының Заңы',
      ru: 'Закон Республики Казахстан',
      en: 'Law of the Republic of Kazakhstan',
    },
    actNumber: '№ 230-VIII ҚРЗ',
    regNumber: 'Z2500000230',
    adoptedDate: {
      kk: '2025 жылғы 17 қараша',
      ru: '17 ноября 2025 года',
      en: 'November 17, 2025',
    },
    issuer: {
      kk: 'ҚР Парламенті · «Әділет» АҚЖ',
      ru: 'Парламент РК · ИПС «Әділет»',
      en: 'Parliament of RK · Adilet Legal System',
    },
    title: {
      kk: '«Жасанды интеллект туралы» Қазақстан Республикасының Заңы',
      ru: 'Закон Республики Казахстан «Об искусственном интеллекте»',
      en: 'Law of the Republic of Kazakhstan "On Artificial Intelligence"',
    },
    summary: {
      kk: 'Елімізде жасанды интеллект жүйелерін әзірлеу, енгізу және қауіпсіз қолданудың құқықтық негіздерін, ашықтық, дербес деректерді қорғау және адам құқықтарын сақтау талаптарын белгілейді.',
      ru: 'Устанавливает правовые основы создания, внедрения и безопасного использования систем искусственного интеллекта в РК, требования к прозрачности, защите персональных данных и ответственности.',
      en: 'Establishes the legal framework for developing, deploying, and safely using AI systems in Kazakhstan, including transparency, personal data protection, and human accountability.',
    },
    keyProvisions: {
      kk: [
        'ЖИ жүйелерін қауіпсіздік, заңдылық, әділдік және адам бақылауы қағидаттарымен реттеу.',
        'Пайдаланушыны ЖИ өндірген мазмұн туралы ақпараттандыру және авторлық жауапкершілік.',
        'Дербес деректерді қорғау және білім беру мен цифрлық ортада этикалық стандарттарды сақтау.',
      ],
      ru: [
        'Регулирование систем ИИ на принципах безопасности, законности, справедливости и человеческого контроля.',
        'Информирование пользователей о контенте, созданном ИИ, и соблюдение ответственности и авторства.',
        'Защита персональных данных и соблюдение этических норм в цифровой и образовательной среде.',
      ],
      en: [
        'Regulates AI systems on principles of safety, legality, fairness, and human oversight.',
        'Transparency and disclosure of AI-generated content alongside authorship accountability.',
        'Personal data protection and ethical safeguards across digital and educational environments.',
      ],
    },
    url: 'https://adilet.zan.kz/kaz/docs/Z2500000230',
    relatedCourses: {
      kk: 'Барлық 1–11-сынып ЖИ бөлімдері · 1–10-модульдердегі ЖИ этикасы мен қауіпсіздігі',
      ru: 'Все разделы ИИ 1–11 классов · Этика и безопасность ИИ в модулях 1–10',
      en: 'All Grades 1–11 AI modules · AI ethics & safety across Modules 1–10',
    },
  },
  {
    id: 'order-goso-348',
    docType: {
      kk: 'ҚР Оқу-ағарту министрінің бұйрығы',
      ru: 'Приказ Министра просвещения РК',
      en: 'Order of the Minister of Education of RK',
    },
    actNumber: '№ 348',
    regNumber: '№ 29031 (V2200029031)',
    adoptedDate: {
      kk: '2022 жылғы 3 тамыз',
      ru: '3 августа 2022 года',
      en: 'August 3, 2022',
    },
    issuer: {
      kk: 'ҚР Оқу-ағарту министрлігі',
      ru: 'Министерство просвещения РК',
      en: 'Ministry of Education of RK',
    },
    title: {
      kk: 'Мектепке дейінгі, бастауыш, негізгі орта, жалпы орта, техникалық және кәсіптік, орта білімнен кейінгі білім берудің мемлекеттік жалпыға міндетті стандарттарын (МЖМБС) бекіту туралы',
      ru: 'Об утверждении государственных общеобязательных стандартов дошкольного, начального, основного среднего, общего среднего, технического и профессионального, послесреднего образования (ГОСО)',
      en: 'On Approving State Compulsory Educational Standards (SCES / GOSO) for Preschool, Primary, Basic, General Secondary, TVET, and Post-Secondary Education',
    },
    summary: {
      kk: 'Барлық білім деңгейлері мен колледждер (ТжКБ) үшін оқу жүктемесі, базалық құндылықтар, құзыреттілік талаптары және жаңартылған бағдарламалардың негізгі стандартын айқындайды.',
      ru: 'Определяет обязательные требования к содержанию, учебной нагрузке, базовым ценностям и результатам обучения всех уровней образования, включая колледжи (ТиПО), и является основой программ с модулями ИИ.',
      en: 'Defines compulsory content, study workload, core values, and expected outcomes across school levels and TVET colleges, serving as the normative base for updated AI curricula.',
    },
    keyProvisions: {
      kk: [
        '1–4, 5–9, 10–11-сыныптар мен ТжКБ (колледж) білім беру стандарттарын бірыңғай жүйелеу.',
        'Базалық құндылықтарды сіңіру: тәуелсіздік, бірлік, әділдік, заң мен тәртіп, еңбекқорлық, жаңашылдық.',
        'Есептік ойлау, цифрлық сауаттылық, функционалдық және ақпараттық-технологиялық құзыреттерді бекіту.',
      ],
      ru: [
        'Единая стандартизация 1–4, 5–9, 10–11 классов и организаций ТиПО (колледжей).',
        'Интеграция базовых ценностей: независимость, единство, справедливость, закон и порядок, трудолюбие, созидание.',
        'Закрепление вычислительного мышления, цифровой грамотности и ИКТ-компетенций в результатах обучения.',
      ],
      en: [
        'Unified compulsory standards across Grades 1–11 and TVET college programs.',
        'Embedding core civic values: independence, unity, fairness, law and order, diligence, and innovation.',
        'Formalizes computational thinking, digital literacy, and IT competencies as core learning outcomes.',
      ],
    },
    url: 'https://adilet.zan.kz/kaz/docs/V2200029031',
    relatedCourses: {
      kk: 'Барлық 3 оқу деңгейінің (1–4, 5–9, 10–11) және колледж информатикасының негізі',
      ru: 'Основа программ 1–4, 5–9, 10–11 классов и курса информатики колледжа',
      en: 'Foundation for Grades 1–4, 5–9, 10–11 and College Informatics curricula',
    },
  },
  {
    id: 'order-prof-31',
    docType: {
      kk: 'ҚР Оқу-ағарту министрінің бұйрығы',
      ru: 'Приказ Министра просвещения РК',
      en: 'Order of the Minister of Education of RK',
    },
    actNumber: '№ 31',
    regNumber: 'G25HP000031',
    adoptedDate: {
      kk: '2025 жылғы 24 ақпан',
      ru: '24 февраля 2025 года',
      en: 'February 24, 2025',
    },
    issuer: {
      kk: 'ҚР Оқу-ағарту министрлігі',
      ru: 'Министерство просвещения РК',
      en: 'Ministry of Education of RK',
    },
    title: {
      kk: 'Білім беру ұйымдарының педагогтеріне арналған кәсіптік стандарттарды бекіту туралы',
      ru: 'Об утверждении профессиональных стандартов для педагогов организаций образования',
      en: 'On Approving Professional Standards for Educators of Educational Organizations',
    },
    summary: {
      kk: 'Педагогтердің кәсіби қызметінің мазмұны мен сапасына, цифрлық және әдістемелік құзыреттеріне, аттестаттау мен біліктілікті бағалауға қойылатын бірыңғай талаптарды бекітеді.',
      ru: 'Утверждает единые требования к качеству и содержанию педагогической деятельности, цифровым и методическим компетенциям, оценке квалификации и аттестации педагогов.',
      en: 'Establishes unified requirements for teaching quality, pedagogical functions, digital/methodological competencies, and educator qualification assessment.',
    },
    keyProvisions: {
      kk: [
        '«Білім туралы» және «Кәсіби біліктілік туралы» Заңдарға сәйкес педагог құзыреттерінің эталоны.',
        'Сабақты жоспарлау, заманауи цифрлық ресурстарды және инклюзивті тәсілдерді қолдану талаптары.',
        'Педагогтерді аттестаттау және кәсіби даму бағыттарын айқындауға арналған бірыңғай өлшемдер.',
      ],
      ru: [
        'Эталон компетенций педагога в соответствии с Законами «Об образовании» и «О профессиональных квалификациях».',
        'Требования к планированию урока, применению современных цифровых ресурсов и инклюзивных практик.',
        'Единые ориентиры для оценки квалификации, аттестации и непрерывного профессионального роста педагога.',
      ],
      en: [
        'Benchmark for educator competencies aligned with the Education and Professional Qualifications Laws.',
        'Requirements for lesson planning, modern digital tools, and inclusive instructional practices.',
        'Unified criteria for teacher certification, qualification review, and professional development.',
      ],
    },
    url: 'https://old.adilet.zan.kz/kaz/docs/G25HP000031',
    relatedCourses: {
      kk: '«Әдістемелік нұсқау» бөлімі · Ашық сабақ сценарийлері және педагог портфолиосы',
      ru: 'Раздел «Методическое руководство» · Сценарии открытых уроков и компетенции педагога',
      en: 'Methodical Guide module · Open lesson plans & teacher qualification framework',
    },
  },
];

export const ALTYNSARIN_2026_GUIDES: MethodicalStageGuide[] = [
  {
    id: '1-4',
    gradesLabel: {
      kk: '1–4-сыныптар',
      ru: '1–4 классы',
      en: 'Grades 1–4',
    },
    subjectTitle: {
      kk: '«Цифрлық сауаттылық және жасанды интеллект»',
      ru: '«Цифровая грамотность и искусственный интеллект»',
      en: '"Digital Literacy and Artificial Intelligence"',
    },
    publisherMeta: {
      kk: 'Ы. Алтынсарин атындағы ҰБА · Астана, 2026 ж. · 42 б.',
      ru: 'НАО им. Ы. Алтынсарина · Астана, 2026 г. · 42 стр.',
      en: 'Altynsarin NAE · Astana, 2026 · 42 pp.',
    },
    pagesCount: 42,
    weeklyLoad: {
      kk: '1-сынып (ІІ ж/ж): 17 сағ · 2–4-сынып: аптасына 1 сағ (34 сағ/жыл)',
      ru: '1 кл. (II полуг.): 17 ч · 2–4 кл.: 1 ч/нед (34 ч/год)',
      en: 'Grade 1 (2nd half): 17 hrs · Grades 2–4: 1 hr/wk (34 hrs/yr)',
    },
    strands: {
      kk: [
        '1. Компьютер (құрылғылар, эргономика, бағдарламалық жабдықтама)',
        '2. Ақпаратты ұсыну және өңдеу (мәтін, графика, презентация, мультимедиа)',
        '3. Медиасауаттылық және ЖИ (қауіпсіз іздеу, фактчекинг, генеративті модельдер, промпт)',
        '4. Алгоритмдік ойлау (сызықтық, тармақталған, циклдік, Scratch)',
        '5. Робототехника (қозғалыс, датчиктер, лабиринт және кегль-ринг)',
      ],
      ru: [
        '1. Компьютер (устройства, эргономика, программное обеспечение)',
        '2. Представление и обработка информации (текст, графика, презентации, мультимедиа)',
        '3. Медиаграмотность и ИИ (безопасность, фактчекинг, генеративные модели, промпты)',
        '4. Алгоритмическое мышление (линейные, ветвление, циклы, Scratch)',
        '5. Робототехника (движение, датчики, лабиринт и кегль-ринг)',
      ],
      en: [
        '1. Computer (hardware, ergonomics, software classification)',
        '2. Information Representation & Processing (text, graphics, slides, multimedia)',
        '3. Media Literacy & AI (data safety, fact-checking, generative AI, prompting)',
        '4. Algorithmic Thinking (sequential, branching, nested loops, Scratch)',
        '5. Robotics (actuators, color/ultrasonic sensors, maze & skittle-ring)',
      ],
    },
    legalBasis: {
      kk: [
        'ҚР «Білім туралы» Заңы (27.07.2007 № 319-III)',
        'ҚР Оқу-ағарту министрінің МЖМБС № 348 бұйрығы (03.08.2022)',
        '№ 399 бұйрығы (16.09.2022) — 27-қосымша',
      ],
      ru: [
        'Закон РК «Об образовании» (27.07.2007 № 319-III)',
        'Приказ МП РК № 348 «Об утверждении ГОСО» (03.08.2022)',
        'Приказ МП РК № 399 (16.09.2022) — Приложение 27',
      ],
      en: [
        'Law of RK "On Education" (27.07.2007 № 319-III)',
        'Order № 348 of Minister of Education (03.08.2022, GOSO)',
        'Order № 399 (16.09.2022) — Appendix 27',
      ],
    },
    overview: {
      kk: 'Бастауыш сынып оқушыларында дербес деректерді қорғау, «ЖИ галлюцинациясын» тексеру, академиялық адалдықты сақтау, Teachable Machine және қарапайым промпт формуласын қолдану дағдылары біртіндеп қалыптастырылады.',
      ru: 'У учащихся начальной школы последовательно формируются навыки защиты персональных данных, проверки «галлюцинаций ИИ», академической честности, работы в Teachable Machine и составления промптов по формуле Роль+Задача+Контекст.',
      en: 'Builds foundational skills step-by-step from Grade 1 to 4: personal data hygiene, spotting AI hallucinations, academic honesty, visual ML training (Teachable Machine), and structured prompt writing.',
    },
    grades: [
      {
        grade: 1,
        hoursLabel: {
          kk: '3–4 тоқсан · 17 сағат',
          ru: '3–4 четверти · 17 часов',
          en: 'Quarters 3–4 · 17 hours',
        },
        topics: [
          {
            id: 'g1-pc',
            quarter: 3,
            unit: { kk: '1-бөлім · Компьютермен танысу', ru: 'Раздел 1 · Знакомство с компьютером', en: 'Unit 1 · Meet the Computer' },
            topic: { kk: 'Компьютердің негізгі құрылғылары, қауіпсіздік және Жұмыс үстелі', ru: 'Устройства ввода/вывода, ТБ и Рабочий стол', en: 'Input/output devices, safety & Desktop UI' },
            codes: ['1.1.1.1', '1.1.1.2', '1.1.2.1', '1.1.2.2'],
            assessment: {
              kk: 'Тұрмыстық атаулардан (зат, айқыш белгі) «енгізу/шығару», файл, бума, жарлық терминдеріне көшу және «Сақтау/Ашу» дағдысын бағалау.',
              ru: 'Переход от бытовых названий к терминам ввод/вывод, файл, папка, ярлык; отработка команд «Сохранить/Открыть» и правил кабинета.',
              en: 'Transition from everyday names to proper UI terms (input/output, file, folder, shortcut) and safe File Save/Open usage.',
            },
            expectedResult: {
              kk: 'Монитор, тінтуір, пернетақта, жүйелік блокты ажыратады; терезені жинау/жаю/жабу батырмаларын таниды.',
              ru: 'Различает 4 основных устройства (без внутреннего строения ЦП) и кнопки управления окном.',
              en: 'Identifies the 4 core computer components and distinguishes window control buttons and folders.',
            },
          },
          {
            id: 'g1-gfx',
            quarter: 3,
            unit: { kk: '2-бөлім · Менің алғашқы суретім', ru: 'Раздел 2 · Мой первый рисунок', en: 'Unit 2 · My First Drawing' },
            topic: { kk: 'Графикалық редактор фигуралары, алмасу буфері және симметрия', ru: 'Фигуры, буфер обмена и преобразования', en: 'Shapes, clipboard actions & transformations' },
            codes: ['1.2.2.1', '1.2.2.2', '1.2.2.3'],
            assessment: {
              kk: '«Белгілеу → Көшіру → Қою» тізбегін және контур/құю түстерін, 90° бұру мен шағылыстыруды қолдану.',
              ru: 'Понимание цепочки «Выделить → Копировать → Вставить» через иконки панели инструментов, настройка заливки и контура.',
              en: 'Applies Select-Copy-Paste toolbar flow, fill vs outline colors, 90-degree rotation, and mirror flips.',
            },
            expectedResult: {
              kk: 'Ұлттық ою/қалқан/домбыра элементтерінің жартысын салып, көшіріп-шағылыстырып біріктіре алады.',
              ru: 'Строит симметричные объекты (например, элементы орнамента или домбры) из готовых геометрических фигур.',
              en: 'Builds symmetrical national motifs using basic geometric primitives and clipboard transforms.',
            },
            teacherTip: {
              kk: '1-сыныпта Ctrl+C/Ctrl+V орнына панель батырмаларын қолданып, қол саусақтарына сергіту жасау ұсынылады.',
              ru: 'Рекомендуется использовать кнопки панели вместо горячих клавиш и делать разминку кистей рук.',
              en: 'Prefer toolbar buttons over keyboard shortcuts in Grade 1 and include fine-motor finger exercises.',
            },
          },
          {
            id: 'g1-algo',
            quarter: 4,
            unit: { kk: '3-бөлім · Біздің өміріміздегі алгоритм', ru: 'Раздел 3 · Алгоритмы в нашей жизни', en: 'Unit 3 · Algorithms in Daily Life' },
            topic: { kk: 'Сызықтық алгоритмдер және Scratch-тегі алғашқы программа', ru: 'Линейные алгоритмы и первая программа в Scratch', en: 'Linear algorithms & first Scratch script' },
            codes: ['1.4.1.1', '1.4.1.2', '1.4.2.1'],
            assessment: {
              kk: 'Қадамдардың реттілігін, «орындаушы командалар жүйесін» түсіну және 3–5 Scratch блогын біріктіру.',
              ru: 'Понимание строгого порядка шагов линейного алгоритма и чтение 3–5 визуальных блоков в Scratch.',
              en: 'Understands strict step ordering, executor command sets, and connects 3–5 sequential Scratch blocks.',
            },
            expectedResult: {
              kk: 'Сөздік және пиктограмма түрінде сызықтық алгоритм құрады, Scratch файлын сақтайды және іске қосады.',
              ru: 'Составляет нумерованный/графический алгоритм и запускает базовый скрипт (Флажок → Идти → Сказать).',
              en: 'Builds numbered and pictogram linear plans and runs a 3-5 block Scratch project.',
            },
          },
          {
            id: 'g1-ai',
            quarter: 4,
            unit: { kk: '4-бөлім · Жасанды интеллект', ru: 'Раздел 4 · Искусственный интеллект', en: 'Unit 4 · Artificial Intelligence' },
            topic: { kk: 'ЖИ не істей алады? Роботтар мен «ақылды» программалар', ru: 'Что умеет ИИ? Различие робота и умной программы', en: 'What can AI do? Robots vs smart software' },
            codes: ['1.3.3.1', '1.3.3.2', '1.3.3.3'],
            isAiFocus: true,
            assessment: {
              kk: 'ЖИ-дің өмірдегі нақты үлгілерін мультфильм қиялдарынан ажырату; құрылғы (дене) мен бағдарламаны (ми) бөлу.',
              ru: 'Различение реального ИИ (голосовой помощник, автопилот, рекомендации) и вымысла; разделение робота (hardware) и ИИ (software).',
              en: 'Distinguishes real-world AI examples from sci-fi and separates physical robot hardware from invisible AI software.',
            },
            expectedResult: {
              kk: 'Мысалдар арқылы оқып-үйренетін алгоритмді сызықтық кодтан ажыратады (ақылды робот-шаңсорғыш мысалы).',
              ru: 'Понимает отличие программы, обучающейся на опыте, от жёсткого алгоритма; знает 3–4 примера ИИ в быту.',
              en: 'Explains learning-from-examples vs fixed rules and cites 3–4 real AI assistants and smart devices.',
            },
          },
        ],
      },
      {
        grade: 2,
        hoursLabel: {
          kk: '1–4 тоқсан · 34 сағат',
          ru: '1–4 четверти · 34 часа',
          en: 'Quarters 1–4 · 34 hours',
        },
        topics: [
          {
            id: 'g2-q1',
            quarter: 1,
            unit: { kk: '1–2-бөлім · Компьютер, қауіпсіздік және тармақталу', ru: 'Разделы 1–2 · Устройства, безопасность и ветвление', en: 'Units 1–2 · Hardware, Safety & Branching' },
            topic: { kk: 'Негізгі/қосымша құрылғылар, бит, «ТОҚТА» ережесі және «Егер–онда–әйтпесе»', ru: 'Периферия, бит, правило «СТОП» в сети и ветвление в Scratch', en: 'Peripherals, bits, online STOP rule & Scratch branching' },
            codes: ['2.1.1.1', '2.1.2.1', '2.1.2.2', '2.3.2.1', '2.4.1.1', '2.4.2.1', '2.4.2.2'],
            assessment: {
              kk: 'Тінтуірдің оң жақ контекстік мәзірі, «бит» (цифрлық тамшы) түсінігі және Scratch «Операторлар» (>, <, =) блогын тармақталуда қолдану.',
              ru: 'Владение контекстным меню ПКМ, начальное представление о бите, блок-схема с ромбом условия и операторы сравнения в Scratch.',
              en: 'Right-click context menu mastery, intuitive "bit" concept, diamond decision flowcharts, and >, <, = blocks.',
            },
            expectedResult: {
              kk: 'Күмәнді жарнама баннерлерін баспайды («ТОҚТА»); толық және толық емес тармақталу алгоритмін құрады.',
              ru: 'Соблюдает безопасный поиск (без ввода адреса/пароля) и собирает сценарии ветвления по образцу.',
              en: 'Follows safe browsing rules and implements both if-then and if-then-else Scratch logic.',
            },
          },
          {
            id: 'g2-q2',
            quarter: 2,
            unit: { kk: '3-бөлім · Мультимедиа', ru: 'Раздел 3 · Мультимедиа', en: 'Unit 3 · Multimedia' },
            topic: { kk: 'Пернетақта, кейіпкерлер диалогы, дыбыс жазу және мультфильм', ru: 'Клавиатура, диалог спрайтов, запись звука и мультфильм', en: 'Keyboard layout, sprite dialogue, audio & cartoon project' },
            codes: ['2.1.1.2', '2.2.1.1', '2.2.1.2', '2.2.4.1', '2.2.4.3'],
            assessment: {
              kk: 'Enter, Shift, Backspace қызметтері, кейіпкерлер диалогын уақытпен («күту» блогы) синхрондау және 10–12 блокты жоба құру.',
              ru: 'Синхронизация речи спрайтов через ожидание (без «передачи сообщений»), запись и обрезка звука, проект из 10–12 блоков.',
              en: 'Syncing sprite turns with wait blocks, microphone recording/trimming, and combining graphics + dialogue.',
            },
            expectedResult: {
              kk: 'Мәтіндік редакторда 3–4 қадамдық алгоритм жазады, дауыс жазып Scratch-те шағын мультфильм құрастырады.',
              ru: 'Редактирует спрайт во встроенном редакторе, синхронизирует диалог и звук в едином проекте.',
              en: 'Customizes sprites, trims audio clips, and builds an interactive synchronized cartoon.',
            },
          },
          {
            id: 'g2-q3',
            quarter: 3,
            unit: { kk: '4-бөлім · Біздің өміріміздегі роботтар', ru: 'Раздел 4 · Роботы в нашей жизни', en: 'Unit 4 · Robots Around Us' },
            topic: { kk: 'Оқу роботы, қозғалыс, дыбыс және жанасу датчигімен лабиринт', ru: 'Электронные узлы робота, движение и датчик касания', en: 'Smart-hub components, steering & touch-sensor maze' },
            codes: ['2.5.1.1', '2.5.2.1', '2.5.2.2', '2.2.4.2', '2.5.3.1'],
            assessment: {
              kk: 'Микрокомпьютер, мотор, датчик терминдерін меңгеру; «уақытпен жүруден» кері байланыс алгоритміне («қабырғаға тірелгенше») өту.',
              ru: 'Переход от жёсткого таймера к обратной связи датчика касания; настройка мощности моторов и поворотов.',
              en: 'Learns smart-hub terminology and transitions from fixed timers to sensor-driven feedback loops.',
            },
            expectedResult: {
              kk: 'Жанасу датчигін қосып, кедергіні сезгенде тоқтайтын немесе кері шегінетін робот бағдарламасын жасайды.',
              ru: 'Подключает датчик касания и программирует реакцию на препятствие при выходе из лабиринта.',
              en: 'Wires a touch sensor and programs obstacle-stop/reverse logic to exit a maze.',
            },
          },
          {
            id: 'g2-q4',
            quarter: 4,
            unit: { kk: '5-бөлім · Жасанды интеллект', ru: 'Раздел 5 · Искусственный интеллект', en: 'Unit 5 · Artificial Intelligence' },
            topic: { kk: 'ЖИ қауіпсіздігі, «галлюцинация», Teachable Machine және AutoDraw', ru: 'Безопасность, галлюцинации ИИ, Teachable Machine и AutoDraw', en: 'AI privacy, hallucinations, Teachable Machine & AutoDraw' },
            codes: ['2.3.3.1', '2.3.3.2', '2.3.3.3', '2.3.3.4', '2.3.3.5', '2.3.3.6'],
            isAiFocus: true,
            assessment: {
              kk: 'Ашық/жеке деректі ажырату, «Сен, бірақ тексер» қағидаты, ML циклі (жинау → оқыту → тексеру) және «автор — адам» түсінігі.',
              ru: 'Разделение открытых/личных данных, понятие «галлюцинация ИИ», полный цикл обучения в Teachable Machine (30–50 кадров) и авторство человека.',
              en: 'Separates public vs private data, introduces AI hallucinations, runs visual ML training, and reinforces human authorship.',
            },
            expectedResult: {
              kk: 'Teachable Machine ортасында 2 класс (мысалы, «Алма/Жапырақ») оқытады; AutoDraw-да сурет салып ЖИ-ді көмекші ретінде бағалайды.',
              ru: 'Обучает простую модель классификации без кода, проверяет ошибки на незнакомом предмете и создаёт рисунок с AutoDraw / Quick, Draw!.',
              en: 'Trains a 2-class image classifier, observes misclassification on unseen objects, and co-draws in AutoDraw.',
            },
          },
        ],
      },
      {
        grade: 3,
        hoursLabel: {
          kk: '1–4 тоқсан · 34 сағат',
          ru: '1–4 четверти · 34 часа',
          en: 'Quarters 1–4 · 34 hours',
        },
        topics: [
          {
            id: 'g3-q1',
            quarter: 1,
            unit: { kk: '1–2-бөлім · Компьютер, этика және жоба', ru: 'Разделы 1–2 · Железо, этика и оформление проекта', en: 'Units 1–2 · Internals, Ethics & Text Formatting' },
            topic: { kk: 'Желідегі этика/авторлық құқық, ішкі құрылғылар, ЖҚ/ҚБ және ыстық пернелер', ru: 'Сетевая этика, 5 внутренних устройств, системное/прикладное ПО, горячие клавиши', en: 'Digital etiquette, 5 internal parts, OS vs apps & hotkeys' },
            codes: ['3.3.2.1', '3.1.1.1', '3.1.2.1', '3.2.1.1', '3.1.2.2', '3.2.1.2', '3.2.1.3'],
            assessment: {
              kk: '5 негізгі ішкі құрылғы (CPU, RAM, GPU, HDD/SSD, аналық тақша), жүйелік/қолданбалы БҚ және «алтын алтылық» (Ctrl+C/V/X/Z/S/A).',
              ru: 'Различение системного и прикладного ПО, раскладка (KZ/RU/EN), форматирование шрифта/абзаца и обтекание текстом.',
              en: '5 internal components, system vs application software, language switching, and core Ctrl+C/V/X/Z/S/A hotkeys.',
            },
            expectedResult: {
              kk: 'Плагиатқа жол бермей авторды көрсетеді; Word/Google Құжатта «алдымен белгіле — содан кейін пішімде» қағидатын қолданады.',
              ru: 'Указывает источник/автора при поиске и грамотно оформляет текстовый проект с иллюстрациями.',
              en: 'Cites authors responsibly and formats multi-element documents with image wrapping.',
            },
          },
          {
            id: 'g3-q2',
            quarter: 2,
            unit: { kk: '3-бөлім · Ойын құру (Scratch)', ru: 'Раздел 3 · Создание игры (Scratch)', en: 'Unit 3 · Game Creation (Scratch)' },
            topic: { kk: 'Циклдік алгоритм, фондар, сенсорлар және костюм ауыстыру', ru: 'Циклы, смена фонов, сенсоры касания и анимация костюмов', en: 'Loops, stage backgrounds, sensing & sprite animation' },
            codes: ['3.4.1.1', '3.4.2.1', '3.2.4.1', '3.4.2.2'],
            assessment: {
              kk: '«Цикл денесі», «N рет қайталау» + «Әрқашан қайталау», сенсор блогы арқылы соқтығысу логикасы және аяқталған ойын жобасы.',
              ru: 'Настройка взаимодействия нескольких спрайтов через сенсоры («касается?») и плавной анимации через «Следующий костюм».',
              en: 'Combines repeat/forever loops, backdrop levels, sprite collision sensing, and costume animation.',
            },
            expectedResult: {
              kk: 'Блок-схема сызып, деңгейлері ауысатын және кейіпкерлері өзара әрекеттесетін толыққанды Scratch ойынын жасайды.',
              ru: 'Планирует блок-схему и реализует законченную мини-игру с несколькими фонами и логикой столкновений.',
              en: 'Designs a flowchart and ships a multi-level Scratch mini-game with interactive sprites.',
            },
          },
          {
            id: 'g3-q3',
            quarter: 3,
            unit: { kk: '4-бөлім · Жасанды интеллект', ru: 'Раздел 4 · Искусственный интеллект', en: 'Unit 4 · Artificial Intelligence' },
            topic: { kk: 'ЖИ артықшылықтары, академиялық адалдық және ЖИ көмегімен ертегі', ru: 'Преимущества ИИ, академическая честность и создание сказки с ИИ', en: 'AI speed/accuracy, academic honesty & co-creating stories' },
            codes: ['3.3.3.1', '3.3.1.1', '3.3.1.2', '3.3.3.2'],
            isAiFocus: true,
            assessment: {
              kk: '«Бұл кімнің жұмысы?» қағидаты: 9 жастағы оқушының «Мен мұны ЖИ көмегімен жаздым» деп ашық көрсетуі; ЖИ-дің жылдамдық пен дәлдік рөлін негіздеу.',
              ru: 'Формирование академической честности («Я сделал это с помощью ИИ»), понимание роли эмоций и творчества человека.',
              en: 'Evaluates AI vs human strengths, personal data refusal, and transparent AI assistance disclosure.',
            },
            expectedResult: {
              kk: 'Тілдік модельге сұраныс беріп мәтін алады, оны құжатқа көшіріп пішімдейді, ЖИ қатысын ашық белгілейді.',
              ru: 'Генерирует текст сказки по запросу, переносит горячими клавишами в редактор, оформляет с картинкой и указывает участие ИИ.',
              en: 'Generates draft ideas with AI, formats them cleanly in a word processor, and cites AI collaboration.',
            },
          },
          {
            id: 'g3-q4',
            quarter: 4,
            unit: { kk: '5–6-бөлім · Презентация және Робототехника', ru: 'Разделы 5–6 · Презентации и Робототехника', en: 'Units 5–6 · Presentations & Robotics' },
            topic: { kk: 'Слайд макеттері, дизайн/ауысулар, орташа мотор және «Робот-тазартқыш»', ru: 'Макеты и переходы слайдов, средний мотор и «Робот-уборщик»', en: 'Slide layouts, photo retouch, medium motor & cleaner bot' },
            codes: ['3.2.3.1', '3.2.3.2', '3.2.2.1', '3.5.3.1', '3.5.2.1'],
            assessment: {
              kk: '3–4 слайдты жобада дереккөз көрсету (объектілер анимациясын шамадан тыс қоспау); орташа моторды қолданып циклде манипулятор басқару.',
              ru: 'Использование готовых макетов и стилей фото (без перегруза анимацией); баланс мощности и длительности среднего мотора.',
              en: 'Applies slide themes and basic photo editing without clutter; coordinates drive and medium manipulator motors.',
            },
            expectedResult: {
              kk: 'Авторлық құқықты сақтай отырып жоба презентациясын жасайды және цикл арқылы аумақты жинайтын робот құрастырады.',
              ru: 'Защищает 3–4-слайдовую презентацию с указанием источников и программирует мобильного робота-уборщика.',
              en: 'Presents a cited 3–4 slide deck and programs a looped robotic sweeper.',
            },
          },
        ],
      },
      {
        grade: 4,
        hoursLabel: {
          kk: '1–4 тоқсан · 34 сағат',
          ru: '1–4 четверти · 34 часа',
          en: 'Quarters 1–4 · 34 hours',
        },
        topics: [
          {
            id: 'g4-q1',
            quarter: 1,
            unit: { kk: '1-бөлім · Программалау (Scratch)', ru: 'Раздел 1 · Программирование (Scratch)', en: 'Unit 1 · Programming (Scratch)' },
            topic: { kk: 'Айнымалылар, кірістірілген циклдер, логикалық (ЖӘНЕ/НЕМЕСЕ/ЕМЕС) және салыстыру операторлары', ru: 'Переменные, вложенные циклы, логические и сравнительные операторы', en: 'Variables, nested loops & compound boolean conditions' },
            codes: ['4.4.2.1', '4.4.2.2', '4.4.1.1', '4.4.2.3'],
            assessment: {
              kk: '«Өмір/Ұпай» айнымалыларын, екі кірістірілген цикл блок-схемасын және жеңіс/жеңіліс шартын («ЖӘНЕ/НЕМЕСЕ») тексеру.',
              ru: 'Освоение иерархии вложенных циклов и комбинирование операторов сравнения с логическими блоками.',
              en: 'Tracks score/lives variables, nested loop flowcharts, and compound AND/OR win-lose conditions.',
            },
            expectedResult: {
              kk: 'Кемінде 1 айнымалысы, кірістірілген циклі және логикалық шарты бар дербес ойын архитектурасын жасайды.',
              ru: 'Самостоятельно проектирует игру с подсчётом очков/жизней, патрулированием и логикой завершения.',
              en: 'Builds a complete interactive game using variables, nested loops, and logic operators.',
            },
          },
          {
            id: 'g4-q2',
            quarter: 2,
            unit: { kk: '2-бөлім · Робототехника. Лабиринт және кегль-ринг', ru: 'Раздел 2 · Робототехника: лабиринт и кегль-ринг', en: 'Unit 2 · Robotics: Maze & Skittle-Ring' },
            topic: { kk: 'Түс датчигі, робот-бағдаршам, ультрадыбыс датчигі және кегль-ринг', ru: 'Датчик цвета, ультразвуковой датчик, лабиринт и кегль-ринг', en: 'Color sensor, ultrasonic echolocation, maze & ring bot' },
            codes: ['4.5.3.1', '4.5.3.2'],
            assessment: {
              kk: 'Екі түрлі датчикті (түс + ультрадыбыс) шексіз циклдегі басымдылық иерархиясымен (қауіпсіздік → шабуыл → іздеу) үйлестіру.',
              ru: 'Эхолокация (<15 см / <40 см) и сложная иерархия вложенных условий для соревнований «Кегль-ринг».',
              en: 'Combines color and ultrasonic sensors with nested priority rules (boundary safety > target push > search).',
            },
            expectedResult: {
              kk: 'Қара шеңберден шықпайтын және кедергіні айналып өтетін көпдатчикті робот бағдарламасын іске қосады.',
              ru: 'Собирает и программирует робота, который распознаёт цвета и выталкивает банки, не выезжая за чёрную линию.',
              en: 'Programs a dual-sensor robot capable of maze navigation and autonomous skittle-ring bouts.',
            },
          },
          {
            id: 'g4-q3',
            quarter: 3,
            unit: { kk: '3–4-бөлім · Презентациялар және Болашақ компьютерлері', ru: 'Разделы 3–4 · Мультимедиа-слайды, браузер и пароли', en: 'Units 3–4 · Media Slides, Browser Hygiene & Robotics' },
            topic: { kk: 'Дыбыс, видео, кіру анимациясы, Ctrl+D/H/J, фишинг және болашақ роботтары', ru: 'Аудио/видео и анимация на слайдах, горячие клавиши браузера, фишинг, отрасли роботов', en: 'Audio/video slides, object animations, phishing & robot sectors' },
            codes: ['4.2.3.1', '4.1.2.1', '4.2.4.1', '4.3.1.1', '4.3.2.1', '4.1.1.1', '4.5.1.1'],
            assessment: {
              kk: '«Ауысу» (слайд) мен «анимация» (нысан) айырмашылығы, файл көлемі иерархиясы (КБ→МБ→ГБ), сенімді пароль және фишингті (y0utube.com) тану.',
              ru: 'Различение перехода и анимации, гигиена браузера (Ctrl+D/H/J), распознавание фишинга и классификация роботов (медицина, космос, умный город).',
              en: 'Differentiates transitions vs animations, data size tiers, strong passwords, phishing spots, and Da Vinci/rover bots.',
            },
            expectedResult: {
              kk: '*.jpg іздеп mp4/аудио қосылған презентация жасайды; «темір адам» бейнесінен тыс бағдарламалық роботтарды түсінеді.',
              ru: 'Находит файлы по маске, создаёт мультимедиа-презентацию и защищает проект «Компьютеры и роботы будущего».',
              en: 'Produces media-rich slides, detects URL spoofing, and presents a capstone project on future AI/robot systems.',
            },
          },
          {
            id: 'g4-q4',
            quarter: 4,
            unit: { kk: '5-бөлім · Жасанды интеллект', ru: 'Раздел 5 · Искусственный интеллект', en: 'Unit 5 · Artificial Intelligence' },
            topic: { kk: 'Генеративті модельдер, промпт формуласы, фактчекинг және болашақ мамандықтары', ru: 'Генеративный ИИ, формула промпта, фактчекинг и профессии будущего', en: 'Generative models, prompt formula, fact-checking & careers' },
            codes: ['4.3.3.1', '4.3.3.2', '4.3.3.3', '4.3.3.4', '4.3.3.5', '4.3.3.6'],
            isAiFocus: true,
            assessment: {
              kk: 'Іздеу жүйесі (табады) мен GenAI (жасайды) айырмасы; Промпт формуласы (Рөл + Міндет + Контекст); ЖИ-ді шпаргалка емес көмекші ретінде қолдану.',
              ru: 'Формула промпта (Роль + Задача + Контекст), алгоритм проверки фактов по ключевым словам и осознание трансформации профессий (врач+ИИ, промпт-инженер).',
              en: 'Search vs GenAI distinction, Role+Task+Context prompting, fact-check workflow, and AI augmentation in careers.',
            },
            expectedResult: {
              kk: 'Нейрожелі галлюцинациясын энциклопедия/ресми сайтпен тексереді; өздігінен және ЖИ-мен орындалатын міндеттерді бөледі.',
              ru: 'Проверяет ответы ИИ по достоверным источникам, различает самостоятельные задания и задачи для ИИ-помощника.',
              en: 'Verifies AI claims against authoritative sources and writes safe, well-scoped prompts.',
            },
          },
        ],
      },
    ],
  },
  {
    id: '5-9',
    gradesLabel: {
      kk: '5–9-сыныптар',
      ru: '5–9 классы',
      en: 'Grades 5–9',
    },
    subjectTitle: {
      kk: '«Информатика және жасанды интеллект»',
      ru: '«Информатика и искусственный интеллект»',
      en: '"Computer Science and Artificial Intelligence"',
    },
    publisherMeta: {
      kk: 'Ы. Алтынсарин атындағы ҰБА · Астана, 2026 ж. · 48 б.',
      ru: 'НАО им. Ы. Алтынсарина · Астана, 2026 г. · 48 стр.',
      en: 'Altynsarin NAE · Astana, 2026 · 48 pp.',
    },
    pagesCount: 48,
    weeklyLoad: {
      kk: '5–9-сыныптар: аптасына 1 сағат, оқу жылында 34 сағат',
      ru: '5–9 классы: 1 час в неделю, 34 часа в учебном году',
      en: 'Grades 5–9: 1 hour/week, 34 hours/year',
    },
    strands: {
      kk: [
        '1. Компьютерлік жүйелер және желілер (аппарат, БҚ, желілер, бұлт, IP/DNS)',
        '2. Ақпараттық процестер және деректер (кодтау, графика, 3D, кестелер, санау жүйелері)',
        '3. Компьютерлік ойлау және программалау (Python, логика, модельдеу, PyGame, ЖИ негіздері)',
        '4. Денсаулық, қауіпсіздік және АКТ мен ЖИ-дің адамға әсері (этикет, код аудиті, біржақтылық)',
      ],
      ru: [
        '1. Компьютерные системы и сети (архитектура, ПО, сети, облако, IP/DNS)',
        '2. Информационные процессы и данные (кодирование, графика, 3D, таблицы, системы счисления)',
        '3. Компьютерное мышление и программирование (Python, логика, моделирование, PyGame, ИИ)',
        '4. Здоровье, безопасность и влияние ИКТ и ИИ на человека (авторское право, аудит кода, bias)',
      ],
      en: [
        '1. Computer Systems & Networks (hardware, OS, cloud, IP/DNS/protocols)',
        '2. Information Processes & Data (ASCII/Unicode, raster/vector/3D, spreadsheets, number bases)',
        '3. Computational Thinking & Programming (Python, logic gates, PyGame, AI probability)',
        '4. Health, Safety & Impact of ICT/AI (plagiarism, AI code audit, algorithmic bias & ethics)',
      ],
    },
    legalBasis: {
      kk: [
        'ҚР «Білім туралы» Заңы (27.07.2007 № 319-III)',
        'ҚР Оқу-ағарту министрінің МЖМБС № 348 бұйрығы (03.08.2022)',
        '№ 399 бұйрығы (16.09.2022) — 55-қосымша',
      ],
      ru: [
        'Закон РК «Об образовании» (27.07.2007 № 319-III)',
        'Приказ МП РК № 348 «Об утверждении ГОСО» (03.08.2022)',
        'Приказ МП РК № 399 (16.09.2022) — Приложение 55',
      ],
      en: [
        'Law of RK "On Education" (27.07.2007 № 319-III)',
        'Order № 348 of Minister of Education (03.08.2022, GOSO)',
        'Order № 399 (16.09.2022) — Appendix 55',
      ],
    },
    overview: {
      kk: '5–9-сыныптарда жасанды интеллект информатика бөлімдерімен кіріктіріліп оқытылады: деректер рөлі мен ЖИ этикасынан бастап ЖИ жазған Python кодын тексеруге, алгоритмдік біржақтылықты (bias) талдауға және ықтималдық сипатын түсінуге дейін көтеріледі.',
      ru: 'В 5–9 классах ИИ встроен сквозь разделы информатики: от роли данных и этикета к критическому аудиту кода от ИИ, выявлению алгоритмической предвзятости (bias), работе с таблицами/сетями и вероятностной природе нейросетей.',
      en: 'Integrates AI horizontally across informatics from Grade 5 to 9: progressing from data/plagiarism awareness to auditing AI-generated Python code, diagnosing algorithmic bias, networking (IP/DNS), and probabilistic AI models.',
    },
    grades: [
      {
        grade: 5,
        hoursLabel: { kk: '1–4 тоқсан · 34 сағат', ru: '1–4 четверти · 34 часа', en: 'Quarters 1–4 · 34 hours' },
        topics: [
          {
            id: 'g5-q1',
            quarter: 1,
            unit: { kk: 'Ақпарат және компьютер', ru: 'Информация и компьютер', en: 'Information & Computer' },
            topic: { kk: 'Эргономика, екілік код, іздеу операторлары, ЭЕМ буындары және ЖИ-ді БҚ-да қолдану', ru: 'Эргономика, двоичный код, операторы поиска, история ЭВМ и ИИ в ПО', en: 'Ergonomics, binary coding, search operators, computer generations & AI in apps' },
            codes: ['5.4.1.1', '5.2.1.1', '5.3.3.1', '5.1.1.1', '5.1.1.2'],
            isAiFocus: true,
            assessment: {
              kk: 'Жүйелік, қолданбалы, инструменталды БҚ жіктеуі; 2–3 тәуелсіз дереккөзді салыстыру; қазіргі программалардағы ЖИ рөлі.',
              ru: 'Классификация ПО (системное, прикладное, инструментальное), фильтрация и сравнение 2–3 источников, примеры ИИ в программах.',
              en: 'Distinguishes OS/application/developer software, refines search queries, and identifies AI features in modern tools.',
            },
            expectedResult: {
              kk: 'Жұмыс орнының эргономикасын баптайды, екілік кодтау негізін және ЭЕМ-нің 4 буынын түсінеді.',
              ru: 'Настраивает эргономику рабочего места, понимает двоичное представление данных и эволюцию ЭВМ.',
              en: 'Applies workspace ergonomics, explains binary encoding, and relates software categories to AI.',
            },
          },
          {
            id: 'g5-q2',
            quarter: 2,
            unit: { kk: 'Цифрлық кескіндер', ru: 'Цифровые изображения', en: 'Digital Images' },
            topic: { kk: 'Растрлық/векторлық графика (RGB/CMYK), қабаттар және нейрожелілерде кескін генерациясы', ru: 'Растр и вектор (RGB/CMYK), слои и влияние промпта в нейрографике', en: 'Raster vs Vector (RGB/CMYK), layers & generative AI prompts' },
            codes: ['5.2.2.1', '5.2.2.3', '5.2.2.2', '5.3.3.2'],
            isAiFocus: true,
            assessment: {
              kk: 'Экран (RGB) мен баспа (CMYK) таңдауын негіздеу; кіріс промпт параметрін өзгерту нәтижеге қалай әсер ететінін талдау.',
              ru: 'Выбор цветовой модели (RGB/CMYK), работа со слоями и анализ влияния изменения параметров входного промпта на генерацию.',
              en: 'Matches RGB vs CMYK to output media, manipulates layers, and tests how prompt edits change AI output.',
            },
            expectedResult: {
              kk: 'Қабаттармен растрлық кескін жасайды және бір сұраныстан әртүрлі генерация нәтижесі шығу себебін түсіндіреді.',
              ru: 'Редактирует многослойный растр и корректирует промпты для уточнения результата генерации.',
              en: 'Creates layered raster art and explains prompt sensitivity in generative graphics.',
            },
          },
          {
            id: 'g5-q3',
            quarter: 3,
            unit: { kk: 'Python (Turtle кітапханасы)', ru: 'Python (библиотека Turtle)', en: 'Python (Turtle Graphics)' },
            topic: { kk: 'Ақылды жүйелер мен алгоритм айырмасы, Turtle (goto, speed), for циклі және if–else', ru: 'Алгоритмы и умные системы, Turtle, цикл for и ветвление if–else', en: 'Rule-based algorithms vs smart systems, Turtle, for loops & if-else' },
            codes: ['5.3.3.3', '5.3.1.1', '5.3.1.2', '5.3.1.3', '5.3.1.4', '5.3.1.5'],
            isAiFocus: true,
            assessment: {
              kk: 'Қатаң ережелі алгоритм мен дауыстық көмекші (дерек талдау жүйесі) айырмасы; = мен == қателерін түзету; кірістірілген for циклі.',
              ru: 'Отличие алгоритма жёстких правил от интеллектуального помощника; отладка if-else (= vs ==) и циклов for.',
              en: 'Compares rule-based code to AI assistants; writes parameterized Python Turtle loops and conditionals.',
            },
            expectedResult: {
              kk: 'Координаталармен (goto), бояумен және цикл/тармақталумен ою-өрнектер мен фигуралар сызатын Python кодын жазады.',
              ru: 'Пишет компактный код рисования фигур и узоров в Turtle с условиями и циклами.',
              en: 'Programs geometric patterns in Python Turtle using loops and conditional branching.',
            },
          },
          {
            id: 'g5-q4',
            quarter: 4,
            unit: { kk: 'Мәтіндік құжаттар және цифрлық этикет', ru: 'Текстовые документы и цифровой этикет', en: 'Documents & AI Academic Integrity' },
            topic: { kk: 'Көпдеңгейлі тізім, сурет пен күрделі кестелер, плагиатсыз ЖИ этикеті', ru: 'Списки, сложные таблицы, «Цифровой этикет» и защита от плагиата при работе с ИИ', en: 'Lists, complex tables, citing AI & avoiding plagiarism' },
            codes: ['5.2.2.4', '5.2.2.5', '5.2.2.6', '5.4.2.1'],
            isAiFocus: true,
            assessment: {
              kk: 'Академиялық адалдық: ЖИ генерациялаған фрагментті сілтемемен белгілеу, оны толық жеке еңбегі ретінде ұсынбау және фактілерді тексеру.',
              ru: 'Соблюдение авторского права: использование ИИ для плана/структуры с маркировкой и проверкой фактов по учебникам.',
              en: 'Marks AI-assisted text properly, avoids verbatim plagiarism, and verifies AI facts against textbooks.',
            },
            expectedResult: {
              kk: 'Күрделі кестелерді пішімдейді (ұяшық біріктіру) және оқу үдерісінде нейрожелілермен «цифрлық әдеп» ережесін тұжырымдайды.',
              ru: 'Оформляет структурированные таблицы и формулирует личные правила этичной работы с нейросетями.',
              en: 'Formats structured tables and follows explicit digital ethics when drafting documents.',
            },
          },
        ],
      },
      {
        grade: 6,
        hoursLabel: { kk: '1–4 тоқсан · 34 сағат', ru: '1–4 четверти · 34 часа', en: 'Quarters 1–4 · 34 hours' },
        topics: [
          {
            id: 'g6-q1',
            quarter: 1,
            unit: { kk: 'Компьютерлік жүйелер және қауіпсіздік', ru: 'Системы, данные в ИИ и безопасность', en: 'Systems, AI Data Role & Cyber Hygiene' },
            topic: { kk: 'Фишинг/буллинг салдары, Дерек–Ақпарат–Білім және ЖИ, RAM/ROM/кэш/CPU, файл жүйесі', ru: 'Ответственность в сети, Данные–Информация–Знания в ИИ, RAM/ROM/кэш и ФС', en: 'Online safety, Data-Info-Knowledge in AI, RAM/ROM/cache & FS' },
            codes: ['6.4.1.1', '6.3.3.1', '6.1.1.1', '6.1.1.2'],
            isAiFocus: true,
            assessment: {
              kk: 'Датасет сапасы (қате, шу, біржақтылық) ЖИ болжамына қалай әсер ететіні; RAM vs ROM, кэш-жад пен тактілік жиілік рөлі.',
              ru: 'Анализ влияния качества/зашумлённости датасета на предсказания ИИ; сравнение RAM, ROM, кэш-памяти и характеристик ЦП.',
              en: 'Evaluates how noisy/biased datasets skew AI outputs; compares RAM, ROM, cache, and CPU specs.',
            },
            expectedResult: {
              kk: 'Желідегі қауіпке әрекет ету алгоритмін біледі; сапасыз деректің ЖИ қатесіне әкелетінін мысалмен дәлелдейді.',
              ru: 'Различает факты, контекст и закономерности; организует иерархию папок с учётом расширений.',
              en: 'Distinguishes data/info/knowledge, explains CPU/memory hierarchy, and manages file extensions safely.',
            },
          },
          {
            id: 'g6-q2',
            quarter: 2,
            unit: { kk: 'Векторлық графика', ru: 'Векторная графика', en: 'Vector Graphics' },
            topic: { kk: 'Растр vs вектор (.svg/.cdr), Pen tool, Безье қисықтары, түйіндер және қабаттар', ru: 'Растр vs вектор, Pen tool, кривые Безье, узлы и группировка слоёв', en: 'Vector advantages, Pen tool, Bezier curves & node editing' },
            codes: ['6.2.2.1', '6.2.2.2', '6.2.2.3'],
            assessment: {
              kk: 'Логотип/баннер үшін формат таңдау, түйін түрлері мен Безье бағыттауыштарын реттеу, артық түйін қатесін түзету.',
              ru: 'Оценка масштабируемости, перевод примитивов в кривые, настройка сегментов и порядка наложения слоёв.',
              en: 'Justifies vector vs raster choice, builds logos with Pen tool, and edits Bezier nodes and layer order.',
            },
            expectedResult: {
              kk: 'Геометриялық примитивтер мен қалам құралынан сапасы жоғалмайтын векторлық логотип және инфографика элементін жасайды.',
              ru: 'Создаёт целостное векторное изображение из сгруппированных и отредактированных контуров.',
              en: 'Produces clean scalable vector illustrations and grouped icons.',
            },
          },
          {
            id: 'g6-q3',
            quarter: 3,
            unit: { kk: 'Python тілінде программалау', ru: 'Программирование на Python', en: 'Python Programming' },
            topic: { kk: 'Escape (\\n, \\\"), типтер (str/int/float/bool), // және % амалдары, int(input()) және f-жолдар', ru: 'Escape-последовательности, типы данных, // и %, int(input()) и f-strings', en: 'Escape sequences, data types, // and % operators & f-strings' },
            codes: ['6.3.1.1', '6.2.1.1', '6.3.1.2', '6.3.1.3', '6.3.1.4'],
            assessment: {
              kk: 'Айнымалыға мағыналы атау беру, 5 пен "5" айырмасы, бүтін бөлу (//) мен қалдық (%), f"Мәтін {var}" пішімі.',
              ru: 'Осмысленные имена переменных, приоритет операций, преобразование int(input()) и современное форматирование f-строк.',
              en: 'Checks type conversion int(input()), integer/modulo division, escape formatting, and modern f-strings.',
            },
            expectedResult: {
              kk: 'Пайдаланушыдан дерек сұрап, f-жолдар арқылы мағыналы жауап беретін шағын калькулятор немесе сауалнама жазады.',
              ru: 'Разрабатывает интерактивные скрипты с корректным выводом и расчётами по арифметическим формулам.',
              en: 'Builds interactive CLI calculators and surveys using typed inputs and f-string output.',
            },
          },
          {
            id: 'g6-q4',
            quarter: 4,
            unit: { kk: 'Презентациялар және жобаны қорғау', ru: 'Презентации, инфографика и защита проекта', en: 'Slides, Infographics & Source Verification' },
            topic: { kk: 'Слайд бірізділігі, диаграмма, фигуралар логикасы, «Трансформация», «Цифрлық детектив» (2–3 дереккөз)', ru: 'Единый стиль слайдов, диаграммы, булевы операции с фигурами, Morph и фактчекинг', en: 'Slide consistency, charts, shape boolean ops, Morph & digital detective' },
            codes: ['6.2.2.4', '6.2.2.5', '6.2.2.6', '6.2.2.7', '6.4.2.1'],
            isAiFocus: true,
            assessment: {
              kk: 'Шектен тыс ұшып шығатын анимацияға жол бермеу; «Уикипедия + ресми сайт + ЖИ жауабы» салыстыруы арқылы галлюцинацияны анықтау.',
              ru: 'Техническая точность эффекта «Трансформация»; сравнение выдачи поиска, ИИ и 2–3 проверенных источников.',
              en: 'Enforces purposeful Morph transitions and requires cross-checking AI answers against 2–3 verified sources.',
            },
            expectedResult: {
              kk: 'Дерекке негізделген инфографика мен диаграмма құрады және жобасын 2–3 сенімді дереккөзбен қорғайды.',
              ru: 'Обосновывает достоверность данных проекта, отсеивая рекламные ссылки и вымысел ИИ.',
              en: 'Defends data-driven presentations backed by multiple reliable primary sources.',
            },
          },
        ],
      },
      {
        grade: 7,
        hoursLabel: { kk: '1–4 тоқсан · 34 сағат', ru: '1–4 четверти · 34 часа', en: 'Quarters 1–4 · 34 hours' },
        topics: [
          {
            id: 'g7-q1',
            quarter: 1,
            unit: { kk: 'Ақпаратты өлшеу және қауіпсіздік', ru: 'Измерение информации и киберзащита', en: 'Information Measurement & Security' },
            topic: { kk: '2FA/антивирус/архивтеу, бит–ТБ (1024), алфавиттік тәсіл және ASCII/Unicode кодтау', ru: '2FA и резервные копии, перевод единиц (1024), алфавитный подход и ASCII/Unicode', en: '2FA/backups, storage units (1024), information volume & ASCII/Unicode' },
            codes: ['7.4.1.1', '7.2.1.1', '7.2.1.2', '7.2.1.3'],
            assessment: {
              kk: 'Бит пен байтты шатастырмау, неге 1024 қолданылады, бос орынның салмағы, 8×8 монохромды кескінді 0/1-мен кодтау.',
              ru: 'Различие ASCII (1 байт) и Unicode (2–4 байта), расчёт веса сообщений и кодирование монохромного пиксельного рисунка.',
              en: 'Prevents bit/byte confusion, computes alphabet weight, and encodes 8x8 monochrome icons.',
            },
            expectedResult: {
              kk: 'Қос факторлы қорғанысты баптайды, екілік дәрежелермен көлем есептейді және мәтін/суретті декодтайды.',
              ru: 'Настраивает 2FA, переводит гигабайты в мегабайты в уме и кодирует битовые матрицы.',
              en: 'Configures 2FA, converts storage units accurately, and encodes/decodes ASCII/Unicode and bitmaps.',
            },
          },
          {
            id: 'g7-q2',
            quarter: 2,
            unit: { kk: '3D-модельдеу', ru: '3D-моделирование и анимация', en: '3D Modeling & Keyframe Animation' },
            topic: { kk: 'Медицина/сәулеттегі 3D, примитивтер мен айналу денелері, Keyframe анимациясы', ru: 'Применение 3D, примитивы и тела вращения, таймлайн и ключевые кадры', en: '3D industry uses, primitives & lathe objects, keyframe timeline' },
            codes: ['7.3.2.1', '7.1.1.1', '7.3.2.2'],
            assessment: {
              kk: 'Айналу денелерін құру логикасы (профильден ваза/шахмат), пропорцияны сақтау және екі кілттік кадр арасындағы тегіс қозғалыс.',
              ru: 'Соблюдение пропорций без хаотичного пересечения граней; плавность орбиты, масштаба и позиции на таймлайне.',
              en: 'Evaluates rotational solid logic, mesh proportions, and smooth keyframe interpolation.',
            },
            expectedResult: {
              kk: 'Статикалық 3D-бұйым модельдейді және нысан қасиеттері уақыт бойынша өзгеретін қысқа 3D ролик жасайды.',
              ru: 'Собирает 3D-модель сложного предмета и настраивает анимационный ролик по ключевым кадрам.',
              en: 'Creates clean static 3D assemblies and keyframe-animated 3D clips.',
            },
          },
          {
            id: 'g7-q3',
            quarter: 3,
            unit: { kk: 'Python: шешім қабылдау және ЖИ кодының аудиті', ru: 'Python: ветвления, функции, СППР и аудит кода ИИ', en: 'Python: Functions, Decision Systems & AI Code Audit' },
            topic: { kk: 'if–elif–else, and/or/not, def/return, сарапшы жүйесі және ЖИ кодының қауіпсіздік аудиті', ru: 'if-elif-else, библиотеки, def/return, системы принятия решений и аудит кода ИИ', en: 'Conditionals, functions, expert systems & auditing AI code' },
            codes: ['7.3.1.1', '7.3.1.2', '7.3.1.3', '7.3.1.4', '7.3.3.1', '7.4.2.1'],
            isAiFocus: true,
            assessment: {
              kk: 'print vs return айырмасы; логикалық қатесі бар дайын ЖИ-кодты талдап, мағыналық/қауіпсіздік ақауын табу (код аудиті).',
              ru: 'Понимание, что интеллектуальная система — это набор правил и данных; критический аудит синтаксически верного, но логически ошибочного кода ИИ.',
              en: 'Tests def/return design and critical auditing of AI-generated Python code for logic/safety bugs.',
            },
            expectedResult: {
              kk: 'Шарттар мен деректер негізінде шағын шешім қабылдау жүйесін құрады және ЖИ кодын тексермей қоспайды.',
              ru: 'Моделирует простую систему принятия решений и исправляет скрытые логические ошибки в коде нейросети.',
              en: 'Builds rule-based decision helpers and inspects AI-generated scripts before running them.',
            },
          },
          {
            id: 'g7-q4',
            quarter: 4,
            unit: { kk: 'Электрондық кестелер', ru: 'Электронные таблицы', en: 'Spreadsheets' },
            topic: { kk: 'Дерек типі (күн/валюта), абсолютті ($) және салыстырмалы сілтеме, шартты пішімдеу және диаграммалар', ru: 'Типы ячеек, абсолютные ($) и относительные ссылки, условное форматирование и диаграммы', en: 'Cell types, $ absolute refs, conditional formatting & charts' },
            codes: ['7.2.2.1', '7.2.2.2', '7.2.2.3', '7.2.2.4'],
            assessment: {
              kk: '«тг» сөзін қолмен жазбай валюта пішімін қолдану; формуланы созу кезінде $ белгісін бекіту; дұрыс диаграмма түрін таңдау.',
              ru: 'Форматирование валюты/даты, понимание сдвига ссылок при автозаполнении и выбор типа диаграммы под задачу.',
              en: 'Verifies true currency/date types, $ cell locking on fill-down, visual rules, and readable charts.',
            },
            expectedResult: {
              kk: 'Шартты пішімдеу арқылы рекордтар мен қателерді автоматты белгілейтін интерактивті кесте жасайды.',
              ru: 'Строит таблицу с универсальными формулами, цветовой индикацией и корректными диаграммами анализа.',
              en: 'Produces automated spreadsheets with mixed references, conditional alerts, and analytical charts.',
            },
          },
        ],
      },
      {
        grade: 8,
        hoursLabel: { kk: '1–4 тоқсан · 34 сағат', ru: '1–4 четверти · 34 часа', en: 'Quarters 1–4 · 34 hours' },
        topics: [
          {
            id: 'g8-q1',
            quarter: 1,
            unit: { kk: 'Санау жүйелері және ЖИ біржақтылығы', ru: 'Системы счисления и алгоритмическая предвзятость (bias)', en: 'Number Bases & Algorithmic Bias' },
            topic: { kk: 'Алгоритмнің ауытқуы (bias), 2/8/10/16 жүйелеріне аудару және бағандық арифметика', ru: 'Алгоритмическая предвзятость (bias), перевод 2/8/10/16 и арифметика в столбик', en: 'AI bias & discrimination cases, base 2/8/10/16 conversions & arithmetic' },
            codes: ['8.4.2.1', '8.2.1.1', '8.2.1.2'],
            isAiFocus: true,
            assessment: {
              kk: 'Теңгерімсіз датасет пен дискриминация арасындағы байланыс (кредит скорингі, бет тану); ондыққа аудармай екілік/сегіздік/16-лық жүйеде қосу-азайту.',
              ru: 'Причинно-следственная связь между несбалансированной выборкой и ошибками ИИ; прямой расчёт в столбик без перевода в 10-ную.',
              en: 'Explains how unbalanced datasets cause discrimination and performs direct arithmetic in bases 2, 8, and 16.',
            },
            expectedResult: {
              kk: 'Алгоритмдік ауытқу мысалдарын талдайды және A–F таңбаларымен он алтылық есептеулерді қатесіз орындайды.',
              ru: 'Описывает сценарии предвзятости ИИ и вручную переводит/складывает числа в позиционных системах.',
              en: 'Diagnoses biased AI data examples and computes binary/octal/hex conversions accurately.',
            },
          },
          {
            id: 'g8-q2',
            quarter: 2,
            unit: { kk: 'Кестелерде модельдеу және ЖИ белгілері', ru: 'Моделирование процессов в таблицах и признаки (features) в ИИ', en: 'Spreadsheet Modeling & ML Features' },
            topic: { kk: 'СУММЕСЛИ/ЕСЛИ/И/ИЛИ/СРЗНАЧ, дерек «белгілері» (features) және GIGO қағидаты', ru: 'Математические/логические/статистические функции, features ИИ и принцип GIGO', en: 'SUMIF/IF/AND/OR/AVERAGE, AI features & GIGO modeling' },
            codes: ['8.2.2.1', '8.2.2.2', '8.2.2.3', '8.3.3.1', '8.3.2.1'],
            isAiFocus: true,
            assessment: {
              kk: 'Кестеден шуды алып нақты болжам белгілерін (features) бөлу; «Garbage In, Garbage Out» — дерек толықтығының модельге әсері.',
              ru: 'Комбинирование ЕСЛИ(И(...)), выделение значимых столбцов (features) для модели ИИ и проверка принципа GIGO.',
              en: 'Nests logical spreadsheet functions, isolates predictive features from noise, and demonstrates GIGO effects.',
            },
            expectedResult: {
              kk: '«Егер... болса» сценарийін талдайтын кестелік модель құрып, қате деректің болжамды бұрмалайтынын дәлелдейді.',
              ru: 'Строит рабочую модель прогнозирования/бюджета и объясняет искажения при неполных входных данных.',
              en: 'Builds "what-if" spreadsheet models and demonstrates how bad input data skews predictions.',
            },
          },
          {
            id: 'g8-q3',
            quarter: 3,
            unit: { kk: 'Python: файлдар, циклдер және болжамды модельдеу', ru: 'Python: файлы, циклы, трассировка и прогнозное моделирование', en: 'Python: Files, Loops, Tracing & Data Prediction' },
            topic: { kk: 'Файл, split/join/map, for/while, break/continue/else, трассировка және дерекке негізделген болжам', ru: 'Файлы, split/join/map, циклы, трассировка и простое прогнозирование на Python', en: 'File I/O, split/join/map, loop control, trace tables & forecasting' },
            codes: ['8.3.1.1', '8.3.1.2', '8.3.1.3', '8.3.1.4', '8.3.1.5', '8.3.3.2'],
            isAiFocus: true,
            assessment: {
              kk: 'Трассировка кестесін қолмен толтыру; кірістірілген циклдер; ауыр ML кітапханасынсыз цикл мен файл арқылы қарапайым болжам жасау.',
              ru: 'Логика else после цикла, ручная трассировка итераций, вложенные циклы и алгоритмический прогноз по файлу данных.',
              en: 'Hand-traces loop variables, builds nested iterations, and forecasts trends from file records in pure Python.',
            },
            expectedResult: {
              kk: 'Файлдан температура/баға дерегін оқып, өңдеп келесі қадамға болжам шығаратын скрипт жазады.',
              ru: 'Создаёт скрипт чтения, преобразования (split/map/join) и расчёта прогноза на следующий шаг.',
              en: 'Writes Python scripts that ingest data files, trace iterations, and output simple step forecasts.',
            },
          },
          {
            id: 'g8-q4',
            quarter: 4,
            unit: { kk: 'Компьютерлік желілер және бұлт', ru: 'Компьютерные сети, безопасность и облако', en: 'Networks, Security & Cloud Collaboration' },
            topic: { kk: 'LAN/WAN/PAN, топологиялар, антивирус vs брандмауэр және бұлттық этикет', ru: 'LAN/WAN/PAN, топологии, файрвол vs антивирус и совместная работа в облаке', en: 'LAN/WAN/PAN, topologies, firewalls & cloud etiquette' },
            codes: ['8.1.2.1', '8.1.1.1', '8.1.2.2', '8.1.2.3'],
            assessment: {
              kk: 'Зиянды файлды табатын антивирус пен трафикті сүзетін брандмауэр айырмасы; бұлттық құжатта «Пікір/Ұсыныс» режимі.',
              ru: 'Классификация сетей и топологий (звезда, шина, кольцо); права доступа (читатель/комментатор/редактор) и этикет правки.',
              en: 'Separates antivirus from firewall traffic filtering; enforces Read/Comment/Edit roles and suggestion etiquette.',
            },
            expectedResult: {
              kk: 'Желі түрін/топологиясын ажыратады, брандмауэр таңдайды және сыныптастарымен нақты уақытта бұлттық жоба өңдейді.',
              ru: 'Правильно выбирает средства защиты трафика и организует безопасное совместное редактирование документов.',
              en: 'Classifies networks, picks appropriate traffic guards, and collaborates cleanly in cloud docs.',
            },
          },
        ],
      },
      {
        grade: 9,
        hoursLabel: { kk: '1–4 тоқсан · 34 сағат', ru: '1–4 четверти · 34 часа', en: 'Quarters 1–4 · 34 hours' },
        topics: [
          {
            id: 'g9-q1',
            quarter: 1,
            unit: { kk: 'Компьютерлік желілер және ЖИ этикасы', ru: 'Этические последствия ИИ и сетевые протоколы', en: 'AI Societal Ethics & Network Protocols' },
            topic: { kk: 'ЖИ-дің әлеуметтік-этикалық салдары, IP/TCP/FTP/HTTPS, желі маскасы, DNS және V=I/t', ru: 'Социальные риски ИИ, протоколы, IPv4 и маска подсети, DNS и пропускная способность V=I/t', en: 'AI societal impact, IP/TCP/FTP/HTTPS, subnet mask, DNS & V=I/t bandwidth' },
            codes: ['9.4.2.1', '9.1.2.1', '9.1.2.2', '9.1.2.3', '9.1.2.4'],
            isAiFocus: true,
            assessment: {
              kk: '«Бұл үшін кім жауап береді?» талдауы (жауапкершілік, әділдік, ашықтық); маскамен хост/желі адресін есептеу; V=I/t есептері.',
              ru: 'Аргументация этических дилемм ИИ (медицина, финансы); бинарный расчёт адреса сети по маске, иерархия DNS и формула V=I/t.',
              en: 'Evaluates accountability/fairness in AI domains, computes subnet network IDs, decomposes DNS tiers, and calculates transfer time.',
            },
            expectedResult: {
              kk: 'IPv4-ке маска қолданады, DNS ағаш құрылымын түсіндіреді және ЖИ шешімінің ашықтығын негіздейді.',
              ru: 'Различает функции IP и TCP, рассчитывает время передачи файла и объясняет риски алгоритмической несправедливости.',
              en: 'Applies subnet masks, traces DNS resolution, calculates transfer durations, and argues AI transparency.',
            },
          },
          {
            id: 'g9-q2',
            quarter: 2,
            unit: { kk: 'Компьютердің логикалық негіздері және ЖИ ықтималдығы', ru: 'Логика компьютера и вероятностная природа ИИ', en: 'Digital Logic & Probabilistic AI Systems' },
            topic: { kk: 'XOR, импликация, 2ⁿ ақиқат кестесі, логикалық вентильдер/сызбалар және ЖИ-дің ықтималдық сипаты', ru: 'Логические операции, таблицы истинности (2ⁿ), вентили и вероятностный характер нейросетей', en: 'Logic ops (XOR/imp), truth tables, logic gates & AI probability' },
            codes: ['9.2.1.1', '9.2.1.2', '9.3.2.1', '9.3.2.2', '9.3.3.1'],
            isAiFocus: true,
            assessment: {
              kk: 'Амал басымдығы (Жақша→ЕМЕС→ЖӘНЕ→НЕМЕСЕ); қатаң алгоритм (2+2=4) пен сенімділік пайызымен есептейтін нейрожелі айырмасы.',
              ru: 'Синтез логических схем по формуле и обратно; понимание, что нейросеть не «знает» ответ, а вычисляет вероятность (классификация/прогноз/генерация).',
              en: 'Converts boolean expressions to gate circuits; contrasts deterministic math with probabilistic AI confidence scores.',
            },
            expectedResult: {
              kk: 'Логикалық сызба құрып шығыс сигналын есептейді және ЖИ-ді «сиқыр» емес статистикалық құрал ретінде түсіндіреді.',
              ru: 'Строит таблицы истинности, схемы на вентилях (AND/OR/NOT/XOR) и объясняет ошибки нейросети низкой вероятностью.',
              en: 'Builds truth tables and gate diagrams, and explains classification/prediction/generation via statistical probability.',
            },
          },
          {
            id: 'g9-q3',
            quarter: 3,
            unit: { kk: 'Python: жолдар, тізімдер және кортеждер', ru: 'Python: строки, списки и кортежи', en: 'Python: Strings, Lists & Tuples' },
            topic: { kk: 'find/rfind/count/replace, кесінділер (s[:5], [::-1]), .sort() vs sorted() және immutable кортеж', ru: 'Строковые методы, срезы, .sort() vs sorted() и неизменяемость кортежей (tuple)', en: 'String methods, slicing, .sort() vs sorted() & immutable tuples' },
            codes: ['9.3.1.1', '9.3.1.2', '9.3.1.3', '9.3.1.4', '9.3.1.5'],
            assessment: {
              kk: 'Жол мен кортеждің өзгермейтіндігі; оң жақ шекара кірмейтін кесінді және теріс индекс; .sort() мен sorted() айырмасы.',
              ru: 'Осознанный выбор между изменяемым list и защищённым tuple, работа со срезами с шагом [::2] и [::-1].',
              en: 'Applies slicing boundaries, differentiates in-place .sort() from sorted(), and protects constants using tuples.',
            },
            expectedResult: {
              kk: 'Email доменін бөліп алады, тізімді сұрыптайды және тұрақты деректерді tuple арқылы қорғайды.',
              ru: 'Очищает и извлекает подстроки, грамотно выбирает структуру хранения данных под задачу.',
              en: 'Parses strings cleanly, manipulates list slices, and justifies tuple immutability.',
            },
          },
          {
            id: 'g9-q4',
            quarter: 4,
            unit: { kk: 'PyGame 2D-ойын жобасы', ru: 'Разработка 2D-игры на PyGame', en: '2D Game Development (PyGame)' },
            topic: { kk: 'pygame.draw, PNG спрайт және blit, пернетақта/тінтуір оқиғалары, соқтығысу және қорытынды ойын', ru: 'Координаты (0,0), спрайты PNG и blit, события и столкновения в итоговой 2D-игре', en: 'Canvas coordinates, PNG sprites/blit, events, collisions & capstone game' },
            codes: ['9.2.2.1', '9.2.2.2', '9.2.2.3', '9.2.2.4'],
            assessment: {
              kk: 'Сол жоғарғы (0,0) осі, scale/blit айырмасы, «телепортация» емес бірқалыпты ойын циклі мен collision өңдеу.',
              ru: 'Отсутствие белых рамок (прозрачный PNG), ограничение выхода за экран и цельность итоговой игры с комментариями к коду.',
              en: 'Verifies smooth frame-loop movement, boundary clamping, collision states, and clean commented capstone code.',
            },
            expectedResult: {
              kk: 'Дайын сценарий бойынша қатесіз жұмыс істейтін шағын 2D-ойын әзірлеп, кодын түсіндіре алады.',
              ru: 'Создаёт и защищает работоспособную мини-игру в PyGame, умеет оперативно изменять её параметры.',
              en: 'Delivers a bug-free interactive PyGame mini-game and demonstrates live code tuning.',
            },
          },
        ],
      },
    ],
  },
  {
    id: '10-11',
    gradesLabel: {
      kk: '10–11-сыныптар',
      ru: '10–11 классы',
      en: 'Grades 10–11',
    },
    subjectTitle: {
      kk: '«Информатика және жасанды интеллект»',
      ru: '«Информатика и искусственный интеллект»',
      en: '"Computer Science and Artificial Intelligence"',
    },
    publisherMeta: {
      kk: 'Ы. Алтынсарин атындағы ҰБА · Астана, 2026 ж. · 30 б.',
      ru: 'НАО им. Ы. Алтынсарина · Астана, 2026 г. · 30 стр.',
      en: 'Altynsarin NAE · Astana, 2026 · 30 pp.',
    },
    pagesCount: 30,
    weeklyLoad: {
      kk: '10–11-сыныптар: аптасына 2 сағат, оқу жылында 68 сағат',
      ru: '10–11 классы: 2 часа в неделю, 68 часов в учебном году',
      en: 'Grades 10–11: 2 hours/week, 68 hours/year',
    },
    strands: {
      kk: [
        '1. Деректерді басқару және жасанды интеллект (ML, Перцептрон, Нейрожелі, SQL, Python Full-Stack)',
        '2. Алгоритмдеу және программалау (Рекурсия, Big O сұрыптау, графтар BFS/DFS)',
        '3. Бағдарламалық өнімдерді жобалау және әзірлеу (HTML/CSS Flexbox/Grid, IT StartUp, XR, мобильді қосымша)',
        '4. Ақпараттық қауіпсіздік және аппараттық қамтамасыз ету (RSA, блокчейн/XOR хеш, VPN, CPU x86/ARM)',
      ],
      ru: [
        '1. Управление данными и ИИ (ML, Перцептрон, Нейросети, MSE/Backprop, SQL + Flask)',
        '2. Алгоритмизация и программирование (Рекурсия, сортировки O(n²), графы BFS/DFS)',
        '3. Проектирование и разработка ПО (HTML/CSS Flexbox/Grid, IT StartUp, VR/AR/MR, мобильные приложения)',
        '4. Информационная безопасность и архитектура (CIA, RSA, блокчейн/XOR-хеш, VPN, CPU x86/ARM)',
      ],
      en: [
        '1. Data Management & AI (ML, Perceptron, Neural Nets, MSE/Backprop, SQL & Flask)',
        '2. Algorithms & Programming (Recursion, Sorting O(n²), Graphs BFS/DFS)',
        '3. Software Design & Engineering (HTML/CSS Flexbox/Grid, IT StartUp, XR, Mobile Apps)',
        '4. InfoSec & Hardware Architecture (CIA, RSA, Blockchain/XOR, VPN, Logic & CPU x86/ARM)',
      ],
    },
    legalBasis: {
      kk: [
        'ҚР «Білім туралы» Заңы (27.07.2007 № 319-III)',
        'ҚР Оқу-ағарту министрінің МЖМБС № 348 бұйрығы (03.08.2022)',
        '№ 500 ҮОЖ (08.11.2012) және № 399 бұйрығы — 108-қосымша',
      ],
      ru: [
        'Закон РК «Об образовании» (27.07.2007 № 319-III)',
        'Приказ МП РК № 348 «Об утверждении ГОСО» (03.08.2022)',
        'Типовые учебные планы № 500 и Приказ № 399 — Приложение 108',
      ],
      en: [
        'Law of RK "On Education" (27.07.2007 № 319-III)',
        'Order № 348 of Minister of Education (03.08.2022, GOSO)',
        'Study Plan Order № 500 & Order № 399 — Appendix 108',
      ],
    },
    overview: {
      kk: 'Жоғары сыныптарда ЖИ жүйелі тереңдетіледі: 10-сыныпта перцептрон, k-means, k-NN, сызықтық регрессия және Full-stack (HTML/CSS + SQLite + Flask), ал 11-сыныпта нейрондық желілер, ReLU/Sigmoid, MSE, backpropagation, графтар, RSA/блокчейн, x86/ARM және XR/мобильді қосымшалар оқытылады.',
      ru: 'В старшей школе курс выходит на инженерный уровень: 10 класс охватывает ML-алгоритмы, перцептрон в таблицах, сортировки и Full-stack (Flask + SQLite), а 11 класс — многослойные нейросети (ReLU/Sigmoid, MSE, backpropagation), графы BFS/DFS, RSA/блокчейн, x86/ARM, XR и мобильные приложения.',
      en: 'Delivers engineering depth across senior grades: Grade 10 spans ML algorithms, spreadsheets Perceptron, sorting, and Flask+SQLite full-stack web dev; Grade 11 covers Neural Networks, MSE/Backpropagation, BFS/DFS graphs, RSA/Blockchain, x86/ARM CPU, XR, and mobile app prototyping.',
    },
    grades: [
      {
        grade: 10,
        hoursLabel: { kk: '1–4 тоқсан · 68 сағат', ru: '1–4 четверти · 68 часов', en: 'Quarters 1–4 · 68 hours' },
        topics: [
          {
            id: 'g10-q1',
            quarter: 1,
            unit: { kk: 'Жасанды интеллект', ru: 'Искусственный интеллект и ML', en: 'Artificial Intelligence & ML' },
            topic: { kk: 'ЖИ тарихы, ML ұғымдары, Перцептрон (Хевисайд) және k-means / k-NN / сызықтық регрессияны кестеде модельдеу', ru: 'История ИИ, 5 понятий ML, перцептрон (Хевисайд) и k-means / k-NN / регрессия в таблицах', en: 'AI history, ML concepts, Perceptron (Heaviside) & k-means / k-NN / linear regression' },
            codes: ['10.1.2.1', '10.1.2.2', '10.1.2.3', '10.1.2.4', '10.1.2.5', '10.1.2.6'],
            isAiFocus: true,
            assessment: {
              kk: '«ЖИ қысы/көктемі» мен Big Data байланысы; Excel/Sheets-те сумматор мен шектік функцияны модельдеп салмақ өзгерту; мұғаліммен/мұғалімсіз/нығайтумен оқыту.',
              ru: 'Различие 3 парадигм обучения, математическая модель перцептрона в Excel/Sheets и построение линии тренда/кластеров.',
              en: 'Links AI winters/springs to compute & Big Data; models perceptron weights and clustering/regression in spreadsheets.',
            },
            expectedResult: {
              kk: 'Перцептронның жұмыс істейтін кестелік моделін құрады; кластерлеу және тренд болжамын формулалармен көрсетеді.',
              ru: 'Строит действующий перцептрон в электронных таблицах и классифицирует кейсы ML-алгоритмов.',
              en: 'Builds a working spreadsheet perceptron and solves clustering/regression tasks.',
            },
          },
          {
            id: 'g10-q2',
            quarter: 2,
            unit: { kk: 'Алгоритмдеу және программалау (Python)', ru: 'Алгоритмизация и программирование (Python)', en: 'Algorithms & Python' },
            topic: { kk: 'Рекурсия (итерациямен салыстыру, RecursionError) және сұрыптау алгоритмдері (көпіршікті, таңдау, кірістіру)', ru: 'Рекурсия vs итерация и 3 алгоритма сортировки O(n²) с нуля на Python', en: 'Recursion vs iteration & 3 O(n²) sorting algorithms in Python' },
            codes: ['10.2.1.1', '10.2.1.2', '10.2.2.1', '10.2.2.2'],
            assessment: {
              kk: 'Шақырулар стегі және базалық аяқталу шарты; үш сұрыптауды қолмен трассалау және Big O O(n²) тиімділігін талдау.',
              ru: 'Обязательное условие выхода (базовый случай), ручная трассировка массивов и оценка асимптотики O(n²).',
              en: 'Prevents RecursionError with base cases, hand-traces arrays, and compares O(n²) sorting behavior.',
            },
            expectedResult: {
              kk: 'Факториал/Фибоначчи рекурсиясын және 3 сұрыптау алгоритмін нөлден бастап Python тілінде жазады.',
              ru: 'Реализует рекурсивные функции и все три сортировки «с нуля» через циклы и a, b = b, a.',
              en: 'Writes working recursive solvers and implements bubble, selection, and insertion sorts from scratch.',
            },
          },
          {
            id: 'g10-q3',
            quarter: 3,
            unit: { kk: 'Web-жобалау (HTML & CSS)', ru: 'Web-проектирование (HTML & CSS)', en: 'Web Design (HTML & CSS)' },
            topic: { kk: 'HTML5 құрылым, медиа/сілтемелер, colspan/rowspan кестелері, CSS Box Model, Flexbox/Grid және веб-қосымша', ru: 'HTML-семантика, таблицы (colspan/rowspan), Box Model, Flexbox / CSS Grid и макет сайта', en: 'HTML semantics, colspan/rowspan tables, Box Model & Flexbox/Grid layouts' },
            codes: ['10.3.1.1', '10.3.1.2', '10.3.1.3', '10.3.1.4', '10.3.1.5'],
            assessment: {
              kk: 'Валидті тегтер, src/alt/controls атрибуттары, padding/border/margin (Box Model) және Flexbox осьтері (justify-content / align-items).',
              ru: 'Чистота разметки, относительные/абсолютные пути, понимание блочной модели и адаптивной вёрстки через Flexbox/Grid.',
              en: 'Enforces valid semantic HTML, Box Model spacing, and responsive layout via Flexbox/Grid.',
            },
            expectedResult: {
              kk: 'Медиа, күрделі кесте және заманауи CSS торы бар бейімделгіш веб-қосымша макетін жасайды.',
              ru: 'Разрабатывает полноценный эстетичный лендинг или справочник с сеткой Grid и медиаконтентом.',
              en: 'Ships a multi-section responsive web layout integrating tables, media, and modern CSS.',
            },
          },
          {
            id: 'g10-q4',
            quarter: 4,
            unit: { kk: 'Деректер базасы (SQL) және Full-stack (Flask + SQLite)', ru: 'Базы данных (SQL) и Full-stack разработка (Flask + SQLite)', en: 'Databases (SQL) & Full-Stack (Flask + SQLite)' },
            topic: { kk: 'Реляциялық ДҚ (1:1, 1:N, N:N), CREATE/INSERT/UPDATE/DELETE, SELECT/WHERE/ORDER BY және Python Flask сервері', ru: 'Реляционные БД, SQL-запросы, защита WHERE и Full-stack цикл HTML→Flask→SQLite', en: 'Relational keys, SQL CRUD & queries, and Flask+SQLite full-stack app' },
            codes: ['10.1.1.1', '10.1.1.2', '10.1.1.3', '10.1.1.4', '10.3.1.6'],
            assessment: {
              kk: 'PK/FK айырмасы; UPDATE/DELETE-те WHERE міндеттілігі; @app.route, POST request.form және параметрленген SQL курсоры.',
              ru: 'Связка «Клиент – Сервер – БД», безопасная передача параметров в SQLite (защита от ошибок) и вывод записей в браузер.',
              en: 'Verifies PK/FK relations, WHERE safety, Flask POST routing, and parameterized SQLite queries.',
            },
            expectedResult: {
              kk: 'HTML-формадан дерек қабылдап, SQLite-қа сақтап, қайта көрсететін толыққанды Full-stack веб-жоба әзірлейді.',
              ru: 'Создаёт работающее Full-stack приложение (например, систему онлайн-тестирования) на Flask и SQLite.',
              en: 'Delivers an end-to-end HTML + Flask + SQLite web application.',
            },
          },
        ],
      },
      {
        grade: 11,
        hoursLabel: { kk: '1–4 тоқсан · 68 сағат', ru: '1–4 четверти · 68 часов', en: 'Quarters 1–4 · 68 hours' },
        topics: [
          {
            id: 'g11-q1',
            quarter: 1,
            unit: { kk: 'Жасанды интеллект: Нейрондық желілер', ru: 'Искусственный интеллект: Нейронные сети', en: 'AI: Neural Networks & Backprop' },
            topic: { kk: 'Кіріс/жасырын/шығыс қабаттары, Step/Sigmoid/ReLU, CV/NLP/GenAI, MSE шығын функциясы және Backpropagation', ru: 'Архитектура ИНС, функции активации (Sigmoid/ReLU), CV/NLP/GenAI, MSE и Backpropagation', en: 'ANN architecture, Step/Sigmoid/ReLU, CV/NLP/GenAI, MSE & Backpropagation' },
            codes: ['11.1.2.1', '11.1.2.2', '11.1.2.3', '11.1.2.4', '11.1.2.5', '11.1.2.6'],
            isAiFocus: true,
            assessment: {
              kk: 'Sigmoid («градиент жоғалуы») vs ReLU салыстыруы; регрессия/жіктеу/бейне тану айырмасы; Excel-де MSE есептеу және тура/кері тарату циклі (күрделі туындысыз).',
              ru: 'Обоснование выбора ReLU (скрытые слои) и Sigmoid (вероятности); классификация сервисов на CV/NLP/TTS/GenAI; расчёт MSE и логика обратного распространения ошибки.',
              en: 'Explains vanishing gradients (Sigmoid) vs ReLU, maps CV/NLP/GenAI products, computes MSE, and traces forward/backprop passes.',
            },
            expectedResult: {
              kk: 'Нейрожелі құрылымы мен белсендіру графиктерін талдайды, Excel-де MSE есептейді және салмақтарды кері баптау қағидатын түсіндіреді.',
              ru: 'Сравнивает функции активации, рассчитывает MSE в таблицах и описывает цикл обучения нейросети.',
              en: 'Compares activation functions, evaluates MSE loss in spreadsheets, and explains conceptual backpropagation.',
            },
          },
          {
            id: 'g11-q2',
            quarter: 2,
            unit: { kk: 'Графтардағы алгоритмдер (Python)', ru: 'Алгоритмы на графах (Python)', en: 'Graph Algorithms (Python)' },
            topic: { kk: 'Граф түрлері мен дәрежесі, BFS (кезек/deque), DFS (рекурсия/backtracking) және ең қысқа жол (логистика)', ru: 'Теория графов, BFS (очередь deque), DFS (рекурсия) и поиск кратчайшего пути', en: 'Graph theory, BFS (deque), DFS (recursion) & shortest-path routing' },
            codes: ['11.2.1.1', '11.2.1.2', '11.2.2.1', '11.2.2.2', '11.2.2.3', '11.2.2.4'],
            assessment: {
              kk: 'Қабырға мен доға, бағытталған/салмақталған/байланыссыз графтар; visited жиыны және жад тиімділігі (BFS vs DFS таңдау негіздемесі).',
              ru: 'Преобразование текстовой карты/лабиринта в список смежности, восстановление пути и аргументация выбора между BFS и DFS по памяти.',
              en: 'Classifies graphs, implements visited sets in BFS/DFS, reconstructs shortest paths, and justifies memory trade-offs.',
            },
            expectedResult: {
              kk: 'Python тілінде BFS және DFS кодтарын жазады; маршруттау/логистика есебіне оңтайлы әдісті таңдап ең қысқа жолды шығарады.',
              ru: 'Пишет код обхода графов в ширину и глубину и находит оптимальные маршруты в прикладных задачах.',
              en: 'Implements Python BFS and DFS traversals and solves practical shortest-path routing scenarios.',
            },
          },
          {
            id: 'g11-q3',
            quarter: 3,
            unit: { kk: 'Ақпараттық қауіпсіздік және Процессор архитектурасы', ru: 'Кибербезопасность (RSA/Блокчейн/VPN) и Архитектура ЦП', en: 'InfoSec (RSA/Blockchain/VPN) & CPU Architecture' },
            topic: { kk: 'ҚҚҚ триадасы (CIA), RSA (public/private), блокчейн және XOR хеш, VPN туннельдеу, логикалық сызбалар мен x86 vs ARM', ru: 'Триада CIA, шифрование RSA в Python, блокчейн (XOR-хеш), VPN, вентили ЦП и x86/ARM', en: 'CIA triad, RSA in Python, Blockchain XOR hash, VPN, CPU units & x86 vs ARM' },
            codes: ['11.4.1.1', '11.4.1.2', '11.4.1.3', '11.4.1.4', '11.4.1.5', '11.4.1.6', '11.4.1.7', '11.4.1.8', '11.4.2.1', '11.4.2.2', '11.4.2.3', '11.4.2.4', '11.4.2.5'],
            assessment: {
              kk: 'DDoS/фишингті CIA бойынша жіктеу; оналтылық XOR-хешті қолмен есептеу; АЛҚ/БҚ/кэш/регистр; CISC (x86) vs RISC (ARM) салыстыруы.',
              ru: 'Генерация ключей/шифрование RSA в Python, поразрядный XOR в hex, синтез логических схем и выбор архитектуры x86 или ARM под устройство.',
              en: 'Classifies cyber threats by CIA, calculates hex XOR hashes, analyzes CPU ALU/CU/cache, and compares CISC vs RISC.',
            },
            expectedResult: {
              kk: 'RSA хабарламасын шифрлайды, блокчейн/VPN қауіпсіздігін дәлелдейді және логикалық өрнектен сызба құрады.',
              ru: 'Реализует базовое шифрование на Python, вычисляет хеш и обосновывает применение ARM в смартфонах и x86 на серверах.',
              en: 'Runs Python RSA demos, validates blockchain immutability, designs logic circuits, and justifies x86 vs ARM trade-offs.',
            },
          },
          {
            id: 'g11-q4',
            quarter: 4,
            unit: { kk: 'Цифрлық өнімдерді әзірлеу', ru: 'Разработка цифровых продуктов (StartUp, XR, Mobile)', en: 'Digital Product Dev (StartUp, XR & Mobile)' },
            topic: { kk: 'IT StartUp (MVP, ASO, монетизация), Extended Reality (VR/AR/MR әсері) және MIT App Inventor мобильді қосымшасы', ru: 'IT StartUp и MVP, технологии XR (VR/AR/MR и риски для здоровья) и мобильное приложение (UX/UI)', en: 'IT Startup & MVP, Extended Reality (VR/AR/MR) & MIT App Inventor mobile prototype' },
            codes: ['11.3.1.1', '11.3.1.2', '11.3.1.3', '11.3.1.4', '11.3.1.5', '11.3.1.6', '11.3.1.7', '11.3.1.8', '11.3.1.9'],
            assessment: {
              kk: 'Стартапты дәстүрлі бизнестен ажырату; VR/AR/MR кәсіби кейстері мен кибертеңселу/эскапизм тәуекелдері; оқиғаға бағытталған UX/UI прототип.',
              ru: 'Отличие стартапа (масштабируемость/инновация) и MVP; баланс пользы и физиолого-психологических рисков XR; мобильное приложение с датчиками (акселерометр/камера).',
              en: 'Contrasts scalable startups vs traditional SMEs; evaluates XR health effects; builds event-driven mobile UX prototypes.',
            },
            expectedResult: {
              kk: 'Мобильді қосымшаны ілгерілету жоспарын құрады және экрандары мен құрылғы датчиктері жұмыс істейтін прототип көрсетеді.',
              ru: 'Защищает стратегию запуска MVP, классифицирует XR-устройства и представляет рабочий прототип многоэкранного мобильного приложения.',
              en: 'Presents an MVP launch/monetization plan, evaluates XR safety rules, and demos a multi-screen sensor-enabled mobile app.',
            },
          },
        ],
      },
    ],
  },
];
