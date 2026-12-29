import {
  ArabicStyle,
  MushafTranslationLayout,
  QuranWordClickOption,
  QuranWordDisplayOption,
  UthmaniFontVersion,
} from '../interface/mushaf.interface';

export type MushafSettingsView = 'settings' | 'translations' | null;

export interface MushafStoreState {
  surahName: string;
  arabicStyle: ArabicStyle;
  arabicFontSize: number;
  translationFontSize: number;
  translationLayout: MushafTranslationLayout;
  wordByWordFontSize: number;
  wordByWordLanguage: string;
  wordByWordOnClick: QuranWordClickOption[];
  wordByWordOnHold: QuranWordDisplayOption[];
  wordByWordBelow: QuranWordDisplayOption[];
  goToVerseKey: string | null;
  enrollmentId: number | null;
  bookmarkedVerses: { id: number; VerseKey: string }[];
  settingsView: MushafSettingsView;
  selectedTranslationIds: string[];
  // the one translation shown in the Reading > Translation view (one of the selected ones)
  readingTranslationId: string | null;
  // word the audio player is reciting right now (highlighted like quran.com)
  playingVerseKey: string | null;
  playingWordPosition: number | null;
  // reciter chosen in Settings > Arabic, used by the audio player
  reciterId: number;
  // Settings > Arabic: Uthmani font style, and whether copying gives glyph codes
  uthmaniFont: UthmaniFontVersion;
  copyAsGlyphs: boolean;
  // the audio player that played last (only one plays at a time) and whether it is playing;
  // verse / surah / bookmark play buttons show play or pause from this and control it
  activeAudio: MushafActiveAudio | null;
  // set by a teacher's session: marks a verse as read for the student (verse attempt);
  // null elsewhere (student dashboard, reading without a session), so no button shows
  markVerseComplete: ((verseKey: string) => Promise<boolean>) | null;
  isAudioPlaying: boolean;
  // bumped to stop and close every audio player (navigating away)
  audioStopRequest: number;
}

export interface MushafActiveAudio {
  id: string;
  // where it plays: 'mushaf' (verses / surah), 'bookmarks', 'tafsir'
  scope: string;
  play: () => void;
  pause: () => void;
}

export interface MushafStoreActions {
  setSurahName: (value: string) => void;
  setArabicStyle: (value: ArabicStyle) => void;
  setArabicFontSize: (value: number) => void;
  setTranslationFontSize: (value: number) => void;
  setTranslationLayout: (value: MushafTranslationLayout) => void;
  setWordByWordFontSize: (value: number) => void;
  resetArabicSettings: () => void;
  resetTranslationSettings: () => void;
  setReadingTranslationId: (value: string | null) => void;
  setWordByWordLanguage: (value: string) => void;
  setWordByWordOnClick: (value: QuranWordClickOption[]) => void;
  setWordByWordOnHold: (value: QuranWordDisplayOption[]) => void;
  setWordByWordBelow: (value: QuranWordDisplayOption[]) => void;
  resetWordByWordSettings: () => void;
  setGoToVerseKey: (value: string | null) => void;
  setEnrollmentId: (value: number | null) => void;
  setBookmarkedVerses: (value: { id: number; VerseKey: string }[]) => void;
  setSettingsView: (value: MushafSettingsView) => void;
  setSelectedTranslationIds: (value: string[]) => void;
  setPlayingWord: (verseKey: string | null, position: number | null) => void;
  setReciterId: (value: number) => void;
  setUthmaniFont: (value: UthmaniFontVersion) => void;
  setCopyAsGlyphs: (value: boolean) => void;
  setActiveAudio: (value: MushafActiveAudio | null) => void;
  setMarkVerseComplete: (value: ((verseKey: string) => Promise<boolean>) | null) => void;
  setIsAudioPlaying: (value: boolean) => void;
  stopAudio: () => void;
}
