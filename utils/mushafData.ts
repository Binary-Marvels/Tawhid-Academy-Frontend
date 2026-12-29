// will del this file once the api is connected
import {
  MushafVerse,
  QuranVerse,
} from "../interface/mushaf.interface";

const KHATTAB = 'Dr Mustafa Khattab, The Clear Quran';

// arabic, english per verse MushafVerse list for one surah
const toVerses = (chapter: number, verses: [string, string][]): MushafVerse[] => verses
  .map(([arabic, text], i) => ({
    // Al-Fatihah ids 1–7 match mushafVerseList, so their Tafsir opens
    id: chapter === 1 ? i + 1 : chapter * 1000 + i + 1,
    number: i + 1,
    verseKey: `${chapter}:${i + 1}`,
    arabic,
    isCompleted: false,
    translations: [{ text, source: KHATTAB }],
  }));

// english verse translations until the api sends them (Al-Fatihah 1–7, Al-Baqarah 1–5)
const FATIHAH_VERSES = toVerses(1, [
    ['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'In the Name of Allah—the Most Compassionate, Most Merciful.'],
    ['ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ', 'All praise is for Allah—Lord of all worlds,'],
    ['ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'the Most Compassionate, Most Merciful,'],
    ['مَٰلِكِ يَوْمِ ٱلدِّينِ', 'Master of the Day of Judgment.'],
    ['إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', 'You ˹alone˺ we worship and You ˹alone˺ we ask for help.'],
    ['ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', 'Guide us along the Straight Path,'],
    ['صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ', 'the Path of those You have blessed—not those You are displeased with, or those who are astray.'],
]);

const BAQARAH_VERSES = toVerses(2, [
    ['الٓمٓ', 'Alif-Lãm-Mĩm.'],
    ['ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًى لِّلْمُتَّقِينَ', 'This is the Book! There is no doubt about it—a guide for those mindful ˹of Allah˺,'],
    ['ٱلَّذِينَ يُؤْمِنُونَ بِٱلْغَيْبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ وَمِمَّا رَزَقْنَٰهُمْ يُنفِقُونَ', 'who believe in the unseen, establish prayer, and donate from what We have provided for them,'],
    ['وَٱلَّذِينَ يُؤْمِنُونَ بِمَآ أُنزِلَ إِلَيْكَ وَمَآ أُنزِلَ مِن قَبْلِكَ وَبِٱلْـَٔاخِرَةِ هُمْ يُوقِنُونَ', 'and who believe in what has been revealed to you ˹O Prophet˺ and what was revealed before you, and have sure faith in the Hereafter.'],
    ['أُو۟لَٰٓئِكَ عَلَىٰ هُدًى مِّن رَّبِّهِمْ ۖ وَأُو۟لَٰٓئِكَ هُمُ ٱلْمُفْلِحُونَ', 'It is they who are ˹truly˺ guided by their Lord, and it is they who will be successful.'],
]);

// translation text comes with footnote markers like <sup foot_note=123>1</sup>
// lang attribute for text in an api language ("arabic" / "ar", "urdu" / "ur"), so the Mushaf
// shows it in quran.com's font for that language (globals.css: Kitab / Mehr Nastaliq)
export const textLang = (language?: string) => {
  const name = language?.toLowerCase();
  if (name === 'arabic' || name === 'ar') return 'ar';
  if (name === 'urdu' || name === 'ur') return 'ur';
  return undefined;
};

export const plainTranslation = (text: string) => text
  .replace(/<sup[^>]*>.*?<\/sup>/g, '')
  .replace(/<[^>]+>/g, '')
  .trim();

// api verses -> verse cards, with the translations chosen in Settings (in that order)
export const toMushafVerses = (
  quranVerses: QuranVerse[],
  translationIds: string[],
): MushafVerse[] => quranVerses.map((quranVerse) => {
  const translations = translationIds
    .map((id) => quranVerse.translations?.find((t) => String(t.resource_id) === id))
    .filter((t): t is NonNullable<typeof t> => !!t)
    .map((t) => ({
      text: plainTranslation(t.text),
      source: t.resource_name,
      language: t.language_name,
    }));
  const urdu = translations.find((t) => t.language?.toLowerCase() === 'urdu');
  return {
    id: quranVerse.id,
    number: Number(quranVerse.verse_key.split(':')[1]),
    verseKey: quranVerse.verse_key,
    arabic: '',
    isCompleted: false,
    translations,
    urduTranslation: urdu ? { text: urdu.text, source: urdu.source } : undefined,
    quranVerse,
  };
});

// Settings > Word By Word language -> the api's language code for word translations
export const wordByWordLanguageCode = (language: string) => (language === 'اردو' ? 'ur' : 'en');

export const mushafSurahDetail = {
  number: 1,
  name: 'Al-Fatihah',
  arabicName: 'الفَاتِحَة',
  pageInfo: 'Page 1 | Juz 1 / Hizb 1',
  translationBy: 'Dr. Mustafa Khattab',
  description:
    'Read and listen to the full Surah Al-Fatihah (Chapter 1), consisting of 7 verses. Revealed in Mecca (Juz 1). It includes complete Arabic text with diacritics, translations, tafsirs, word-by-word meaning, and audio by Maher Al-Muaiqly, Abdul Basit and other reciters.',
};

export const mushafVerseList: MushafVerse[] = [
  {
    id: 1,
    number: 1,
    verseKey: '1:1',
    arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    isCompleted: true,
    translations: [
      {
        text: 'In the Name of Allah—the Most Compassionate, Most Merciful.',
        source: 'Dr Mustafa Khattab, The Clear Quran',
      },
      {
        text: 'In the Name of Allah—the All- Merciful, the Very Merciful.',
        source: 'T. Usmani',
      },
    ],
    urduTranslation: {
      text: 'اللہ کےنام سے جو رحمان و رحیم ہے',
      source: "Tafheem e Qur'an - Syed Abu Ali Maududi",
    },
  },
  {
    id: 2,
    number: 2,
    verseKey: '1:2',
    arabic: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ',
    arabicNumber: '١',
    isCompleted: true,
    translations: [
      {
        text: 'All praise is for Allah—Lord of all worlds,',
        source: 'Dr Mustafa Khattab, The Clear Quran',
      },
      {
        text: 'All praise is for Allah—Lord of all worlds,',
        source: 'T. Usmani',
      },
    ],
    urduTranslation: {
      text: 'تعریف اللہ ہی کے لیے ہے جو تمام کائنات کا رب ہے',
      source: "Tafheem e Qur'an - Syed Abu Ali Maududi",
    },
  },
];

// every verse that has dummy English / Urdu (first match wins, so mushafVerseList keeps its Urdu)
export const mushafDummyVerses: MushafVerse[] = [
  ...mushafVerseList,
  ...FATIHAH_VERSES,
  ...BAQARAH_VERSES,
];

export const mushafTranslationPage = '1.In the Name of Allah—the Most Compassionate, Most Merciful. 2.All praise is for Allah—Lord of all worlds,1 3.the Most Compassionate, Most Merciful,4.Master of the Day of Judgment. 5.You ˹alone˺ we worship and You ˹alone˺ we ask for help. 6.Guide us along the Straight Path, 7.the Path of those You have blessed—not those You are displeased with, or those who are astray.1';

// Quran.com chapter-reciter ID for Mahmoud Khalil Al-Husary (Murattal), its current default.
export const DEFAULT_MUSHAF_RECITER_ID = 6;

// translator ids from /mushaf/translations; 84 = T. Usmani (English), the backend's default.
// (Dr. Mustafa Khattab is not offered by the Quran.com API.)
export const DEFAULT_MUSHAF_TRANSLATION_IDS = ['84'];

export const mushafSettings = {
  // Uthmani font style: value is the store's UthmaniFontVersion
  fontStyles: [
    { value: 'V2', label: 'King Fahad Complex V2' },
    { value: 'V1', label: 'King Fahad Complex V1' },
  ],
  wbwLanguages: ['اردو', 'English'],
  wbwSourceNote: 'Word by word translation source: quranwbw. This source is independent of the verse translation selection.',
  recitationSourceNote: 'Recitation source: With kind permission of Tafsir Center',
  onClickOptions: ['Recitation'] as const,
  wordDisplayOptions: ['Translation', 'Transliteration'] as const,
};

// student progress tab, will come from the backend
export const mushafStudentProgress = {
  ayahsRead: 343,
  surahsCompleted: 3,
  completedAyahs: {
    '1:1': '29 Jul 2026, 05:20 PM',
    '1:2': '30 Jul 2026, 05:20 PM',
    '1:3': '01 Aug 2026, 05:20 PM',
  } as Record<string, string>,
  recent: Array.from({ length: 6 }, (_, index) => ({
    id: index + 1,
    surahName: 'Al-Fatihah',
    ayahsRead: 3,
    totalAyahs: 7,
    lastRead: '29 Jul 2026, 05:20 PM',
    image: '/assets/images/book1.svg',
  })),
};
