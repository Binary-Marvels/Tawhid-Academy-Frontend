import React from 'react';
import { Button, Image, Select } from 'antd';
import {
  CheckOutlined, CloseOutlined, LeftOutlined, PauseOutlined, RightOutlined,
} from '@ant-design/icons';
import useMushafAudioButton from '../../../hooks/useMushafAudioButton';
import {
  MushafAudioTrack, MushafSelectedWord, MushafSurah, MushafVerse, QuranVerse,
} from '../../../interface/mushaf.interface';
import {
  ARABIC_FONT, DIVIDER, ICON_BUTTON, MUSHAF_BOX, TAFSIR_SELECT,
} from '../../../utils/mushaf.constants';
import QuranText from '../Content/QuranText';
import BookmarkButton from '../Content/BookmarkButton';
import CopyVerseButton from '../Content/CopyVerseButton';
import MarkVerseCompleteButton from '../Content/MarkVerseCompleteButton';
import { selectSearch } from '../../../utils/searchText';

const PAGE_BUTTON = `!w-[32px] !h-[32px] !min-w-0 !p-0 !gap-0 !flex !items-center !justify-center !rounded-[4px] !shadow-none ${MUSHAF_BOX} hover:!bg-[rgba(217,217,217,0.15)] hover:!border-[rgba(142,142,147,0.2)] disabled:!bg-[rgba(217,217,217,0.15)] disabled:!border-[rgba(142,142,147,0.2)]`;

function Divider() {
  return <span className={DIVIDER} />;
}

export function TafsirHeader({
  onClose,
  surahs,
  surahId,
  onSelectSurah,
  verses,
  verseIndex,
  onChangeVerse,
}: {
  onClose: () => void;
  surahs: MushafSurah[];
  surahId: number;
  onSelectSurah: (id: number) => void;
  verses: MushafVerse[];
  verseIndex: number;
  onChangeVerse: (id: number) => void;
}) {
  const verse = verses[verseIndex];

  return (
    <div className="w-full flex flex-col gap-[25px]">
      <div className="w-full flex items-start justify-between gap-[15px]">
        <div className="flex flex-wrap items-center gap-[15px]">
          <div className="flex items-center gap-[15px]">
            <Select
              value={surahId}
              {...selectSearch}
              onChange={onSelectSurah}
              options={surahs.map((surah) => ({ value: surah.id, label: surah.name }))}
              popupMatchSelectWidth={false}
              className={`!w-[113px] ${TAFSIR_SELECT}`}
            />
            <Select
              value={verse?.id}
              {...selectSearch}
              onChange={onChangeVerse}
              placeholder="Select Verse"
              options={verses.map((item) => ({ value: item.id, label: `Verse ${item.number}` }))}
              popupMatchSelectWidth={false}
              className={`!w-[128px] ${TAFSIR_SELECT}`}
            />
          </div>
          <div className="flex items-center gap-[15px]">
            <Button
              aria-label="Previous verse"
              disabled={verseIndex <= 0}
              onClick={() => onChangeVerse(verses[verseIndex - 1].id)}
              className={PAGE_BUTTON}
            >
              <LeftOutlined className={`text-[12px] ${verseIndex <= 0 ? 'text-[#C4CDD5]' : 'text-[#8E8E93]'}`} />
            </Button>
            <Button
              aria-label="Next verse"
              disabled={verseIndex >= verses.length - 1}
              onClick={() => onChangeVerse(verses[verseIndex + 1].id)}
              className={PAGE_BUTTON}
            >
              <RightOutlined className={`text-[12px] ${verseIndex >= verses.length - 1 ? 'text-[#C4CDD5]' : 'text-[#8E8E93]'}`} />
            </Button>
          </div>
        </div>
        <Button
          type="text"
          aria-label="Close"
          onClick={onClose}
          className="!w-[32px] !h-[32px] !min-w-0 !p-0 !gap-0 !flex !items-center !justify-center !shrink-0 !rounded-[8px] !border-0 !shadow-none !bg-[rgba(241, 171, 22,0.3)] hover:!bg-[rgba(241, 171, 22,0.3)]"
        >
          <CloseOutlined className="text-[13px] text-[#F1AB16]" />
        </Button>
      </div>
      {verse && <Divider />}
    </div>
  );
}

