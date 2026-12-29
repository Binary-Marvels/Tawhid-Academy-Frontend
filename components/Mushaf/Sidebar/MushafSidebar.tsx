import React, { useEffect, useRef, useState } from 'react';
import { Button, Spin } from 'antd';
import { CheckOutlined, SearchOutlined } from '@ant-design/icons';
import useIntersectionObserver from '../../../hooks/useIntersectionObserver';
import { MushafSection, MushafSidebarTab, MushafSurah } from '../../../interface/mushaf.interface';
import { searchKey } from '../../../utils/searchText';

const ROW_BUTTON = '!w-full !shrink-0 !flex !items-center !rounded-[8px] !shadow-none !text-left';
const ACTIVE_CELL = '!bg-[#E6F4F4] hover:!bg-[#E6F4F4] !border-0 !border-l-4 !border-solid !border-l-[#008484]';
const INACTIVE_CELL = '!bg-transparent hover:!bg-[#F8FAFC] !border-0';

// the chapters passed in also carry their verse count and english name
type SidebarSurah = MushafSurah & { verses_count?: number; translated_name?: string };

const SIDEBAR_TABS: MushafSidebarTab[] = ['Surah', 'Verse', 'Juz', 'Page'];

const SEARCH_PLACEHOLDERS: Record<MushafSidebarTab, string> = {
  Surah: 'Search Surah or Verse...',
  Verse: 'Search Surah',
  Juz: 'Search Juz ...',
  Page: 'Search Page ...',
};

const SEARCH_INPUT = 'h-[28px] bg-[#F8FAFC] border-[1px] border-solid border-[#E2E8F0] rounded-[8px] text-[14px] leading-[12px] font-medium text-black placeholder:text-[#868686] placeholder:opacity-90 outline-none';

// "Al-Fatihah" -> "alfatihah", so "al fatiha", "fatiha" and "Al-Faatihah" style typing all match
const normalize = searchKey;

// a surah matches its number (exact or as a prefix) or any part of its name
const matchesSurah = (surah: SidebarSurah, query: string) => {
  const text = normalize(query);
  if (!text) return true;
  if (/^\d+$/.test(text)) return String(surah.number).startsWith(text);
  return normalize(surah.name).includes(text)
    || normalize(surah.name).includes(text.replace(/^al/, ''))
    || normalize(`${surah.number}${surah.name}`).includes(text)
    || normalize(surah.translated_name ?? '').includes(text);
};

// "2:255", "2 255", "2.255" -> surah 2 verse 255; "baqarah 255", "al baqarah:255" too
const parseVerseQuery = (query: string, surahs: SidebarSurah[]) => {
  const numeric = /^\s*(\d{1,3})\s*[:.\s/-]\s*(\d{1,3})\s*$/.exec(query);
  if (numeric) {
    const surah = surahs.find((item) => item.number === Number(numeric[1]));
    return surah ? { surah, verse: Number(numeric[2]) } : null;
  }
  const named = /^(.*\D)\s*[:\s]\s*(\d{1,3})\s*$/.exec(query.trim());
  if (named && normalize(named[1])) {
    const surah = surahs.find((item) => matchesSurah(item, named[1]));
    return surah ? { surah, verse: Number(named[2]) } : null;
  }
  return null;
};

// juz / page / verse numbers: "12", "juz 12", "page 12" -> numbers starting with 12
const matchesNumber = (value: number, query: string) => {
  const digits = query.replace(/\D/g, '');
  return !digits || String(value).startsWith(digits);
};

// shown when a search finds nothing: what was not found, and a hint when there is one
function NoMatches({ title, hint }: { title: string; hint?: string }) {
  return (
    <div role="status" className="w-full flex flex-col items-center gap-[4px] py-[16px] px-[6px] text-center">
      <SearchOutlined className="text-[18px] text-[#A7B5BE]" />
      <span className="text-[13px] leading-[16px] font-medium text-[#475569]">{title}</span>
      {hint && <span className="text-[12px] leading-[15px] text-[#868686]">{hint}</span>}
    </div>
  );
}

NoMatches.defaultProps = {
  hint: undefined,
};

function CompletedBadge() {
  return (
    <span className="w-[16px] h-[16px] shrink-0 flex items-center justify-center rounded-full bg-[#008484]">
      <CheckOutlined className="text-[9px] text-white" />
    </span>
  );
}

