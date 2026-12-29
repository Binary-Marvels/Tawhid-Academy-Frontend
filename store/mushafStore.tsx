import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MushafStoreActions, MushafStoreState } from './mushafStore.interface';
import { DEFAULT_FONT_SIZE } from '../utils/mushaf.constants';
import { DEFAULT_MUSHAF_RECITER_ID, DEFAULT_MUSHAF_TRANSLATION_IDS } from '../utils/mushafData';

// Mushaf reading settings shared by the settings drawer and every place that shows Arabic text
const useMushafStore = create<MushafStoreState & MushafStoreActions>()(
  persist(
    (set) => ({
      surahName: '',
      setSurahName: (value) => set({ surahName: value }),
      // Uthmani / IndoPak / Tajweed
      arabicStyle: 'Uthmani',
      setArabicStyle: (value) => set({ arabicStyle: value }),
      // Font size step from the settings (1–10)
      arabicFontSize: DEFAULT_FONT_SIZE,
      setArabicFontSize: (value) => set({ arabicFontSize: value }),
      translationFontSize: DEFAULT_FONT_SIZE,
      setTranslationFontSize: (value) => set({ translationFontSize: value }),
      translationLayout: 'lineByLine',
      setTranslationLayout: (value) => set({ translationLayout: value }),
      wordByWordFontSize: DEFAULT_FONT_SIZE,
      setWordByWordFontSize: (value) => set({ wordByWordFontSize: value }),
      resetArabicSettings: () => set({
        arabicStyle: 'Uthmani',
        arabicFontSize: DEFAULT_FONT_SIZE,
        reciterId: DEFAULT_MUSHAF_RECITER_ID,
        uthmaniFont: 'V2',
        copyAsGlyphs: false,
      }),
      resetTranslationSettings: () => set({
        translationFontSize: DEFAULT_FONT_SIZE,
        translationLayout: 'lineByLine',
        selectedTranslationIds: DEFAULT_MUSHAF_TRANSLATION_IDS,
        readingTranslationId: null,
      }),
      wordByWordLanguage: 'English',
      wordByWordOnClick: ['Recitation'],
      wordByWordOnHold: ['Translation'],
      wordByWordBelow: [],
      setWordByWordLanguage: (value) => set({ wordByWordLanguage: value }),
      setWordByWordOnClick: (value) => set({ wordByWordOnClick: value }),
      setWordByWordOnHold: (value) => set({ wordByWordOnHold: value }),
      setWordByWordBelow: (value) => set({ wordByWordBelow: value }),
      resetWordByWordSettings: () => set({
        wordByWordFontSize: DEFAULT_FONT_SIZE,
        wordByWordLanguage: 'English',
        wordByWordOnClick: ['Recitation'],
        wordByWordOnHold: ['Translation'],
        wordByWordBelow: [],
      }),
      goToVerseKey: null,
      setGoToVerseKey: (value) => set({ goToVerseKey: value }),
      enrollmentId: null,
      setEnrollmentId: (value) => set({ enrollmentId: value }),
      bookmarkedVerses: [],
      setBookmarkedVerses: (value) => set({ bookmarkedVerses: value }),
      settingsView: null,
      setSettingsView: (value) => set({ settingsView: value }),
      selectedTranslationIds: DEFAULT_MUSHAF_TRANSLATION_IDS,
      // a translation just added (e.g. urdu) is the one the reading view shows next
      setSelectedTranslationIds: (value) => set((state) => {
        const added = value.find((id) => !state.selectedTranslationIds.includes(id));
        const keep = state.readingTranslationId && value.includes(state.readingTranslationId)
          ? state.readingTranslationId
          : null;
        return { selectedTranslationIds: value, readingTranslationId: added ?? keep };
      }),
      readingTranslationId: null,
      setReadingTranslationId: (value) => set({ readingTranslationId: value }),
      playingVerseKey: null,
      playingWordPosition: null,
      reciterId: DEFAULT_MUSHAF_RECITER_ID,
      setReciterId: (value) => set({ reciterId: value }),
      uthmaniFont: 'V2',
      setUthmaniFont: (value) => set({ uthmaniFont: value }),
      copyAsGlyphs: false,
      setCopyAsGlyphs: (value) => set({ copyAsGlyphs: value }),
      activeAudio: null,
      setActiveAudio: (value) => set({ activeAudio: value }),
      // set by a teacher's session; null elsewhere so no "mark complete" button shows
      markVerseComplete: null,
      setMarkVerseComplete: (value) => set({ markVerseComplete: value }),
      isAudioPlaying: false,
      setIsAudioPlaying: (value) => set({ isAudioPlaying: value }),
      audioStopRequest: 0,
      stopAudio: () => set((state) => ({ audioStopRequest: state.audioStopRequest + 1 })),
      setPlayingWord: (verseKey, position) => set((state) => (
        state.playingVerseKey === verseKey && state.playingWordPosition === position
          ? state
          : { playingVerseKey: verseKey, playingWordPosition: position }
      )),
    }),
    {
      name: 'mushaf-settings',
      version: 1,
      migrate: (persistedState: any) => ({
        ...persistedState,
        // Existing installs persisted the former default reciter (Alafasy, ID 7).
        reciterId: persistedState?.reciterId === 7
          ? DEFAULT_MUSHAF_RECITER_ID
          : persistedState?.reciterId,
      }),
      partialize: (state) => ({
        arabicStyle: state.arabicStyle,
        arabicFontSize: state.arabicFontSize,
        translationFontSize: state.translationFontSize,
        translationLayout: state.translationLayout,
        wordByWordFontSize: state.wordByWordFontSize,
        wordByWordLanguage: state.wordByWordLanguage,
        wordByWordOnClick: state.wordByWordOnClick,
        wordByWordOnHold: state.wordByWordOnHold,
        wordByWordBelow: state.wordByWordBelow,
        selectedTranslationIds: state.selectedTranslationIds,
        readingTranslationId: state.readingTranslationId,
        reciterId: state.reciterId,
        uthmaniFont: state.uthmaniFont,
        copyAsGlyphs: state.copyAsGlyphs,
      }),
    },
  ),
);

// the translation the reading view shows: the one picked there, else the first selected
export const selectReadingTranslationId = (state: MushafStoreState) => (
  state.readingTranslationId && state.selectedTranslationIds.includes(state.readingTranslationId)
    ? state.readingTranslationId
    : state.selectedTranslationIds[0] ?? null
);

export default useMushafStore;
