import React from 'react';
import { Button, Image } from 'antd';
import { CheckOutlined, PauseOutlined } from '@ant-design/icons';
import useMushafAudioButton from '../../../hooks/useMushafAudioButton';
import { MushafVerse, QuranVerse } from '../../../interface/mushaf.interface';
import {
  ARABIC_FONT, ICON_BUTTON, settingFontSize, VERSE_HIGHLIGHT,
} from '../../../utils/mushaf.constants';
import useMushafStore from '../../../store/mushafStore';
import { textLang } from '../../../utils/mushafData';
import QuranText, { arabicFontSizePx } from './QuranText';
import BookmarkButton from './BookmarkButton';
import CopyVerseButton from './CopyVerseButton';
import MarkVerseCompleteButton from './MarkVerseCompleteButton';

function VerseCard({
  verse,
  quranVerse,
  onPlay,
  onTafsir,
  isHighlighted,
}: {
  verse: MushafVerse;
  quranVerse?: QuranVerse;
  onPlay: () => void;
  onTafsir: () => void;
  isHighlighted?: boolean;
}) {
  const arabicFontSize = useMushafStore((state) => state.arabicFontSize);
  const translationFontSize = useMushafStore((state) => state.translationFontSize);
  // pause while this verse is being recited, play / resume otherwise
  const audio = useMushafAudioButton('mushaf', (key) => key === verse.verseKey, onPlay);
  // the verse the audio player is reciting
  const isPlaying = useMushafStore((state) => state.playingVerseKey === verse.verseKey);

  return (
    <div className={`w-full flex items-start gap-[12px] tabletminSm:gap-[20px] p-[12px] tabletminSm:p-[20px] border-[1px] border-solid border-[#D5D5D5] rounded-[12px] transition-colors ${isHighlighted || isPlaying ? VERSE_HIGHLIGHT : 'bg-white'}`}>
      {/* Circular number badge */}
      <div className="w-[32px] shrink-0 flex flex-col items-center">
        <span className="w-[32px] h-[32px] flex items-center justify-center rounded-full bg-[rgba(255,251,235,0.5)] border-2 border-solid border-[#D97706] shadow-[inset_0px_2px_4px_2px_rgba(0,0,0,0.05)] text-[14px] leading-[16px] font-bold text-[#1E293B]">
          {verse.number}
        </span>
        <span className="pt-[4px] text-[12px] leading-[20px] font-bold text-[#EA580C]">
          {verse.verseKey}
        </span>
      </div>

      <div className="flex-1 min-w-0 flex flex-col items-start gap-[10px]">
        {/* Verse tool controls */}
        <div className="h-[16px] flex items-center gap-[15px] [&_.ant-image]:!flex [&_.ant-image]:!items-center [&_.ant-image-img]:!block [&_.anticon]:!flex [&_.anticon]:!items-center">
          {verse.isCompleted && (
            <span className="w-[16px] h-[16px] flex items-center justify-center rounded-full bg-[#F1AB16]">
              <CheckOutlined className="text-[9px] text-white" />
            </span>
          )}
          <Button
            type="text"
            className={ICON_BUTTON}
            aria-label={audio.isPlaying ? 'Pause verse' : 'Play verse'}
            onClick={audio.onClick}
          >
            {audio.isPlaying
      ? <PauseOutlined className="text-[15px] text-[#F1AB16]" />
      : <Image preview={false} src="/assets/icons/play.svg" alt="" />}
          </Button>
          <BookmarkButton verseKey={verse.verseKey} verse={quranVerse} />
          <CopyVerseButton verse={quranVerse} />
          {/* the teacher marks a verse read (it is no longer done when the audio ends) */}
          {!verse.isCompleted && <MarkVerseCompleteButton verseKey={verse.verseKey} />}
        </div>

        {/* Arabic verse */}
        {quranVerse ? (
          <div className="w-full py-[5px]">
            <QuranText verse={quranVerse} />
          </div>
        ) : (
          <div className="w-full flex items-center justify-end gap-[20px] py-[5px]">
            {verse.arabicNumber && (
            <span
              className={`${ARABIC_FONT} w-[28px] h-[28px] shrink-0 flex items-center justify-center rounded-full bg-[#FEF8E9] border-[1px] border-solid border-[#F1AB16] text-[12px] leading-[16px] font-semibold tracking-[0.75px] text-[#F1AB16]`}
            >
              {verse.arabicNumber}
            </span>
          )}
            <p
              dir="rtl"
              className={`${ARABIC_FONT} m-0 text-right leading-[1.2] font-bold tracking-[0.75px] text-[#0F172A]`}
              style={{ fontSize: arabicFontSizePx(arabicFontSize) }}
            >
              {verse.arabic}
            </p>
          </div>
        )}

        {/* Translations */}
        <div className="w-full flex flex-col items-start gap-[10px]">
          {verse.translations.map((translation) => (
            <div key={translation.source} className="w-full flex flex-col">
              {/* dir auto: urdu / arabic translations read right to left */}
              <p
                dir="auto"
                lang={textLang(translation.language)}
                className="m-0 leading-[1.5] font-normal text-[#1E293B]"
                style={{ fontSize: settingFontSize(translationFontSize, 17, 12) }}
              >
                {translation.text}
              </p>
              <p dir="auto" className="m-0 text-[12px] leading-[21px] font-normal text-[#1E293B]">
                {`— ${translation.source}`}
              </p>
            </div>
          ))}

          <Button
            onClick={onTafsir}
            className="!h-[26px] !flex !items-center !gap-[5px] !px-[10px] !py-[4px] !bg-[#FEF8E9] hover:!bg-[#FEF8E9] !border-[1px] !border-solid !border-[#F1AB16] hover:!border-[#F1AB16] !rounded-full !shadow-none !text-[14px] !leading-[16px] !font-normal !text-[#F1AB16] hover:!text-[#F1AB16]"
          >
            <Image preview={false} src="/assets/icons/tafsir.svg" alt="" />
            Tafsir
          </Button>
        </div>
      </div>
    </div>
  );
}

VerseCard.defaultProps = {
  quranVerse: undefined,
  isHighlighted: false,
};

export default VerseCard;
