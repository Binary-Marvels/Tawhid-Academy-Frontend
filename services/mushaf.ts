/* eslint-disable max-len */
import { axios } from '../utils/axios';
import { QuranChapter } from './quran.service';
import { QuranVerse } from '../interface/mushaf.interface';
import useMushafStore from '../store/mushafStore';
import { wordByWordLanguageCode } from '../utils/mushafData';

export const getMushaf = async () => axios.get('/mushaf').then((res) => res.data);

const toQuranChapter = (chapter: any): QuranChapter => ({
  id: chapter.id,
  number: chapter.id,
  name: chapter.nameSimple,
  name_arabic: chapter.nameArabic,
  translated_name: chapter.translatedName ?? '',
  revelation_place: chapter.revelationPlace,
  verses_count: chapter.versesCount,
  pages: [],
  isCompleted: false,
});

export const getQuranChapters = async (search?: string): Promise<QuranChapter[]> => axios.get('/mushaf/chapters', { params: { search } }).then((res) => res.data.chapters.map(toQuranChapter));

const VERSES_PER_PAGE = 50;

// word translations come in the language chosen in Settings > Word By Word
const currentWordLanguage = () => wordByWordLanguageCode(useMushafStore.getState().wordByWordLanguage);

export const getQuranVerses = async ({
  translations, perPage, language, ...params
}: {
  chapterId?: number;
  juzId?: number;
  pageId?: number;
  page: number;
  // translator ids chosen in Settings (backend allows at most 5)
  translations?: string[];
  perPage?: number;
  // word by word language code ("ur" / "en"), defaults to the Settings choice
  language?: string;
}) => axios
    .get('/mushaf/verses', {
      params: {
        ...params,
        language: language ?? currentWordLanguage(),
        per_page: perPage ?? VERSES_PER_PAGE,
        translations: translations?.length ? translations.join(',') : undefined,
      },
    })
    .then((res) => res.data);

// surah info (themes, background) in en / ur / ar: { source, text (html) }
export const getSurahInfo = async (chapterId: number, language: string) => axios
  .get(`/mushaf/chapters/${chapterId}/info`, { params: { language } })
  .then((res) => res.data);

// marks a verse as read in this session (records the student's mushaf progress);
// each verse can be attempted once per enrolment. includePrevious also marks the
// earlier verses of the surah not read yet (returned as previousVerses)
export const attemptVerse = async ({ verseKey, ...params }: {
  verseKey: string;
  slotId: number;
  enrollmentId: number;
  chapterId: number;
  juzId: number;
  hizbId: number;
  pageId: string;
  includePrevious?: boolean;
}): Promise<{ previousVerses?: string[] }> => axios
  .post(`/mushaf/verses/attempt/${verseKey}`, null, { params })
  .then((res) => res.data);

// every tafsir the backend offers (id, name, languageName)
export const getTafsirs = async () => axios.get('/mushaf/tafsirs').then((res) => res.data);

// one verse's tafsir: { name, verses (keys this text covers), text (html) }
export const getVerseTafsir = async (tafsirId: number, verseKey: string) => axios
  .get(`/mushaf/tafsirs/${tafsirId}/${verseKey}`)
  .then((res) => res.data);

export const getChapterTafsirPage = async (
  tafsirId: number,
  chapterId: number,
  page: number,
  perPage = 10,
) => axios
  .get(`/mushaf/tafsirs/${tafsirId}/chapter/${chapterId}`, { params: { page, perPage } })
  .then((res) => res.data);

export const getAllChapterTafsir = async (tafsirId: number, chapterId: number) => {
  const entries: Array<{ verse_key: string; text: string }> = [];
  let page: number | null = 1;
  while (page) {
    // eslint-disable-next-line no-await-in-loop
    const data: any = await getChapterTafsirPage(tafsirId, chapterId, page);
    entries.push(...(data?.tafsirs ?? []));
    page = data?.pagination?.next_page ?? null;
  }
  return entries;
};

// every verse of a surah (all pages), e.g. for the Tafsir modal's verse picker
export const getAllChapterVerses = async (
  chapterId: number,
  translations?: string[],
): Promise<QuranVerse[]> => {
  const verses: QuranVerse[] = [];
  let page: number | null = 1;
  while (page) {
    // eslint-disable-next-line no-await-in-loop
    const data: any = await getQuranVerses({ chapterId, page, translations });
    verses.push(...(data?.verses ?? []));
    page = data?.pagination?.next_page ?? null;
  }
  return verses;
};

// bookmarks / student progress: first page only, until their own apis are wired
export const getQuranChapterVerses = async (chapterId: number): Promise<QuranVerse[]> => getQuranVerses({ chapterId, page: 1 }).then((data) => data.verses);

export const getChapterAudio = async (chapter: number, reciterId?: number) => axios
  .get(`/mushaf/chapters/${chapter}/audio`, { params: { reciterId } })
  .then((res) => res.data);

export const getVerseAudio = async (verseKey: string, recitationId?: number) => axios
  .get(`/mushaf/verses/${verseKey}/audio`, { params: { recitationId } })
  .then((res) => res.data);

export const getJuzs = async () => axios.get('/mushaf/juzs').then((res) => res.data);

export const getPages = async ({ skip, take }: { skip: number; take: number }) => axios
  .get('/mushaf/pages', { params: { skip, take } })
  .then((res) => res.data);

export const addVerseBookmark = async (enrollmentId: number, data: {
  verseKey: string;
  chapterId: number;
  juzId?: number;
  hizbId?: number;
  pageId: string;
}) => axios
    .post(`/mushaf/verses/bookmark/${enrollmentId}`, null, { params: data })
    .then((res) => res.data);

export default getMushaf;
export const getReciters = async (search?: string) => axios.get('/mushaf/reciters', { params: { search } }).then((res) => res.data);

// translators the backend offers (Quran.com resources); search by name, id or language
export const getTranslations = async (search?: string) => axios
  .get('/mushaf/translations', { params: { search } })
  .then((res) => res.data);

export const getBookmarkverses = async ({
  enrollmentId,
  skip,
  take,
  translations,
}: {
  enrollmentId: number | null;
  skip?: number;
  take?: number;
  // translator ids chosen in Settings (backend allows at most 5)
  translations?: string[];
}) => axios
    .get(`/mushaf/verses/bookmark/${enrollmentId}`, {
      params: {
        skip,
        take,
        translations: translations?.length ? translations.join(',') : undefined,
        language: currentWordLanguage(),
      },
    })
    .then((res) => res.data);

export const removeBookmarkverse = async (bookmarkId: number | null) => axios.delete(`/mushaf/verses/bookmark/${bookmarkId}`).then((res) => res.data);

export const mushafStudentProgress = async (studentId: number) => axios.get(`/mushaf/student-progress/${studentId}`).then((res) => res.data);

export const mushafStudentChapterProgress = async ({
  chapterId,
  studentId,
  skip,
  take,
  translationId,
}: {
  chapterId: number;
  studentId: number;
  skip?: number;
  take?: number;
  // first translator chosen in Settings, for the table's translation column
  translationId?: string;
}) => axios
    .get(`/mushaf/student-chapter-progress/${chapterId}`, {
      params: {
        studentId, skip, take, translationId,
      },
    })
    .then((res) => res.data);