function SectionList({
  label,
  sections,
  selected,
  onSelect,
  emptyHint,
}: {
  label: string;
  sections: MushafSection[];
  selected: number;
  onSelect: (value: number) => void;
  emptyHint?: string;
}) {
  if (!sections.length) return <NoMatches title={`No ${label.toLowerCase()} found`} hint={emptyHint} />;
  return (
    <div className="flex flex-col gap-[3px]">
      {sections.map((section) => {
        const isActive = section.number === selected;
        return (
          <Button
            key={section.number}
            type="text"
            onClick={() => onSelect(section.number)}
            className={`${ROW_BUTTON} !gap-0 !justify-between !py-[8px] !pr-[12px] ${
              section.isCompleted ? '!h-[32px]' : '!h-[30px]'
            } ${isActive ? `${ACTIVE_CELL} !pl-[12px]` : `${INACTIVE_CELL} !pl-[16px]`}`}
          >
            <span
              className={`pl-[12px] text-[14px] leading-[12px] ${
                isActive ? 'text-[#029385] font-semibold' : 'text-black font-normal'
              }`}
            >
              {`${label} ${section.number}`}
            </span>

            <div className="flex items-center shrink-0">
              {section.isCompleted && <CompletedBadge />}
            </div>
          </Button>
        );
      })}
    </div>
  );
}

SectionList.defaultProps = {
  emptyHint: undefined,
};

