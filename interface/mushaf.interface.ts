export interface MushafSurah {
  id: number;
  number: number;
  name: string;
  isCompleted: boolean;
}

export interface MushafSection {
  number: number;
  isCompleted: boolean;
}

export interface MushafSessionProgress {
  CurrentChapter?: { id: number } | null;
  CompletedChapters?: { id: number }[];
  CurrentJuz?: { juzNumber: number } | null;
  CompletedJuzs?: { juzNumber: number }[];
  CurrentPage?: { pageNumber: number } | null;
  CompletedPages?: { pageNumber: number }[];
  CurrentVerseKey?: string | null;
  CompletedVerses?: string[];
  _count?: { CompletedVerses?: number; TotalVerses?: number };
}

export interface MushafTranslation {
  text: string;
  source: string;
  // api language name ("english", "urdu", "arabic"); arabic text gets quran.com's Kitab font
  language?: string;
}

export interface MushafVerse {
  id: number;
  number: number;
  verseKey: string;
  arabic: string;
  arabicNumber?: string;
  isCompleted: boolean;
  translations: MushafTranslation[];
  urduTranslation?: MushafTranslation;
  quranVerse?: QuranVerse;
}

export interface MushafTafsirBlock {
  type: 'lead' | 'text' | 'arabic' | 'note';
  text: string;
}

export interface MushafTafsirSection {
  title: string;
  blocks: MushafTafsirBlock[];
}

export interface MushafTafsir {
  title: string;
  subtitle?: string;
  sections: MushafTafsirSection[];
}

export interface MushafTajweedColor {
  value: string;
  label: string;
  color: string;
}

export type MushafReadingMode = 'verse' | 'reading' | 'translation';

export type MushafTranslationLayout = 'lineByLine' | 'text' | 'justified';

export interface MushafTranslationLine {
  number: number;
  text: string;
}

export type MushafSidebarTab = 'Surah' | 'Verse' | 'Juz' | 'Page';

export interface QuranWordText {
  text: string | null;
  language_name: string;
}

export interface QuranWord {
  id: number;
  position: number;
  char_type_name: 'word' | 'end';
  page_number: number;
  line_number: number;
  code_v2: string;
  // King Fahad Complex V1 glyph and its page font (Settings > Font style)
  code_v1?: string;
  v1_page?: number;
  text_uthmani: string;
  text_indopak?: string;
  text_indopak_nastaleeq?: string;
  audio_url?: string | null;
  translation?: QuranWordText;
  transliteration?: QuranWordText;
}

export type QuranWordDisplayOption = 'Translation' | 'Transliteration';
export type QuranWordClickOption = 'Recitation';

export interface QuranVerse {
  id: number;
  verse_number: number;
  verse_key: string;
  text_uthmani: string;
  text_uthmani_simple: string;
  text_uthmani_tajweed: string;
  text_imlaei: string;
  text_indopak: string;
  text_qpc_hafs: string;
  code_v2: string;
  v2_page: number;

  // Verse details
  page_number: number;
  juz_number: number;
  hizb_number: number;
  rub_el_hizb_number: number;
  ruku_number: number;
  manzil_number: number;
  sajdah_number: number | null;
  words: QuranWord[];
  pageId: string;
  // translations the verses were requested with (Settings > Translation)
  translations?: QuranVerseTranslation[];
}

export interface QuranVerseTranslation {
  resource_id: number;
  resource_name: string;
  language_name: string;
  text: string;
}

// one translator from /mushaf/translations
export interface QuranTranslationResource {
  id: number;
  name: string;
  author_name?: string;
  language_name: string;
}

export interface MushafSurahGroup {
  chapter: number;
  startsHere: boolean;
  verses: QuranVerse[];
}

export type ArabicStyle = 'Uthmani' | 'IndoPak' | 'Tajweed';

// Uthmani font style: King Fahad Complex V2 (default) or V1
export type UthmaniFontVersion = 'V2' | 'V1';

export interface MushafAudioTrack {
  chapter: number;
  verseKey?: string;
  // play only verseKey and stop at its end (bookmarks)
  verseOnly?: boolean;
}

export interface MushafSelectedWord {
  position: number;
  total: number;
}

export interface MushafTranslationOption {
  id: string;
  name: string;
  info?: boolean;
}

export interface MushafTranslationGroup {
  language: string;
  options: MushafTranslationOption[];
}

// one tafsir from /mushaf/tafsirs
export interface MushafTafsirResource {
  id: number;
  name: string;
  authorName: string | null;
  languageName: string;
}

// /mushaf/tafsirs/:tafsirId/:verseKey
export interface MushafVerseTafsir {
  tafsirId: number;
  verseKey: string;
  name: string | null;
  verses: string[];
  text: string;
}
