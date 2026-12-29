/* eslint-disable react-hooks/exhaustive-deps */
import React, {
  useEffect, useMemo, useRef, useState,
} from 'react';
import {
  InfiniteData, useInfiniteQuery, useQuery, useQueryClient,
} from 'react-query';
import { Spin, message } from 'antd';
import MushafSidebar from './Sidebar/MushafSidebar';
import MushafToolbar from './Toolbar/MushafToolbar';
import { useQuranComFonts } from './QuranComFonts';
import SurahView from './SidebarTabViews/SurahView';
import JuzView from './SidebarTabViews/JuzView';
import PageView from './SidebarTabViews/PageView';
import MushafAudioPlayer from './Content/MushafAudioPlayer';
import TafsirModal from './Tafsir/TafsirModal';
import SurahInfoModal from './Tafsir/SurahInfoModal';
import {
  MushafAudioTrack,
  MushafReadingMode,
  MushafSelectedWord,
  MushafSessionProgress,
  MushafSidebarTab,
  MushafSurahGroup,
  MushafVerse,
  QuranVerse,
} from '../../interface/mushaf.interface';
import { groupBySurah, QuranChapter } from '../../services/quran.service';
import {
  attemptVerse, getAllChapterVerses, getJuzs, getPages, getQuranChapters, getQuranVerses,
} from '../../services/mushaf';
import { mushafVerseList, toMushafVerses } from '../../utils/mushafData';
import { TOTAL_PAGES } from '../../utils/mushaf.constants';
import useMushafStore from '../../store/mushafStore';
import useIntersectionObserver from '../../hooks/useIntersectionObserver';

const PAGES_TAKE = 50;

// verses come 50 per page, the next page loads when the list is scrolled to the end
const versesQueryOptions = {
  refetchOnWindowFocus: false,
  staleTime: Infinity,
  getNextPageParam: (lastPage: any) => lastPage?.pagination?.next_page ?? undefined,
};
const toVerses = (data?: InfiniteData<any>) => data?.pages
  .flatMap((page) => page?.verses ?? []) ?? [];