function TafsirTop({
  verses,
  verseIndex,
  word,
  onChangeWord,
  onPlay,
  quranVerse,
  isCompleted,
}: {
  verses: MushafVerse[];
  verseIndex: number;
  word: MushafSelectedWord | null;
  onChangeWord: (word: MushafSelectedWord | null) => void;
  onPlay: (track: MushafAudioTrack) => void;
  quranVerse?: QuranVerse;
  isCompleted?: boolean;
}) {
  const verse = verses[verseIndex];
  // pause while this verse is being recited in the tafsir, play / resume otherwise
  const audio = useMushafAudioButton('tafsir', (key) => !!verse && key === verse.verseKey, () => verse && onPlay({
    chapter: Number(verse.verseKey.split(':')[0]),
    verseKey: verse.verseKey,
  }));
  const englishTranslation = verse?.translations[0];
  const selectedWord = word
    ? quranVerse?.words.find((item) => item.char_type_name === 'word' && item.position === word.position)
    : undefined;

  if (!verse) return null;

  return (
    <div className="w-full flex items-start gap-[5px]">
      <div className="w-[32px] shrink-0 flex flex-col items-center">
        <span className="w-[32px] h-[32px] flex items-center justify-center rounded-full bg-[rgba(255,251,235,0.5)] border-2 border-solid border-[#D97706] shadow-[inset_0px_2px_4px_2px_rgba(0,0,0,0.05)] text-[14px] leading-[16px] font-bold text-[#1E293B]">
          {verse.number}
        </span>
        <span className="pt-[4px] text-[12px] leading-[20px] font-bold text-[#EA580C]">
          {verse.verseKey}
        </span>
      </div>

      <div className="flex-1 min-w-0 flex flex-col items-start gap-[16px] pl-[12px]">
        <div className="h-[16px] flex items-center gap-[15px] [&_.ant-image]:!flex [&_.ant-image]:!items-center [&_.ant-image-img]:!block [&_.anticon]:!flex [&_.anticon]:!items-center">
          {isCompleted && (
            <span className="w-[16px] h-[16px] flex items-center justify-center rounded-full bg-[#F1AB16]">
              <CheckOutlined className="text-[9px] text-white" />
            </span>
          )}
          <Button
            type="text"
            className={ICON_BUTTON}
            aria-label={`${audio.isPlaying ? 'Pause' : 'Play'} verse ${verse.verseKey}`}
            onClick={audio.onClick}
          >
            {audio.isPlaying
              ? <PauseOutlined className="text-[15px] text-[#F1AB16]" />
              : <Image preview={false} src="/assets/icons/play.svg" alt="Play" />}
          </Button>
          <BookmarkButton verseKey={verse.verseKey} verse={verse.quranVerse} />
          <CopyVerseButton verse={verse.quranVerse} />
          {/* Read mode has no verse cards, so this is where the teacher marks a verse read */}
          {!isCompleted && (
            <MarkVerseCompleteButton key={verse.verseKey} verseKey={verse.verseKey} />
          )}
        </div>

        {/* Clicked word meaning, ‹› move between the verses words */}
        {word && (
          <div className="w-full flex items-center gap-[18px] mobile:gap-[8px] py-[5px]">
            <Button
              type="text"
              aria-label="Previous word"
              disabled={word.position <= 1}
              onClick={() => onChangeWord({ ...word, position: word.position - 1 })}
              className={`${ICON_BUTTON} !shrink-0 disabled:opacity-30`}
            >
              <LeftOutlined className="text-[10px] text-[#5D5D65]" />
            </Button>
            <div
              className={`flex-1 min-w-0 min-h-[70px] flex items-center justify-between gap-[10px] px-[10px] py-[10px] rounded-[5px] ${MUSHAF_BOX}`}
            >
              <div className="min-w-0 flex flex-col gap-[15px] mobile:gap-[10px] text-[14px] leading-[14px] text-[#1E293B]">
                <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[4px]">
                  <span className="font-semibold">Translation:</span>
                  <span dir="auto">{selectedWord?.translation?.text ?? '—'}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[4px]">
                  <span className="font-semibold">Transliteration:</span>
                  <span>{selectedWord?.transliteration?.text ?? '—'}</span>
                </div>
              </div>
              <Button
                type="text"
                aria-label="Close word meaning"
                onClick={() => onChangeWord(null)}
                className={`${ICON_BUTTON} !shrink-0 self-start`}
              >
                <CloseOutlined className="text-[10px] text-[#F1AB16]" />
              </Button>
            </div>
            <Button
              type="text"
              aria-label="Next word"
              disabled={word.position >= word.total}
              onClick={() => onChangeWord({ ...word, position: word.position + 1 })}
              className={`${ICON_BUTTON} !shrink-0 disabled:opacity-30`}
            >
              <RightOutlined className="text-[10px] text-[#5D5D65]" />
            </Button>
          </div>
        )}

        {/* Arabic verse */}
        <div className="w-full py-[5px]">
          {quranVerse ? (
            <QuranText
              verse={quranVerse}
              onWordClick={onChangeWord}
              selectWordOnClick
            />
          ) : (
            <p
              dir="rtl"
              className={`${ARABIC_FONT} m-0 text-right text-[30px] leading-[36px] tracking-[0.75px] text-[#0F172A]`}
            >
              {verse.arabic}
            </p>
          )}
        </div>

        {/* Translations */}
        <div className="w-full flex flex-col items-start gap-[10px]">
          {englishTranslation && (
            <div className="w-full flex flex-col">
              <p className="m-0 text-[17px] leading-[21px] font-normal text-[#1E293B]">
                {englishTranslation.text}
              </p>
              <p className="m-0 text-[12px] leading-[21px] font-normal text-[#1E293B]">
                {`— ${englishTranslation.source}`}
              </p>
            </div>
          )}
          {verse.urduTranslation && (
            <div className="w-full flex flex-col items-end gap-[8px]">
              <p
                dir="rtl"
                lang="ur"
                className="m-0 w-full text-right text-[20px] leading-[2] font-normal text-[#1E293B]"
              >
                {verse.urduTranslation.text}
              </p>
              <p className="m-0 w-full text-right text-[12px] leading-[21px] font-normal text-[#1E293B]">
                {`${verse.urduTranslation.source} —`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

TafsirTop.defaultProps = {
  quranVerse: undefined,
  isCompleted: false,
};

export default TafsirTop;
