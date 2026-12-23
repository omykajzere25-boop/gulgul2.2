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

export interface MethodicalBookDoc {
  id: '1-4' | '5-9' | '10-11';
  gradesLabel: TrilingualText;
  bookTitle: TrilingualText;
  publisherMeta: TrilingualText;
  pagesCount: number;
  pdfUrl: string;
}

export const NORMATIVE_UI_TEXT: Record<
  AppLang,
  {
    pinnedKicker: string;
    pinnedTitle: string;
    pinnedSubtitle: string;
    tabLegal: string;
    tabGuides: string;
    openAdilet: string;
    officialSource: string;
    keyProvisionsHeading: string;
    appliesTo: string;
    stageLabel: string;
    noMatches: string;
    resetFilters: string;
    readAloud: string;
    searchActiveNote: string;
    pagesUnit: string;
    activeBookBadge: string;
    selectBookHint: string;
  }
> = {
  kk: {
    pinnedKicker: 'Нормативтік база · Ы. Алтынсарин атындағы ҰБА (2026)',
    pinnedTitle: 'Электрондық кітапхана және әдістемелік нұсқаулықтар (2026)',
    pinnedSubtitle:
      'Қазақстан Республикасының Заңы, Оқу-ағарту министрінің бұйрықтары (adilet.zan.kz) және 1–11-сыныптарға арналған Ы. Алтынсарин атындағы ҰБА әдістемелік нұсқаулықтары.',
    tabLegal: 'Ресми НҚА (adilet.zan.kz)',
    tabGuides: 'Әдістемелік нұсқаулықтар 2026 (Кітап кітапханасы)',
    openAdilet: '«Әділет» жүйесінде ашу ↗',
    officialSource: 'Ресми дереккөз',
    keyProvisionsHeading: 'Негізгі ережелері мен талаптары:',
    appliesTo: 'Қолдану аясы:',
    stageLabel: 'Сыныптар деңгейі',
    noMatches: 'Іздеу бойынша құжат табылмады.',
    resetFilters: 'Іздеуді тазарту',
    readAloud: 'Тыңдау',
    searchActiveNote: 'Іздеу сұранысы:',
    pagesUnit: 'бет',
    activeBookBadge: 'Оқылуда',
    selectBookHint: 'Сынып аралығын таңдап, ресми әдістемелік нұсқаулықты бет-бетімен оқыңыз',
  },
  ru: {
    pinnedKicker: 'Нормативная база · НАО им. Ы. Алтынсарина (2026)',
    pinnedTitle: 'Электронная библиотека и методические руководства 2026',
    pinnedSubtitle:
      'Закон РК, приказы Министерства просвещения (adilet.zan.kz) и официальные методические руководства НАО им. Ы. Алтынсарина для 1–11 классов.',
    tabLegal: 'Официальные НПА (adilet.zan.kz)',
    tabGuides: 'Методические руководства 2026 (Книжная библиотека)',
    openAdilet: 'Открыть на adilet.zan.kz ↗',
    officialSource: 'Официальный источник',
    keyProvisionsHeading: 'Ключевые положения и требования:',
    appliesTo: 'Применение:',
    stageLabel: 'Уровень классов',
    noMatches: 'По запросу ничего не найдено.',
    resetFilters: 'Сбросить поиск',
    readAloud: 'Озвучить',
    searchActiveNote: 'Активный поиск:',
    pagesUnit: 'стр.',
    activeBookBadge: 'Читается',
    selectBookHint: 'Выберите уровень классов для постраничного чтения официального руководства',
  },
  en: {
    pinnedKicker: 'Regulatory Base · Altynsarin National Academy of Education (2026)',
    pinnedTitle: 'Electronic Library & 2026 Methodical Guides',
    pinnedSubtitle:
      'Official Kazakhstan law, Ministry of Education decrees (adilet.zan.kz), and Altynsarin NAE methodical guides for Grades 1–11.',
    tabLegal: 'Official Legal Acts (adilet.zan.kz)',
    tabGuides: '2026 Methodical Guides (Book Library)',
    openAdilet: 'Open on adilet.zan.kz ↗',
    officialSource: 'Official source',
    keyProvisionsHeading: 'Key provisions and requirements:',
    appliesTo: 'Curriculum scope:',
    stageLabel: 'Grade level',
    noMatches: 'No documents match your search.',
    resetFilters: 'Reset search',
    readAloud: 'Listen',
    searchActiveNote: 'Active search:',
    pagesUnit: 'pp.',
    activeBookBadge: 'Active Book',
    selectBookHint: 'Select grade span to read the official methodical handbook page by page',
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

export const ALTYNSARIN_2026_BOOKS: MethodicalBookDoc[] = [
  {
    id: '1-4',
    gradesLabel: {
      kk: '1–4-сыныптар',
      ru: '1–4 классы',
      en: 'Grades 1–4',
    },
    bookTitle: {
      kk: 'Бастауыш білім беру деңгейінің 1–4-сыныптарына арналған «Цифрлық сауаттылық және жасанды интеллект» оқу бағдарламасына әдістемелік нұсқаулық',
      ru: 'Методическое руководство к учебной программе «Цифровая грамотность и искусственный интеллект» для 1–4 классов',
      en: 'Methodical Guide for Grades 1–4 Digital Literacy & AI Curriculum',
    },
    publisherMeta: {
      kk: 'Ы. Алтынсарин атындағы ҰБА · Астана, 2026 ж.',
      ru: 'НАО им. Ы. Алтынсарина · Астана, 2026 г.',
      en: 'Altynsarin National Academy of Education · Astana, 2026',
    },
    pagesCount: 42,
    pdfUrl: '/assets/aistudio/_________________________________________________1-4_______5ac0e931.pdf',
  },
  {
    id: '5-9',
    gradesLabel: {
      kk: '5–9-сыныптар',
      ru: '5–9 классы',
      en: 'Grades 5–9',
    },
    bookTitle: {
      kk: 'Негізгі орта білім беру деңгейінің 5–9-сыныптарына арналған «Информатика және жасанды интеллект» оқу бағдарламасына әдістемелік нұсқаулық',
      ru: 'Методическое руководство к учебной программе «Информатика и искусственный интеллект» для 5–9 классов',
      en: 'Methodical Guide for Grades 5–9 Informatics & AI Curriculum',
    },
    publisherMeta: {
      kk: 'Ы. Алтынсарин атындағы ҰБА · Астана, 2026 ж.',
      ru: 'НАО им. Ы. Алтынсарина · Астана, 2026 г.',
      en: 'Altynsarin National Academy of Education · Astana, 2026',
    },
    pagesCount: 48,
    pdfUrl: '/assets/aistudio/__________________________________________5-9_______0e68f287.pdf',
  },
  {
    id: '10-11',
    gradesLabel: {
      kk: '10–11-сыныптар',
      ru: '10–11 классы',
      en: 'Grades 10–11',
    },
    bookTitle: {
      kk: 'Жалпы орта білім беру деңгейінің 10–11-сыныптарына арналған «Информатика және жасанды интеллект» пәнінің оқу бағдарламасына әдістемелік нұсқаулық',
      ru: 'Методическое руководство к учебной программе предмета «Информатика и искусственный интеллект» для 10–11 классов',
      en: 'Methodical Guide for Grades 10–11 Informatics & AI Curriculum',
    },
    publisherMeta: {
      kk: 'Ы. Алтынсарин атындағы ҰБА · Астана, 2026 ж.',
      ru: 'НАО им. Ы. Алтынсарина · Астана, 2026 г.',
      en: 'Altynsarin National Academy of Education · Astana, 2026',
    },
    pagesCount: 29,
    pdfUrl: '/assets/aistudio/__________________________________________10-11_______1_8269c4f4.pdf',
  },
];