function MushafSidebar({
  activeTab,
  onChangeTab,
  isLoading,
  surahs,
  selectedSurahId,
  onSelectSurah,
  verses,
  selectedVerse,
  onSelectVerse,
  completedVerses,
  juzs,
  selectedJuz,
  onSelectJuz,
  pages,
  selectedPage,
  onSelectPage,
  hasMorePages,
  isLoadingMorePages,
  onLoadMorePages,
  onGoToVerse,
  fillHeight = false,
}: {
  activeTab: MushafSidebarTab;
  onChangeTab: (tab: MushafSidebarTab) => void;
  isLoading: boolean;
  surahs: SidebarSurah[];
  selectedSurahId: number;
  onSelectSurah: (id: number) => void;
  verses: number[];
  selectedVerse: number;
  onSelectVerse: (verse: number) => void;
  completedVerses: number[];
  juzs: MushafSection[];
  selectedJuz: number;
  onSelectJuz: (juz: number) => void;
  pages: MushafSection[];
  selectedPage: number;
  onSelectPage: (page: number) => void;
  hasMorePages?: boolean;
  isLoadingMorePages?: boolean;
  onLoadMorePages?: () => void;
  onGoToVerse: (surahId: number, verse: number) => void;
  // a page of its own (Mushaf Course): the lists use the screen's height instead of a
  // fixed 522px, so on a tall screen the whole panel is used (the panel stays in view)
  fillHeight?: boolean;
}) {
  const listHeight = fillHeight
    ? 'max-h-[calc(100vh-255px)] tablet:max-h-[300px]'
    : 'max-h-[522px] tablet:max-h-[300px]';
  const loadMorePagesRef = useRef<HTMLDivElement>(null);
  useIntersectionObserver({
    target: loadMorePagesRef,
    onIntersect: () => onLoadMorePages?.(),
    enabled: activeTab === 'Page' && !!hasMorePages && !isLoadingMorePages,
    threshold: 0,
    rootMargin: '0px 0px 600px 0px',
  });
  // the search boxes; each tab starts with an empty search
  const [search, setSearch] = useState('');
  const [verseSearch, setVerseSearch] = useState('');
  useEffect(() => {
    setSearch('');
    setVerseSearch('');
  }, [activeTab]);

  const verseTarget = activeTab === 'Surah' ? parseVerseQuery(search, surahs) : null;
  const filteredSurahs = verseTarget
    ? [verseTarget.surah]
    : surahs.filter((surah) => matchesSurah(surah, search));
  const filteredVerses = verses.filter((verse) => matchesNumber(verse, verseSearch));
  const filteredJuzs = juzs.filter((juz) => matchesNumber(juz.number, search));
  const filteredPages = pages.filter((page) => matchesNumber(page.number, search));

  // Enter opens the first match (or the exact number typed)
  const exactOr = (list: { number: number }[], query: string) => {
    const typed = Number(query.replace(/\D/g, ''));
    return list.find((item) => item.number === typed) ?? list[0];
  };
  const onSearchEnter = () => {
    if (activeTab === 'Surah') {
      if (verseTarget) {
        const lastVerse = verseTarget.surah.verses_count ?? verseTarget.verse;
        const verse = Math.min(Math.max(verseTarget.verse, 1), lastVerse);
        onGoToVerse(verseTarget.surah.id, verse);
      } else if (filteredSurahs[0]) onSelectSurah(filteredSurahs[0].id);
    } else if (activeTab === 'Verse') {
      if (filteredSurahs[0]) onSelectSurah(filteredSurahs[0].id);
    } else if (activeTab === 'Juz') {
      const juz = exactOr(filteredJuzs, search);
      if (juz) onSelectJuz(juz.number);
    } else {
      const page = exactOr(filteredPages, search);
      if (page) onSelectPage(page.number);
    }
  };
  const onVerseSearchEnter = () => {
    const typed = Number(verseSearch.replace(/\D/g, ''));
    const verse = filteredVerses.includes(typed) ? typed : filteredVerses[0];
    if (verse) onSelectVerse(verse);
  };
  const onEnter = (handler: () => void) => (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') handler();
  };

  const surahList = (
    <div className="flex flex-col gap-[3px]">
      {verseTarget && (
        <Button
          type="text"
          onClick={onSearchEnter}
          className={`${ROW_BUTTON} !h-[30px] !pl-[16px] !pr-[12px] ${INACTIVE_CELL} !text-[14px] !text-[#029385] !font-semibold`}
        >
          {`Go to verse ${verseTarget.surah.number}:${verseTarget.verse}`}
        </Button>
      )}
      {!filteredSurahs.length && (
        <NoMatches title="No surah found" hint="Try a surah name or number, or 2:255 for a verse" />
      )}
      {filteredSurahs.map((surah) => {
        const isActive = surah.id === selectedSurahId;
        const textColor = isActive ? 'text-[#029385] font-semibold' : 'text-black font-normal';
        return (
          <Button
            key={surah.id}
            type="text"
            onClick={() => onSelectSurah(surah.id)}
            className={`${ROW_BUTTON} !gap-0 !justify-between !py-[8px] !pr-[12px] ${
              surah.isCompleted ? '!h-[32px]' : '!h-[30px]'
            } ${isActive ? `${ACTIVE_CELL} !pl-[12px]` : `${INACTIVE_CELL} !pl-[16px]`}`}
          >
            <div className="flex items-center min-w-0">
              <span className={`min-w-[16px] shrink-0 text-center text-[14px] leading-[12px] ${textColor}`}>
                {surah.number}
              </span>
              <span className={`pl-[12px] truncate text-[14px] leading-[12px] ${textColor}`}>
                {surah.name}
              </span>
            </div>

            <div className="flex items-center shrink-0">
              {surah.isCompleted && <CompletedBadge />}
            </div>
          </Button>
        );
      })}
    </div>
  );

  const verseList = (
    <div className="w-full flex items-start gap-[5px]">
      {/* Surah column */}
      <div className={`mushaf-scroll flex-1 min-w-0 ${listHeight} pr-[2px] overflow-y-auto overflow-x-hidden flex flex-col gap-[3px]`}>
        {!filteredSurahs.length && <NoMatches title="No surah found" />}
        {filteredSurahs.map((surah) => {
          const isActive = surah.id === selectedSurahId;
          const textColor = isActive ? 'text-[#029385] font-semibold' : 'text-black font-normal';
          return (
            <Button
              key={surah.id}
              type="text"
              onClick={() => onSelectSurah(surah.id)}
              className={`${ROW_BUTTON} !h-[32px] !gap-[6px] !py-[7px] !pr-[8px] ${
                isActive ? `${ACTIVE_CELL} !pl-0` : `${INACTIVE_CELL} !pl-[4px]`
              }`}
            >
              <div className="flex-1 min-w-0 flex items-center">
                <span className={`min-w-[16px] shrink-0 text-center text-[14px] leading-[12px] ${textColor}`}>
                  {surah.number}
                </span>
                <span className={`min-w-0 pl-[6px] truncate text-[14px] leading-[12px] ${textColor}`}>
                  {surah.name}
                </span>
              </div>

              {surah.isCompleted && (
                <div className="shrink-0 flex items-center justify-end">
                  <CompletedBadge />
                </div>
              )}
            </Button>
          );
        })}
      </div>

      {/* Verse column of selected surah */}
      <div className={`mushaf-scroll w-[83px] shrink-0 ${listHeight} pr-[2px] overflow-y-auto overflow-x-hidden flex flex-col gap-[3px]`}>
        {!filteredVerses.length && (
          <NoMatches
            title="No verse found"
            hint={verses.length ? `This surah has ${verses.length} verses` : undefined}
          />
        )}
        {filteredVerses.map((verse) => {
          const isActive = verse === selectedVerse;
          return (
            <Button
              key={verse}
              type="text"
              onClick={() => onSelectVerse(verse)}
              className={`${ROW_BUTTON} !gap-0 !justify-between !h-[32px] !py-[7px] !pr-[4px] ${
                isActive ? `${ACTIVE_CELL} !pl-0` : `${INACTIVE_CELL} !pl-[4px]`
              }`}
            >
              <span className="pl-[10px] text-[14px] leading-[12px] font-normal text-black">
                {verse}
              </span>
              {completedVerses.includes(verse) && <CompletedBadge />}
            </Button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="mushaf-sidebar w-[260px] tablet:w-full shrink-0 flex flex-col p-[11px] bg-white border-[1px] border-solid border-[#D5D5D5] rounded-[12px] shadow-[0px_1px_2px_rgba(0,0,0,0.05)]">
      {/* sidebar tabs */}
      <div className="w-full h-[35px] flex items-center px-[2px] py-[5px] bg-[#F1F5F9] rounded-[8px]">
        {SIDEBAR_TABS.map((tab) => {
          const isActive = tab === activeTab;
          return (
            <Button
              key={tab}
              type="text"
              onClick={() => onChangeTab(tab)}
              className={`flex-1 !h-[25px] !p-0 !gap-0 !rounded-[6px] !border-0 !shadow-none !text-[14px] !leading-[12px] ${
                isActive
                  ? '!bg-[#008484] hover:!bg-[#008484] !text-white hover:!text-white !font-semibold'
                  : '!bg-transparent hover:!bg-transparent !text-black hover:!text-black !font-normal'
              }`}
            >
              {tab}
            </Button>
          );
        })}
      </div>

      {/* Search fields */}
      {activeTab === 'Verse' ? (
        <div className="w-full flex items-center gap-[5px] mt-[7px] mb-[10px]">
          <div className="relative flex-1 min-w-0">
            <SearchOutlined className="absolute left-[9px] top-1/2 -translate-y-1/2 text-[11px] text-[#A7B5BE]" />
            <input
              aria-label="Search surah"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={onEnter(onSearchEnter)}
              placeholder={SEARCH_PLACEHOLDERS.Verse}
              className={`w-full pl-[30px] pr-[9px] ${SEARCH_INPUT}`}
            />
          </div>
          <input
            aria-label="Search verse"
            inputMode="numeric"
            value={verseSearch}
            onChange={(event) => setVerseSearch(event.target.value)}
            onKeyDown={onEnter(onVerseSearchEnter)}
            placeholder="Verse"
            className={`w-[83px] shrink-0 pl-[9px] pr-[8px] ${SEARCH_INPUT}`}
          />
        </div>
      ) : (
        <div className="relative w-full mt-[7px] mb-[10px]">
          <SearchOutlined className="absolute left-[10px] top-1/2 -translate-y-1/2 text-[11px] text-[#A7B5BE]" />
          <input
            aria-label={`Search ${activeTab.toLowerCase()}`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={onEnter(onSearchEnter)}
            placeholder={SEARCH_PLACEHOLDERS[activeTab]}
            className={`w-full pl-[32px] pr-[8px] ${SEARCH_INPUT}`}
          />
        </div>
      )}

      <div
        className={`w-full ${
          activeTab === 'Verse' ? '' : `mushaf-scroll ${listHeight} pr-[2px] overflow-y-auto overflow-x-hidden`
        }`}
      >
        {isLoading && (activeTab === 'Surah' || activeTab === 'Verse') && (
          <div className="w-full flex justify-center py-[20px]">
            <Spin />
          </div>
        )}
        {!isLoading && activeTab === 'Surah' && surahList}
        {!isLoading && activeTab === 'Verse' && verseList}
        {activeTab === 'Juz' && (
          <SectionList
            label="Juz"
            sections={filteredJuzs}
            selected={selectedJuz}
            onSelect={onSelectJuz}
            emptyHint={`There are ${juzs.length || 30} juz`}
          />
        )}
        {activeTab === 'Page' && (
          <>
            <SectionList
              label="Page"
              sections={filteredPages}
              selected={selectedPage}
              onSelect={onSelectPage}
              emptyHint={`There are ${pages.length || 604} pages`}
            />
            <div ref={loadMorePagesRef} className="w-full min-h-[1px] flex justify-center">
              {isLoadingMorePages && <Spin />}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

MushafSidebar.defaultProps = {
  hasMorePages: false,
  isLoadingMorePages: false,
  onLoadMorePages: undefined,
  fillHeight: false,
};

export default MushafSidebar;
