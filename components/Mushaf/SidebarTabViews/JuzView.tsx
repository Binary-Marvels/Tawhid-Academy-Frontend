import React from 'react';
import {
  MushafAudioTrack, MushafReadingMode, MushafSelectedWord, MushafSurahGroup, MushafVerse,
} from '../../../interface/mushaf.interface';
import { QuranChapter } from '../../../services/quran.service';
import SurahSections from '../Content/SurahSections';

function JuzView({
  groups,
  surahs,
  isLoading,
  isError,
  readingMode,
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
  onListen: (track: MushafAudioTrack) => void;
  onInfo: (surah: QuranChapter) => void;
  onTafsir: (verses: MushafVerse[], verseId: number, word?: MushafSelectedWord) => void;
  completedVerseKeys: string[];
  onReadingModeChange: (mode: MushafReadingMode) => void;
}) {
  return (
    <SurahSections
      groups={groups}
      surahs={surahs}
      isLoading={isLoading}
      isError={isError}
      readingMode={readingMode}
      banner="translatedName"
      onListen={onListen}
      onInfo={onInfo}
      onTafsir={onTafsir}
      completedVerseKeys={completedVerseKeys}
      onReadingModeChange={onReadingModeChange}
    />
  );
}

export default JuzView;