function MushafTabView({
  onSidebarTabChange,
  mushafProgress,
  enrollmentId,
  bookmarkedVerses,
  slotId,
  initialSurahId,
  defaultSidebarOpen = true,
  onSurahChange,
  fullPage = false,
}: {
  onSidebarTabChange?: (tab: MushafSidebarTab) => void;
  mushafProgress?: MushafSessionProgress;
  enrollmentId?: number;
  bookmarkedVerses?: { id: number; VerseKey: string }[];
  // the teacher's session; without it verses are not recorded
  slotId?: number;
  // the surah to open (Mushaf Course > a surah); follows it when it changes
  initialSurahId?: number;
  // false: the Surah / Verse / Juz / Page list starts closed, as on quran.com
  defaultSidebarOpen?: boolean;
  // a surah picked in the list (Mushaf Course keeps it in the url)
  onSurahChange?: (surahId: number) => void;
  // a page of its own: the verses scroll with the page instead of in a box
  fullPage?: boolean;
}) {
  // quran.com's fonts, also for the tafsir / settings popups (see QuranComFonts)
  useQuranComFonts();
  const [isSidebarOpen, setIsSidebarOpen] = useState(defaultSidebarOpen);
  const [sidebarTab, setSidebarTab] = useState<MushafSidebarTab>('Surah');
  const [selectedSurahId, setSelectedSurahId] = useState<number>(initialSurahId || 1);
  const [selectedVerse, setSelectedVerse] = useState<number>(1);
  const [selectedJuz, setSelectedJuz] = useState<number>(1);
  const [selectedPage, setSelectedPage] = useState<number>(1);
  const [readingMode, setReadingMode] = useState<MushafReadingMode>('verse');
  const [audioTrack, setAudioTrack] = useState<MushafAudioTrack | null>(null);
  const [infoSurah, setInfoSurah] = useState<QuranChapter | null>(null);
  const [tafsirVerseId, setTafsirVerseId] = useState<number | null>(null);
  const [tafsirVerses, setTafsirVerses] = useState<MushafVerse[]>(mushafVerseList);
  const [tafsirWord, setTafsirWord] = useState<MushafSelectedWord | null>(null);
  const openTafsir = (verses: MushafVerse[], verseId: number, word?: MushafSelectedWord) => {
    setTafsirVerses(verses);
    setTafsirVerseId(verseId);
    setTafsirWord(word ?? null);
  };
  const changeTafsirVerse = (verseId: number) => {
    setTafsirVerseId(verseId);
    setTafsirWord(null);
  };
  const tafsirVerse = tafsirVerses.find((verse) => verse.id === tafsirVerseId);
  // a surah picked inside the Tafsir modal: load all its verses there and open its first one
  // (the page behind stays where the teacher was reading)
  const selectTafsirSurah = async (surahId: number) => {
    try {
      const ids = useMushafStore.getState().selectedTranslationIds;
      const verses = toMushafVerses(await getAllChapterVerses(surahId, ids), ids);
      if (!verses.length) return;
      setTafsirVerses(verses);
      setTafsirVerseId(verses[0].id);
      setTafsirWord(null);
    } catch {
      message.error('Could not load this surah');
    }
  };
  const changeSidebarTab = (tab: MushafSidebarTab) => {
    setSidebarTab(tab);
    onSidebarTabChange?.(tab);
  };

  const { data: surahs = [], isLoading: isSurahsLoading } = useQuery(
    ['quran-chapters'],
    () => getQuranChapters(),
    { refetchOnWindowFocus: false, staleTime: Infinity },
  );
  // generate verse numbers dynamically and reset selected verse when changing surah
  const selectedSurah = surahs.find((surah) => surah.number === selectedSurahId);
  const verseNumbers = useMemo(
    () => Array.from({ length: selectedSurah?.verses_count ?? 0 }, (_, i) => i + 1),
    [selectedSurah],
  );
  const selectSurah = (surahId: number) => {
    setSelectedSurahId(surahId);
    setSelectedVerse(1);
  };

  // opened at another surah (e.g. the browser's back button on Mushaf Course)
  useEffect(() => {
    if (initialSurahId && initialSurahId !== selectedSurahId) selectSurah(initialSurahId);
  }, [initialSurahId]);
  const isFirstSurah = useRef(true);
  useEffect(() => {
    if (isFirstSurah.current) {
      isFirstSurah.current = false;
      return;
    }
    onSurahChange?.(selectedSurahId);
  }, [selectedSurahId]);

  // a verse clicked in the student progress tab open it in the verse tab scrolls there
  const goToVerseKey = useMushafStore((state) => state.goToVerseKey);
  const setGoToVerseKey = useMushafStore((state) => state.setGoToVerseKey);
  useEffect(() => {
    if (!goToVerseKey) return;
    const [surahId, verse] = goToVerseKey.split(':').map(Number);
    changeSidebarTab('Verse');
    setSelectedSurahId(surahId);
    setSelectedVerse(verse);
    setGoToVerseKey(null);
  }, [goToVerseKey]);

  const setEnrollmentId = useMushafStore((state) => state.setEnrollmentId);
  useEffect(() => {
    setEnrollmentId(enrollmentId ?? null);
  }, [enrollmentId]);
  const setBookmarkedVerses = useMushafStore((state) => state.setBookmarkedVerses);
  useEffect(() => {
    setBookmarkedVerses(bookmarkedVerses ?? []);
  }, [bookmarkedVerses]);

  // right side data each tab loads only its own content
  const isSurahTab = sidebarTab === 'Surah' || sidebarTab === 'Verse';
  const setSurahName = useMushafStore((state) => state.setSurahName);
  const pagesQuery = useInfiniteQuery(
    ['mushaf-pages'],
    ({ pageParam = 0 }) => getPages({ skip: pageParam, take: PAGES_TAKE }),
    {
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      getNextPageParam: (lastPage) => lastPage?.nextFrom ?? undefined,
    },
  );
  // const mushafPages: any[] = pagesQuery.data?.pages
  //   .flatMap((page) => page?.pages ?? []) ?? [];

  const { data: juzsData } = useQuery(
    ['mushaf-juzs'],
    getJuzs,
    { refetchOnWindowFocus: false, staleTime: Infinity },
  );
  const mushafJuzs: any[] = juzsData?.juzs ?? [];
  const totalPages = pagesQuery.data?.pages?.[0]?.count || TOTAL_PAGES;
  const currentPage = Math.min(selectedPage, totalPages);
  // verses come with the translations chosen in Settings > Translation
  const translations = useMushafStore((state) => state.selectedTranslationIds);
  // word by word language: verses are fetched again when it changes (urdu / english words)
  const wordLanguage = useMushafStore((state) => state.wordByWordLanguage);
  const surahQuery = useInfiniteQuery(
    ['mushaf-verses', 'chapter', selectedSurahId, translations, wordLanguage],
    ({ pageParam = 1 }) => getQuranVerses({
      chapterId: selectedSurahId, page: pageParam, translations,
    }),
    { ...versesQueryOptions, enabled: isSurahTab },
  );
  const juzQuery = useInfiniteQuery(
    ['mushaf-verses', 'juz', selectedJuz, translations, wordLanguage],
    ({ pageParam = 1 }) => getQuranVerses({ juzId: selectedJuz, page: pageParam, translations }),
    { ...versesQueryOptions, enabled: sidebarTab === 'Juz' },
  );
  const pageQuery = useInfiniteQuery(
    ['mushaf-verses', 'page', currentPage, translations, wordLanguage],
    ({ pageParam = 1 }) => getQuranVerses({ pageId: currentPage, page: pageParam, translations }),
    { ...versesQueryOptions, enabled: sidebarTab === 'Page' },
  );
  const surahVerses = useMemo(() => toVerses(surahQuery.data), [surahQuery.data]);
  const surahGroups = useMemo<MushafSurahGroup[]>(
    () => (surahVerses.length
      ? [{ chapter: selectedSurahId, startsHere: true, verses: surahVerses }]
      : []),
    [surahVerses, selectedSurahId],
  );
  const juzGroups = useMemo(() => groupBySurah(toVerses(juzQuery.data)), [juzQuery.data]);
  const pageGroups = useMemo(() => groupBySurah(toVerses(pageQuery.data)), [pageQuery.data]);

  // loadingg next 50 verses when end of the list comes into view
  const activeQuery = {
    Surah: surahQuery,
    Verse: surahQuery,
    Juz: juzQuery,
    Page: pageQuery,
  }[sidebarTab];
  const loadMoreRef = useRef<HTMLDivElement>(null);
  useIntersectionObserver({
    target: loadMoreRef,
    onIntersect: activeQuery.fetchNextPage,
    enabled: !!activeQuery.hasNextPage && !activeQuery.isFetchingNextPage,
    threshold: 0,
    rootMargin: '0px 0px 600px 0px',
  });

  const isSelectedVerseLoaded = surahVerses
    .some((verse) => verse.verse_key === `${selectedSurahId}:${selectedVerse}`);
  useEffect(() => {
    if (sidebarTab !== 'Verse' || isSelectedVerseLoaded) return;
    if (surahQuery.hasNextPage && !surahQuery.isFetchingNextPage) surahQuery.fetchNextPage();
  }, [sidebarTab, isSelectedVerseLoaded, surahQuery.hasNextPage, surahQuery.isFetchingNextPage]);

  // the recitation reached a verse that is not loaded yet (verses load 50 at a time):
  // load the next ones, so the recited word can be scrolled to and highlighted
  // only the mushaf's own player (not the tafsir / bookmarks ones, reciting other verses)
  const playingVerseKey = useMushafStore((state) => (
    state.activeAudio?.scope === 'mushaf' ? state.playingVerseKey : null
  ));
  const isPlayingVerseLoaded = !playingVerseKey || [surahQuery.data, juzQuery.data, pageQuery.data]
    .some((data) => toVerses(data).some((verse) => verse.verse_key === playingVerseKey));
  useEffect(() => {
    if (isPlayingVerseLoaded) return;
    if (activeQuery.hasNextPage && !activeQuery.isFetchingNextPage) activeQuery.fetchNextPage();
  }, [isPlayingVerseLoaded, activeQuery.hasNextPage, activeQuery.isFetchingNextPage]);

  // toolbar: the surah and page / juz / hizb of the first verse on screen
  const groupsByTab: Record<MushafSidebarTab, MushafSurahGroup[]> = {
    Surah: surahGroups,
    Verse: surahGroups,
    Juz: juzGroups,
    Page: pageGroups,
  };
  const firstGroup = groupsByTab[sidebarTab][0];
  const firstVerse = firstGroup?.verses[0];
  const toolbarSurahNumber = firstGroup?.chapter ?? selectedSurahId;
  const toolbarSurah = surahs.find((surah) => surah.number === toolbarSurahNumber);
  const pageInfo = firstVerse
    ? `Page ${firstVerse.page_number} | Juz ${firstVerse.juz_number ?? '-'} / Hizb ${firstVerse.hizb_number ?? '-'}`
    : '';

  useEffect(() => {
    if (toolbarSurah?.name) {
      setSurahName(toolbarSurah?.name);
    }
  }, [toolbarSurah]);

  // student progress from the session completed surah / juz / page / verse
  const completedSurahs = mushafProgress?.CompletedChapters?.map((chapter) => chapter.id) ?? [];
  const completedJuzs = mushafProgress?.CompletedJuzs?.map((juz) => juz.juzNumber) ?? [];
  const completedPages = mushafProgress?.CompletedPages?.map((page) => page.pageNumber) ?? [];
  const sidebarSurahs = surahs.map((surah) => ({
    ...surah,
    isCompleted: completedSurahs.includes(surah.number),
  }));
  const juzList = mushafJuzs.map((juz) => ({
    number: juz.juzNumber,
    isCompleted: completedJuzs.includes(juz.juzNumber),
  }));
  // every page of the mushaf, not only the first 50 the pages api returns
  const sidebarPages = useMemo(() => Array.from({ length: totalPages }, (_, index) => ({
    number: index + 1,
    isCompleted: completedPages.includes(index + 1),
  })), [totalPages, completedPages]);
  // ---- moving to another tab / surah / verse / juz / page / reading mode stops the audio
  const isFirstNavigation = useRef(true);
  useEffect(() => {
    if (isFirstNavigation.current) {
      isFirstNavigation.current = false;
      return;
    }
    setAudioTrack(null);
  }, [sidebarTab, selectedSurahId, selectedVerse, selectedJuz, currentPage, readingMode]);

  // ---- a verse recited in full during the session is recorded as read (verse attempt)
  const queryClient = useQueryClient();
  const attemptedVerseKeys = useRef(new Set<string>());
  useEffect(() => {
    (mushafProgress?.CompletedVerses ?? []).forEach((key) => attemptedVerseKeys.current.add(key));
  }, [mushafProgress?.CompletedVerses]);

  // the verse's juz / hizb / page; loaded verses first, otherwise the verse's page of its surah
  const findQuranVerse = async (verseKey: string): Promise<QuranVerse | undefined> => {
    const loaded = [surahQuery.data, juzQuery.data, pageQuery.data]
      .flatMap((data) => toVerses(data))
      .find((verse) => verse.verse_key === verseKey);
    if (loaded) return loaded;
    const [chapterId, verseNumber] = verseKey.split(':').map(Number);
    const data = await getQuranVerses({ chapterId, page: Math.ceil(verseNumber / 50) });
    const verses: QuranVerse[] = data?.verses ?? [];
    return verses.find((verse) => verse.verse_key === verseKey);
  };

  // the teacher's "Mark as completed" on a verse (no longer when the audio finishes it)
  const recordVerse = async (verseKey: string): Promise<boolean> => {
    if (!slotId || !enrollmentId || attemptedVerseKeys.current.has(verseKey)) return false;
    attemptedVerseKeys.current.add(verseKey); // once per verse, even while the request runs
    try {
      const verse = await findQuranVerse(verseKey);
      if (!verse?.pageId) throw new Error('Verse details not found');
      // the earlier verses of the surah not read yet are completed with it
      const { previousVerses = [] } = await attemptVerse({
        verseKey,
        slotId,
        enrollmentId,
        chapterId: Number(verseKey.split(':')[0]),
        juzId: verse.juz_number,
        hizbId: verse.hizb_number,
        pageId: verse.pageId,
        includePrevious: true,
      });
      previousVerses.forEach((key) => attemptedVerseKeys.current.add(key));
      // ticks on verses / surahs / juz / pages and the student progress tab
      queryClient.invalidateQueries('get-slot-by-id');
      queryClient.invalidateQueries('student-mushaf-progress');
      queryClient.invalidateQueries('student-mushaf-chapter-progress');
      message.success(previousVerses.length
        ? `Verse ${verseKey} and ${previousVerses.length} earlier verse${previousVerses.length > 1 ? 's' : ''} marked as completed`
        : `Verse ${verseKey} marked as completed`);
      return true;
    } catch (error: any) {
      const reason = error?.response?.data?.message ?? error?.message;
      // already recorded earlier (e.g. another tab): just refresh the ticks
      if (/already attempted/i.test(reason ?? '')) {
        queryClient.invalidateQueries('get-slot-by-id');
        return true;
      }
      attemptedVerseKeys.current.delete(verseKey); // allow another try
      message.error(`Could not mark verse ${verseKey} as completed${reason ? `: ${reason}` : ''}`);
      return false;
    }
  };

  // verse cards show "Mark as completed" while this session is open
  const setMarkVerseComplete = useMushafStore((state) => state.setMarkVerseComplete);
  const recordVerseRef = useRef(recordVerse);
  recordVerseRef.current = recordVerse;
  useEffect(() => {
    if (!slotId || !enrollmentId) return undefined;
    setMarkVerseComplete((verseKey) => recordVerseRef.current(verseKey));
    return () => setMarkVerseComplete(null);
  }, [slotId, enrollmentId]);

  const completedVerses = (mushafProgress?.CompletedVerses ?? [])
    .filter((verseKey) => verseKey.startsWith(`${selectedSurahId}:`))
    .map((verseKey) => Number(verseKey.split(':')[1]));

  // open the sidebar at the student's current surah / juz / page / verse (selected), once
  const [hasOpenedCurrent, setHasOpenedCurrent] = useState(false);
  useEffect(() => {
    if (!mushafProgress || hasOpenedCurrent) return;
    const [currentSurah, verse] = (mushafProgress.CurrentVerseKey ?? '').split(':').map(Number);
    const surahId = mushafProgress.CurrentChapter?.id ?? currentSurah;
    if (surahId) setSelectedSurahId(surahId);
    if (verse) setSelectedVerse(verse);
    if (mushafProgress.CurrentJuz?.juzNumber) setSelectedJuz(mushafProgress.CurrentJuz.juzNumber);
    const currentPageNumber = mushafProgress.CurrentPage?.pageNumber;
    if (currentPageNumber) setSelectedPage(currentPageNumber);
    setHasOpenedCurrent(true);
  }, [mushafProgress]);

  return (
    <div className="quran-com-fonts mushaf-scrollbar w-full flex flex-row tablet:flex-col items-start tablet:items-stretch gap-[10px]">
      {/* Left: Surah / Verse / Juz / Page navigator */}
      {/* stays mounted when closed, so its search and scroll position are kept */}
      <div
        id="mushafSidebar"
        className={`shrink-0 overflow-hidden transition-[width,margin,visibility] duration-300 tablet:w-full ${
          // own page: stays in view while the verses scroll (it fills the screen's height)
          fullPage ? 'sticky top-0 tablet:static' : ''
        } ${
          isSidebarOpen ? 'w-[260px]' : 'w-0 -mr-[10px] invisible tablet:hidden'
        }`}
      >
        <MushafSidebar
          activeTab={sidebarTab}
          onChangeTab={changeSidebarTab}
          isLoading={isSurahsLoading}
          surahs={sidebarSurahs}
          selectedSurahId={selectedSurahId}
          onSelectSurah={selectSurah}
          verses={verseNumbers}
          selectedVerse={selectedVerse}
          onSelectVerse={setSelectedVerse}
          completedVerses={completedVerses}
          juzs={juzList}
          selectedJuz={selectedJuz}
          onSelectJuz={setSelectedJuz}
          pages={sidebarPages}
          selectedPage={currentPage}
          onSelectPage={setSelectedPage}
          hasMorePages={!!pagesQuery.hasNextPage}
          isLoadingMorePages={pagesQuery.isFetchingNextPage}
          onLoadMorePages={pagesQuery.fetchNextPage}
          fillHeight={fullPage}
          onGoToVerse={(surahId, verse) => {
            changeSidebarTab('Verse');
            setSelectedSurahId(surahId);
            setSelectedVerse(verse);
          }}
        />
      </div>

      {/* Right: Surah header + verses */}
      <div className="flex-1 min-w-0 flex flex-col gap-[15px]">
        <MushafToolbar
          surahNumber={toolbarSurahNumber}
          surahName={toolbarSurah?.name ?? ''}
          pageInfo={pageInfo}
          readingMode={readingMode}
          setReadingMode={setReadingMode}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        <div
          className={fullPage
            ? 'w-full flex flex-col gap-[10px]'
            : 'w-full flex flex-col gap-[10px] max-h-[562px] min-h-0 overflow-y-auto overscroll-contain tablet:max-h-none tablet:overflow-visible'}
        >
          {sidebarTab === 'Juz' && (
            <JuzView
              groups={juzGroups}
              surahs={surahs}
              isLoading={juzQuery.isLoading}
              isError={juzQuery.isError}
              readingMode={readingMode}
              onListen={setAudioTrack}
              onInfo={setInfoSurah}
              onTafsir={openTafsir}
              completedVerseKeys={mushafProgress?.CompletedVerses ?? []}
              onReadingModeChange={setReadingMode}
            />
          )}
          {sidebarTab === 'Page' && (
            <PageView
              page={currentPage}
              totalPages={totalPages}
              groups={pageGroups}
              surahs={surahs}
              isLoading={pageQuery.isLoading}
              isError={pageQuery.isError}
              readingMode={readingMode}
              onChangePage={setSelectedPage}
              onListen={setAudioTrack}
              onInfo={setInfoSurah}
              onTafsir={openTafsir}
              completedVerseKeys={mushafProgress?.CompletedVerses ?? []}
              onReadingModeChange={setReadingMode}
            />
          )}
          {isSurahTab && (
            <SurahView
              groups={surahGroups}
              surahs={surahs}
              isLoading={surahQuery.isLoading}
              isError={surahQuery.isError}
              readingMode={readingMode}
              scrollToVerse={sidebarTab === 'Verse' ? `${selectedSurahId}:${selectedVerse}` : undefined}
              onListen={setAudioTrack}
              onInfo={setInfoSurah}
              onTafsir={openTafsir}
              completedVerseKeys={mushafProgress?.CompletedVerses ?? []}
              onReadingModeChange={setReadingMode}
            />
          )}
          {/* end of the list loads the next page when visible */}
          <div ref={loadMoreRef} className="w-full min-h-[1px] flex justify-center">
            {activeQuery.isFetchingNextPage && <Spin />}
          </div>
          <TafsirModal
            open={tafsirVerseId !== null}
            onClose={() => setTafsirVerseId(null)}
            surahs={surahs}
            surahId={tafsirVerse ? Number(tafsirVerse.verseKey.split(':')[0]) : selectedSurahId}
            onSelectSurah={selectTafsirSurah}
            verses={tafsirVerses}
            verseId={tafsirVerseId ?? tafsirVerses[0].id}
            onChangeVerse={changeTafsirVerse}
            word={tafsirWord}
            onChangeWord={setTafsirWord}
            completedVerseKeys={mushafProgress?.CompletedVerses ?? []}
          />
          <SurahInfoModal surah={infoSurah} onClose={() => setInfoSurah(null)} />
        </div>
        {/* below the verse list, not inside its scroll box: inside it the player kept
            switching between pinned and in place while scrolling (it blinked) */}
        {audioTrack && (
          <MushafAudioPlayer
            track={audioTrack}
            onClose={() => setAudioTrack(null)}
          />
        )}
      </div>
    </div>
  );
}

MushafTabView.defaultProps = {
  onSidebarTabChange: undefined,
  mushafProgress: undefined,
  enrollmentId: undefined,
  bookmarkedVerses: undefined,
  slotId: undefined,
  initialSurahId: undefined,
  defaultSidebarOpen: true,
  onSurahChange: undefined,
  fullPage: false,
};

export default MushafTabView;
