import React from 'react';
import { Image, Spin } from 'antd';
import {
  MushafAudioTrack, MushafReadingMode, MushafSelectedWord, MushafSurahGroup, MushafVerse,
} from '../../../interface/mushaf.interface';
import { QuranChapter } from '../../../services/quran.service';
import { plainTranslation, toMushafVerses } from '../../../utils/mushafData';
import useMushafStore, { selectReadingTranslationId } from '../../../store/mushafStore';
import { verseElementId } from '../../../utils/mushaf.constants';
import SurahBanner from './SurahBanner';
import VerseCard from './VerseCard';
import SurahCard from './SurahCard';

// show each surah's banner when it starts, followed by its verses in the toolbar's reading mode
function SurahSections({
  groups,
  surahs,
  isLoading,
  isError,
  readingMode,
  banner,
  highlightedVerseKey,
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
  banner: 'description' | 'translatedName';
  highlightedVerseKey?: string;
  onListen: (track: MushafAudioTrack) => void;
  onInfo: (surah: QuranChapter) => void;
  onTafsir: (verses: MushafVerse[], verseId: number, word?: MushafSelectedWord) => void;
  completedVerseKeys: string[];
  onReadingModeChange: (mode: MushafReadingMode) => void;
}) {
  const translationIds = useMushafStore((state) => state.selectedTranslationIds);
  const readingTranslationId = useMushafStore(selectReadingTranslationId);

  if (isLoading) {
    return (
      <div className="w-full flex justify-center py-[40px]">
        <Spin />
      </div>
    );
  }

  if (isError || !groups.length) return <SurahCard verses={[]} />;

  return (
    <>
      {groups.map((group) => {
        const surah = surahs.find((item) => item.number === group.chapter);
        // translations chosen in Settings > Translation, in that order
        const verses = toMushafVerses(group.verses, translationIds)
          .map((verse) => ({ ...verse, isCompleted: completedVerseKeys.includes(verse.verseKey) }));
        // the reading view shows one translation: the one picked in the banner (urdu, english...)
        const translation = group.verses.flatMap((quranVerse) => {
          const match = quranVerse.translations
            ?.find((item) => String(item.resource_id) === readingTranslationId);
          return match
            ? [{
              number: Number(quranVerse.verse_key.split(':')[1]),
              text: plainTranslation(match.text),
            }]
            : [];
        });
        const showBismillah = readingMode !== 'verse'
          && group.startsHere
          && group.chapter !== 1
          && group.chapter !== 9;

        return (
          <div key={group.chapter} className="w-full flex flex-col gap-[10px]">
            {group.startsHere && surah && (
              <SurahBanner
                number={surah.number}
                name={surah.name}
                arabicName={surah.name_arabic}
                description={banner === 'description'
                  ? `Read and listen to the full Surah ${surah.name} (Chapter ${surah.number}), consisting of ${surah.verses_count} verses.`
                  : undefined}
                translatedName={surah.translated_name}
                readingMode={readingMode}
                onListen={() => onListen({ chapter: surah.number })}
                onInfo={() => onInfo(surah)}
                onReadingModeChange={onReadingModeChange}
              />
            )}

            <div className="w-full flex flex-col gap-[12px] pt-[12px] pb-[32px]">
              {showBismillah && (
                <div className="flex w-full flex-col items-center gap-[6px]">
                  <Image
                    src="/assets/images/bismiallah.svg"
                    alt="Bismillah"
                    width={220}
                    height={45}
                    preview={false}
                    className="h-auto max-w-full object-contain brightness-0"
                  />
                  <p className="m-0 text-center text-[18px] leading-[22px] text-[#666]">
                    In the Name of Allah—the Most Compassionate, Most Merciful
                  </p>
                </div>
              )}
              {readingMode === 'verse'
                && verses.map((verse) => (
                  <div key={verse.id} id={verseElementId(verse.verseKey)} className="scroll-mt-[16px]">
                    <VerseCard
                      verse={verse}
                      quranVerse={verse.quranVerse}
                      isHighlighted={verse.verseKey === highlightedVerseKey}
                      onPlay={() => onListen({ chapter: group.chapter, verseKey: verse.verseKey })}
                      onTafsir={() => onTafsir(verses, verse.id)}
                    />
                  </div>
                ))}
              {readingMode === 'reading' && (
                <SurahCard
                  verses={group.verses}
                  highlightedVerseKey={highlightedVerseKey}
                  onWordClick={(quranVerse, word) => onTafsir(verses, quranVerse.id, word)}
                />
              )}
              {readingMode === 'translation' && translation.length > 0 && (
                <SurahCard translation={translation} />
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}

SurahSections.defaultProps = {
  highlightedVerseKey: undefined,
};

export default SurahSections;
