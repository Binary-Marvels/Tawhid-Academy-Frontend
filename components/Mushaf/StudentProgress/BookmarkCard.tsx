import React from 'react';
import { Button, Image, Tag } from 'antd';
import { CheckCircleFilled, CheckOutlined, PauseOutlined } from '@ant-design/icons';
import useMushafAudioButton from '../../../hooks/useMushafAudioButton';
import { MushafAudioTrack, QuranVerse } from '../../../interface/mushaf.interface';
import { plainTranslation } from '../../../utils/mushafData';
import QuranText from '../Content/QuranText';
import { AYAH_STATUS_COLORS } from '../../../utils/mushaf.constants';
import useMushafStore from '../../../store/mushafStore';

const BELOW_TEXT_CLAMP: React.CSSProperties = {
  maxHeight: 200,
  overflow: 'hidden',
  WebkitMaskImage: 'linear-gradient(to bottom, #000 78%, transparent)',
  maskImage: 'linear-gradient(to bottom, #000 78%, transparent)',
};

function BookmarkCard({
  verse,
  completedAt,
  onRemove,
  onOpen,
  onPlay,
}: {
  verse: QuranVerse;
  completedAt: string;
  // not given: no remove button (e.g. a student's own dashboard)
  onRemove?: () => void;
  onOpen?: () => void;
  onPlay: (track: MushafAudioTrack) => void;
}) {
  const status = completedAt ? 'Completed' : 'In Progress';
  // plays only this verse (highlighted on this card); pause / resume while it plays
  const audio = useMushafAudioButton('bookmarks', (key) => key === verse.verse_key, () => onPlay({
    chapter: Number(verse.verse_key.split(':')[0]),
    verseKey: verse.verse_key,
    verseOnly: true,
  }));

  // first translation chosen in Settings (sent with the bookmark)
  // word by word text below the words (Settings) makes each line a tall row of word blocks
  const hasBelowText = useMushafStore((state) => state.wordByWordBelow.length > 0);
  const firstTranslation = verse?.translations?.[0];
  const translation = firstTranslation ? plainTranslation(firstTranslation.text) : undefined;

  // the ayah, its translation and status
  const content = (
    <>
      {/* word by word, so the recited word is highlighted while it plays */}
      {/* two lines of the verse. With word by word text below the words, line-clamp put its
          "…" in the middle of the rows and cut the transliteration, so then about two rows
          of words are shown and fade out instead */}
      <div
        className="w-full min-h-[90px] min-w-0 pointer-events-none"
        style={hasBelowText ? BELOW_TEXT_CLAMP : undefined}
      >
        <QuranText verse={verse} fontSizePx={26} className={hasBelowText ? '' : 'line-clamp-2'} />
      </div>
      <p
        dir="auto"
        className="w-full min-h-[65px] min-w-0 m-0 line-clamp-2 break-words text-[17px] leading-[1.5] tabletminSm:text-[20px] text-black"
      >
        {translation ?? '—'}
      </p>
      <Tag
        icon={completedAt
          ? <CheckCircleFilled />
          : <span className="inline-block w-[12px] h-[12px] mr-[5px] rounded-full border-[2px] border-solid border-[#F79029]" />}
        style={{
          ...AYAH_STATUS_COLORS[status], borderRadius: 5, fontSize: 16, padding: '6px 9px', marginInlineEnd: 0,
        }}
      >
        {status}
      </Tag>
      <span className="text-[14px] leading-[18px] text-black">
        {completedAt
          ? `Completed on ${new Date(completedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
          : 'Not read yet'}
      </span>
    </>
  );

  return (
    <div className="w-full min-w-0 flex flex-col gap-[15px] p-[14px] tabletminSm:p-[20px] bg-white border-[1px] border-solid border-[#F3F4F6] shadow-[0px_0px_6px_rgba(0,0,0,0.1)] rounded-[20px]">
      <div className="w-full flex items-center justify-between gap-[15px]">
        {onRemove ? (
          <Button
            type="text"
            aria-label="Remove bookmark"
            onClick={onRemove}
            className="!w-[35px] !h-[35px] !min-w-0 !p-0 !flex !items-center !justify-center !rounded-[5px] !bg-[#029385] hover:!bg-[#029385]"
          >
            <Image preview={false} src="/assets/icons/bookmark-filled.svg" alt="" className="brightness-0 invert" />
          </Button>
        ) : (
          <span
            aria-label="Bookmarked"
            className="w-[35px] h-[35px] flex items-center justify-center rounded-[5px] bg-[#029385]"
          >
            <Image preview={false} src="/assets/icons/bookmark-filled.svg" alt="" className="brightness-0 invert" />
          </span>
        )}
        <div className="flex items-center gap-[15px]">
          <span
            className={`w-[16px] h-[16px] flex items-center justify-center rounded-full ${
              completedAt ? 'bg-[#008484]' : 'bg-[#868686]'
            }`}
          >
            <CheckOutlined className="text-[9px] text-white" />
          </span>
          <Button
            type="text"
            aria-label={audio.isPlaying ? 'Pause verse audio' : 'Play verse audio'}
            onClick={audio.onClick}
            className="!w-[24px] !h-[24px] !min-w-0 !p-0 !flex !items-center !justify-center !border-0 !shadow-none !bg-transparent"
          >
            {audio.isPlaying
              ? <PauseOutlined className="text-[15px] text-[#008484]" />
              : <Image preview={false} src="/assets/icons/play.svg" alt="" />}
          </Button>
        </div>
      </div>

      {/* ayah content opens the verse in the mushaf tab (when there is one to open) */}
      {onOpen ? (
        <div
          role="button"
          tabIndex={0}
          onClick={onOpen}
          onKeyDown={(event) => event.key === 'Enter' && onOpen()}
          className="w-full min-w-0 flex flex-col items-start gap-[16px] tabletminSm:gap-[20px] cursor-pointer"
        >
          {content}
        </div>
      ) : (
        <div className="w-full min-w-0 flex flex-col items-start gap-[16px] tabletminSm:gap-[20px]">
          {content}
        </div>
      )}
    </div>
  );
}

BookmarkCard.defaultProps = {
  onOpen: undefined,
  onRemove: undefined,
};

export default BookmarkCard;
