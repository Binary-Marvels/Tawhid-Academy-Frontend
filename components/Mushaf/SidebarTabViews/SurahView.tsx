import React, { useEffect, useRef } from 'react';
import {
  MushafAudioTrack, MushafReadingMode, MushafSelectedWord, MushafSurahGroup, MushafVerse,
} from '../../../interface/mushaf.interface';
import { QuranChapter } from '../../../services/quran.service';
import { verseElementId } from '../../../utils/mushaf.constants';
import SurahSections from '../Content/SurahSections';

// Surah / Verse tabs: the selected surah with its description banner.
function SurahView({
  groups,
  surahs,
  isLoading,
  isError,
  readingMode,
  scrollToVerse,
  onListen,
  onInfo,
  onTafsir,
  completedVerseKeys,
  onReadingModeChange,
}: {
  groups: MushafSurahGroup[];
  surahs: QuranChapter[];
  isLoading: boolean;
  isError: boolean;
  readingMode: MushafReadingMode;
  scrollToVerse?: string;
  onListen: (track: MushafAudioTrack) => void;
  onInfo: (surah: QuranChapter) => void;
  onTafsir: (verses: MushafVerse[], verseId: number, word?: MushafSelectedWord) => void;
  completedVerseKeys: string[];
  onReadingModeChange: (mode: MushafReadingMode) => void;
}) {
// scrolling only when that verse loads
  const scrolledTo = useRef('');
  useEffect(() => {
    if (!scrollToVerse) {
      scrolledTo.current = '';
      return;
    }
    const target = `${scrollToVerse}-${readingMode}`;
    const element = document.getElementById(verseElementId(scrollToVerse));
    if (isLoading || !element || scrolledTo.current === target) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    scrolledTo.current = target;
  }, [scrollToVerse, isLoading, readingMode, groups]);

  return (
    <SurahSections
      groups={groups}
      surahs={surahs}
      isLoading={isLoading}
      isError={isError}
      readingMode={readingMode}
      banner="description"
      highlightedVerseKey={scrollToVerse}
      onListen={onListen}
      onInfo={onInfo}
      onTafsir={onTafsir}
      completedVerseKeys={completedVerseKeys}
      onReadingModeChange={onReadingModeChange}
    />
  );
}

SurahView.defaultProps = {
  scrollToVerse: undefined,
};

export default SurahView;
