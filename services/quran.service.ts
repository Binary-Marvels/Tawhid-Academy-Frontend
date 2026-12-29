/* eslint-disable @typescript-eslint/no-unused-vars */
import Axios from 'axios';
import {
  MushafSurah, MushafSurahGroup, QuranVerse,
} from '../interface/mushaf.interface';

export interface QuranChapter extends MushafSurah {
  name_arabic: string;
  translated_name?: string;
  revelation_place?: string;
  verses_count: number;
  pages: number[];
}

// groups verses by surah
export const groupBySurah = (verses: QuranVerse[]): MushafSurahGroup[] => verses
  .reduce<MushafSurahGroup[]>((groups, verse) => {
    const [chapter, verseNumber] = verse.verse_key.split(':').map(Number);
    const lastGroup = groups[groups.length - 1];
    if (lastGroup?.chapter === chapter) lastGroup.verses.push(verse);
    else groups.push({ chapter, startsHere: verseNumber === 1, verses: [verse] });
    return groups;
  }, []);

export const getQuranVerse = async (verseKey: string): Promise<QuranVerse> => Axios.get('/api/quran/verses', { params: { verse_key: verseKey } })
  .then((res) => res.data.verse);
