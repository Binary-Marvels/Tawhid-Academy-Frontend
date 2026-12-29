import React from 'react';
import { Button } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import {
  MushafAudioTrack, MushafReadingMode, MushafSelectedWord, MushafSurahGroup, MushafVerse,
} from '../../../interface/mushaf.interface';
import { QuranChapter } from '../../../services/quran.service';
import SurahSections from '../Content/SurahSections';

const PAGE_NAV_BUTTON = '!h-[45px] !flex !items-center !justify-center !gap-[12px] !px-[40px] !py-[6px] !bg-[rgba(239,241,249,0.6)] hover:!bg-[rgba(239,241,249,0.6)] !border-[1px] !border-solid !border-[#D5D7E0] hover:!border-[#D5D7E0] !rounded-[4.5px] !shadow-none !text-[18px] !leading-[19px] !font-medium !text-[#45464E] hover:!text-[#45464E] disabled:opacity-50';

function PageView({
  page,
  totalPages,
  groups,
  surahs,
  isLoading,
  isError,
  readingMode,
  onChangePage,
  onListen,
  onInfo,
  onTafsir,
  completedVerseKeys,
  onReadingModeChange,
}: {
  page: number;
  totalPages: number;
  groups: MushafSurahGroup[];
  surahs: QuranChapter[];
  isLoading: boolean;
  isError: boolean;
  readingMode: MushafReadingMode;
  onChangePage: (page: number) => void;
  onListen: (track: MushafAudioTrack) => void;
  onInfo: (surah: QuranChapter) => void;
  onTafsir: (verses: MushafVerse[], verseId: number, word?: MushafSelectedWord) => void;
  completedVerseKeys: string[];
  onReadingModeChange: (mode: MushafReadingMode) => void;
}) {
  return (
    <>
      <SurahSections
        groups={groups}
        surahs={surahs}
        isLoading={isLoading}
        isError={isError}
        readingMode={readingMode}
        banner="translatedName"
        onListen={onListen}
        onInfo={onInfo}
        onTafsir={onTafsir}
        completedVerseKeys={completedVerseKeys}
        onReadingModeChange={onReadingModeChange}
      />

      <div className="w-full flex flex-wrap items-center justify-center gap-[40px] mobile:gap-[16px]">
        <Button
          disabled={page <= 1}
          onClick={() => onChangePage(page - 1)}
          className={PAGE_NAV_BUTTON}
        >
          <LeftOutlined className="text-[12px]" />
          Previous page
        </Button>
        <Button
          disabled={page >= totalPages}
          onClick={() => onChangePage(page + 1)}
          className={PAGE_NAV_BUTTON}
        >
          Next page
          <RightOutlined className="text-[12px]" />
        </Button>
      </div>
    </>
  );
}

export default PageView;
