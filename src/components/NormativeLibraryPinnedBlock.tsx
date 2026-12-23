import { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Scale,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  ALTYNSARIN_2026_GUIDES,
  NORMATIVE_LEGAL_DOCS,
  NORMATIVE_UI_TEXT,
  type MethodicalStageGuide,
  type MethodicalTopicItem,
  type NormativeLegalDoc,
} from '../data/libraryNormativeData';
import { useLanguage } from '../i18n/LanguageContext';
import { SpeakButton } from './AudioTheoryPlayer';

type NormativeMode = 'legal' | 'guides';
type StageId = MethodicalStageGuide['id'];

interface NormativeLibraryPinnedBlockProps {
  searchQuery?: string;
  onResetSearch?: () => void;
}

function matchesQuery(textParts: Array<string | undefined>, q: string): boolean {
  if (!q) return true;
  const hay = textParts.filter(Boolean).join(' ').toLowerCase();
  return hay.includes(q);
}

export function NormativeLibraryPinnedBlock({
  searchQuery = '',
  onResetSearch,
}: NormativeLibraryPinnedBlockProps) {
  const { lang } = useLanguage();
  const ui = NORMATIVE_UI_TEXT[lang];

  const [mode, setMode] = useState<NormativeMode>('legal');
  const [selectedStageId, setSelectedStageId] = useState<StageId>('1-4');
  const [selectedGrade, setSelectedGrade] = useState<number>(1);
  const [selectedQuarter, setSelectedQuarter] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [aiOnly, setAiOnly] = useState(false);
  const [showStageDetails, setShowStageDetails] = useState(false);
  const [expandedTopicIds, setExpandedTopicIds] = useState<Record<string, boolean>>({});

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const currentStage = useMemo(
    () =>
      ALTYNSARIN_2026_GUIDES.find((g) => g.id === selectedStageId) ??
      ALTYNSARIN_2026_GUIDES[0],
    [selectedStageId]
  );

  const currentGradeData = useMemo(
    () =>
      currentStage.grades.find((gr) => gr.grade === selectedGrade) ??
      currentStage.grades[0],
    [currentStage, selectedGrade]
  );

  const availableQuarters = useMemo(() => {
    const qSet = new Set<1 | 2 | 3 | 4>();
    currentGradeData.topics.forEach((t) => qSet.add(t.quarter));
    return ([1, 2, 3, 4] as const).filter((q) => qSet.has(q));
  }, [currentGradeData]);

  const filteredLegalDocs = useMemo(() => {
    if (!normalizedQuery) return NORMATIVE_LEGAL_DOCS;
    return NORMATIVE_LEGAL_DOCS.filter((doc: NormativeLegalDoc) =>
      matchesQuery(
        [
          doc.actNumber,
          doc.regNumber,
          doc.title.kk,
          doc.title.ru,
          doc.title.en,
          doc.summary.kk,
          doc.summary.ru,
          doc.summary.en,
          doc.docType[lang],
          ...doc.keyProvisions[lang],
          doc.relatedCourses[lang],
        ],
        normalizedQuery
      )
    );
  }, [lang, normalizedQuery]);

  const filteredTopics = useMemo(() => {
    return currentGradeData.topics.filter((topic: MethodicalTopicItem) => {
      if (selectedQuarter !== 'all' && topic.quarter !== selectedQuarter) {
        return false;
      }
      if (aiOnly && !topic.isAiFocus) {
        return false;
      }
      if (!normalizedQuery) return true;
      return matchesQuery(
        [
          topic.unit.kk,
          topic.unit.ru,
          topic.unit.en,
          topic.topic.kk,
          topic.topic.ru,
          topic.topic.en,
          topic.assessment[lang],
          topic.expectedResult[lang],
          topic.teacherTip?.[lang],
          ...topic.codes,
        ],
        normalizedQuery
      );
    });
  }, [aiOnly, currentGradeData.topics, lang, normalizedQuery, selectedQuarter]);

  const gradeMatchCounts = useMemo(() => {
    if (!normalizedQuery) return null;
    const map = new Map<number, number>();
    ALTYNSARIN_2026_GUIDES.forEach((stage) => {
      stage.grades.forEach((gr) => {
        const count = gr.topics.filter((t) =>
          matchesQuery(
            [
              t.unit.kk,
              t.unit.ru,
              t.unit.en,
              t.topic.kk,
              t.topic.ru,
              t.topic.en,
              t.assessment[lang],
              t.expectedResult[lang],
              t.teacherTip?.[lang],
              ...t.codes,
            ],
            normalizedQuery
          )
        ).length;
        map.set(gr.grade, count);
      });
    });
    return map;
  }, [lang, normalizedQuery]);

  const handleSelectStage = (stage: MethodicalStageGuide) => {
    setSelectedStageId(stage.id);
    setSelectedGrade(stage.grades[0].grade);
    setSelectedQuarter('all');
  };

  const handleSelectGrade = (grade: number) => {
    setSelectedGrade(grade);
    setSelectedQuarter('all');
  };

  const toggleTopic = (id: string) => {
    setExpandedTopicIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleResetAllFilters = () => {
    setSelectedQuarter('all');
    setAiOnly(false);
    if (normalizedQuery && onResetSearch) {
      onResetSearch();
    }
  };

  const pagesUnit = lang === 'kk' ? 'бет' : lang === 'ru' ? 'стр.' : 'pp.';
  const aiLabel = lang === 'kk' ? 'ЖИ бағыты' : lang === 'ru' ? 'Фокус ИИ' : 'AI Focus';

  return (
    <section aria-label={ui.pinnedTitle} className="space-y-5">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-blue-700">
          {ui.pinnedKicker}
        </div>
        <h2 className="text-lg sm:text-xl font-extrabold text-[#0f1b4d] leading-snug text-balance">
          {ui.pinnedTitle}
        </h2>
        <p className="text-xs sm:text-sm text-[#526291] leading-relaxed max-w-3xl">
          {ui.pinnedSubtitle}
        </p>
      </div>

      <div className="space-y-5 pt-2 border-t border-blue-100/90">
        {/* Active search notice */}
        {normalizedQuery && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200/80 bg-sky-50/60 px-3.5 py-2 text-xs text-[#0f1b4d]">
            <div className="inline-flex items-center gap-2 min-w-0">
              <Search className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span className="font-semibold text-[#526291]">{ui.searchActiveNote}</span>
              <span className="font-bold text-[#0f1b4d] truncate">«{searchQuery.trim()}»</span>
            </div>
            {onResetSearch && (
              <button
                type="button"
                onClick={onResetSearch}
                className="text-blue-700 font-bold hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                {ui.resetFilters}
              </button>
            )}
          </div>
        )}

        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('legal')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'legal'
                ? 'bg-[#0f1b4d] border-[#0f1b4d] text-white'
                : 'bg-white border-blue-200 text-[#0f1b4d] hover:border-blue-300'
            }`}
          >
            <Scale className="w-4 h-4 shrink-0" />
            <span>{ui.tabLegal}</span>
            <span className="font-mono tabular-nums opacity-80">
              ({filteredLegalDocs.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMode('guides')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'guides'
                ? 'bg-[#0f1b4d] border-[#0f1b4d] text-white'
                : 'bg-white border-blue-200 text-[#0f1b4d] hover:border-blue-300'
            }`}
          >
            <BookOpenCheck className="w-4 h-4 shrink-0" />
            <span>{ui.tabGuides}</span>
            <span className="font-mono tabular-nums opacity-80">(3)</span>
          </button>
        </div>

          {/* MODE 1: OFFICIAL LEGAL ACTS (adilet.zan.kz) */}
          {mode === 'legal' && (
            <div className="space-y-3">
              {filteredLegalDocs.length === 0 ? (
                <div className="rounded-xl border border-blue-100 bg-white p-5 text-sm text-slate-600 flex flex-wrap items-center justify-between gap-3">
                  <span>{ui.noMatches}</span>
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="px-3 py-1.5 rounded-lg border border-blue-200 text-xs font-bold text-blue-700 hover:bg-blue-50 cursor-pointer whitespace-nowrap"
                  >
                    {ui.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {filteredLegalDocs.map((doc) => {
                    const speechPayload = [
                      doc.title[lang],
                      doc.summary[lang],
                      ...doc.keyProvisions[lang],
                    ].join('. ');

                    return (
                      <article
                        key={doc.id}
                        className="rounded-2xl border border-blue-200/85 bg-white p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-3">
                          {/* Inline Metadata Header (Zero-Pill) */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-[11px] font-bold text-blue-700 leading-snug">
                              <span>{doc.docType[lang]}</span>
                              <span className="mx-1.5 text-slate-300">·</span>
                              <span className="font-mono tabular-nums">{doc.actNumber}</span>
                              {doc.regNumber && (
                                <>
                                  <span className="mx-1.5 text-slate-300">·</span>
                                  <span className="font-mono text-[#526291]">
                                    {doc.regNumber}
                                  </span>
                                </>
                              )}
                              <div className="text-[#526291] font-semibold mt-0.5 tabular-nums">
                                {doc.adoptedDate[lang]} · {doc.issuer[lang]}
                              </div>
                            </div>

                            <SpeakButton
                              id={`norm-legal-${doc.id}-${lang}`}
                              label={doc.title[lang]}
                              text={speechPayload}
                              variant="term"
                            />
                          </div>

                          <h3 className="text-sm sm:text-[15px] font-extrabold text-[#0f1b4d] leading-snug text-balance">
                            {doc.title[lang]}
                          </h3>

                          <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                            {doc.summary[lang]}
                          </p>

                          <div className="space-y-1.5 pt-1">
                            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#526291]">
                              {ui.keyProvisionsHeading}
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 leading-relaxed">
                              {doc.keyProvisions[lang].map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-blue-100 space-y-2.5">
                          <div className="text-[11px] text-[#526291] leading-snug">
                            <span className="font-extrabold text-[#0f1b4d]">{ui.appliesTo} </span>
                            <span>{doc.relatedCourses[lang]}</span>
                          </div>

                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-between w-full px-3.5 py-2 rounded-xl border border-blue-200 bg-sky-50/70 text-xs font-extrabold text-blue-800 hover:bg-blue-100/70 hover:border-blue-300 transition-colors"
                          >
                            <span className="truncate">{ui.openAdilet}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-2" />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* MODE 2: INTERACTIVE 2026 ALTYNSARIN CURRICULUM EXPLORER */}
          {mode === 'guides' && (
            <div className="space-y-4">
              {/* Stage & Grade Selectors */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 rounded-2xl border border-blue-200/80 bg-white p-4">
                <div className="lg:col-span-5 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#526291]">
                    {ui.stageLabel}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ALTYNSARIN_2026_GUIDES.map((stage) => {
                      const active = stage.id === selectedStageId;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => handleSelectStage(stage)}
                          className={`px-3 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                            active
                              ? 'bg-blue-700 border-blue-700 text-white'
                              : 'bg-sky-50/60 border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                          }`}
                        >
                          {stage.gradesLabel[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#526291]">
                    {ui.gradeLabel}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentStage.grades.map((gr) => {
                      const active = gr.grade === currentGradeData.grade;
                      const matchCount = gradeMatchCounts?.get(gr.grade);
                      return (
                        <button
                          key={gr.grade}
                          type="button"
                          onClick={() => handleSelectGrade(gr.grade)}
                          className={`px-3 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                            active
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-blue-200 text-[#0f1b4d] hover:border-blue-300'
                          }`}
                        >
                          <span>
                            {gr.grade}
                            {ui.gradeWord}
                          </span>
                          {typeof matchCount === 'number' && (
                            <span className="ml-1.5 font-mono text-[11px] text-blue-700">
                              ({matchCount})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Handbook Stage Metadata & Strands Card */}
              <div className="rounded-2xl border border-blue-100 bg-white p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-bold text-blue-700 tabular-nums">
                      {currentStage.publisherMeta[lang]} · {currentStage.pagesCount} {pagesUnit} ·{' '}
                      {currentGradeData.hoursLabel[lang]}
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d] leading-snug">
                      {currentStage.subjectTitle[lang]}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {currentStage.overview[lang]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowStageDetails((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-blue-200 bg-sky-50/70 text-xs font-bold text-[#0f1b4d] hover:bg-blue-50 cursor-pointer whitespace-nowrap shrink-0 self-start"
                  >
                    <span>
                      {showStageDetails ? ui.collapseBtn : ui.strandsLabel.replace(/:$/, '')}
                    </span>
                    {showStageDetails ? (
                      <ChevronUp className="w-3.5 h-3.5 text-blue-700" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-blue-700" />
                    )}
                  </button>
                </div>

                {showStageDetails && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-blue-100">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#526291]">
                        {ui.strandsLabel}
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 leading-relaxed">
                        {currentStage.strands[lang].map((strand, idx) => (
                          <li key={idx}>{strand}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#526291]">
                        {ui.legalBasisLabel}
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 leading-relaxed">
                        {currentStage.legalBasis[lang].map((basis, idx) => (
                          <li key={idx}>{basis}</li>
                        ))}
                      </ul>
                      <div className="text-[11px] text-[#526291] pt-1 font-medium">
                        {currentStage.weeklyLoad[lang]}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quarter Filters + AI Focus Filter */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedQuarter('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedQuarter === 'all'
                        ? 'bg-[#0f1b4d] border-[#0f1b4d] text-white'
                        : 'bg-white border-blue-200 text-[#0f1b4d] hover:border-blue-300'
                    }`}
                  >
                    {ui.quarterAll}
                  </button>
                  {availableQuarters.map((q) => {
                    const active = selectedQuarter === q;
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setSelectedQuarter(q)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                          active
                            ? 'bg-[#0f1b4d] border-[#0f1b4d] text-white'
                            : 'bg-white border-blue-200 text-[#0f1b4d] hover:border-blue-300'
                        }`}
                      >
                        {q}
                        {ui.quarterSuffix}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setAiOnly((v) => !v)}
                    aria-pressed={aiOnly}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      aiOnly
                        ? 'bg-indigo-700 border-indigo-700 text-white'
                        : 'bg-white border-blue-200 text-[#0f1b4d] hover:border-blue-300'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>{ui.aiFocusOnly}</span>
                  </button>
                </div>

                <div className="text-xs font-bold text-[#526291] tabular-nums">
                  {ui.shownTopics}{' '}
                  <span className="text-[#0f1b4d] font-extrabold">{filteredTopics.length}</span> /{' '}
                  {currentGradeData.topics.length} {ui.topicsTotal}
                </div>
              </div>

              {/* Topic List */}
              {filteredTopics.length === 0 ? (
                <div className="rounded-xl border border-blue-100 bg-white p-5 text-sm text-slate-600 flex flex-wrap items-center justify-between gap-3">
                  <span>{ui.noMatches}</span>
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="px-3 py-1.5 rounded-lg border border-blue-200 text-xs font-bold text-blue-700 hover:bg-blue-50 cursor-pointer whitespace-nowrap"
                  >
                    {ui.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredTopics.map((topic) => {
                    const isOpen = Boolean(expandedTopicIds[topic.id]);
                    const speechText = [
                      topic.topic[lang],
                      `${ui.assessmentLabel}: ${topic.assessment[lang]}`,
                      `${ui.expectedLabel}: ${topic.expectedResult[lang]}`,
                      topic.teacherTip ? `${ui.tipLabel}: ${topic.teacherTip[lang]}` : '',
                    ]
                      .filter(Boolean)
                      .join('. ');

                    return (
                      <div
                        key={topic.id}
                        className="rounded-2xl border border-blue-200/80 bg-white overflow-hidden"
                      >
                        <div className="flex items-start justify-between gap-3 p-4">
                          <button
                            type="button"
                            onClick={() => toggleTopic(topic.id)}
                            aria-expanded={isOpen}
                            className="flex-1 text-left min-w-0 space-y-1 cursor-pointer group"
                          >
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-[#526291]">
                              <span className="tabular-nums text-blue-700">
                                {topic.quarter}
                                {ui.quarterSuffix}
                              </span>
                              <span className="text-slate-300">·</span>
                              <span>{topic.unit[lang]}</span>
                              {topic.isAiFocus && (
                                <>
                                  <span className="text-slate-300">·</span>
                                  <span className="text-indigo-700 font-extrabold">
                                    {aiLabel}
                                  </span>
                                </>
                              )}
                            </div>

                            <div className="text-sm sm:text-[15px] font-extrabold text-[#0f1b4d] group-hover:text-blue-700 transition-colors leading-snug">
                              {topic.topic[lang]}
                            </div>

                            <div className="text-[11px] font-mono tabular-nums text-blue-700/90 leading-relaxed">
                              {topic.codes.join(' · ')}
                            </div>
                          </button>

                          <div className="flex items-center gap-2 shrink-0 pt-0.5">
                            <SpeakButton
                              id={`norm-topic-${topic.id}-${lang}`}
                              label={topic.topic[lang]}
                              text={speechText}
                              variant="term"
                            />
                            <button
                              type="button"
                              onClick={() => toggleTopic(topic.id)}
                              aria-label={isOpen ? ui.collapseBtn : ui.expandBtn}
                              className="p-2 rounded-xl border border-blue-100 bg-sky-50/60 text-[#0f1b4d] hover:bg-blue-50 cursor-pointer"
                            >
                              {isOpen ? (
                                <ChevronUp className="w-4 h-4 text-blue-700" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-blue-700" />
                              )}
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="px-4 pb-4 pt-3 border-t border-blue-100 bg-sky-50/35 grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs sm:text-[13px]">
                            <div className="space-y-1">
                              <div className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700">
                                {ui.assessmentLabel}
                              </div>
                              <p className="text-slate-700 leading-relaxed">
                                {topic.assessment[lang]}
                              </p>
                            </div>

                            <div className="space-y-1">
                              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0f1b4d]">
                                {ui.expectedLabel}
                              </div>
                              <p className="text-slate-700 leading-relaxed">
                                {topic.expectedResult[lang]}
                              </p>
                            </div>

                            {topic.teacherTip && (
                              <div className="md:col-span-2 pt-2 border-t border-blue-100 space-y-1">
                                <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                                  {ui.tipLabel}
                                </div>
                                <p className="text-slate-700 leading-relaxed">
                                  {topic.teacherTip[lang]}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
    </section>
  );
}
