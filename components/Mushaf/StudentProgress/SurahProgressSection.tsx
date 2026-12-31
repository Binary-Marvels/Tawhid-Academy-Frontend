import React, { useEffect, useState } from 'react';
import { message, Select } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';
import { getQuranChapters, mushafStudentChapterProgress } from '../../../services/mushaf';
import SurahName from '../Content/SurahName';
import useMushafStore from '../../../store/mushafStore';
import AyahProgressTable from './AyahProgressTable';
import { selectSearch } from '../../../utils/searchText';

const QUERY_OPTIONS = { refetchOnWindowFocus: false, staleTime: Infinity };

function SurahProgressSection({
  onOpenVerse,
  studentId,
  surahNumber,
  onSurahChange,
}: {
  onOpenVerse?: (verseKey: string) => void;
  studentId: number;
  // the surah shown, chosen here or in Recent Progress
  surahNumber: number;
  onSurahChange: (surahNumber: number) => void;
}) {
  const [page, setPage] = useState(1);
  const [take, setTake] = useState(20);
  const [skip, setSkip] = useState(0);
  // another surah starts at its first page
  useEffect(() => {
    setPage(1);
    setSkip(0);
  }, [surahNumber]);
  const { data: surahs = [] } = useQuery(['quran-chapters'], () => getQuranChapters(), QUERY_OPTIONS);

  // the translation column follows the first translation chosen in Settings
  const translationId = useMushafStore((state) => state.selectedTranslationIds[0]);
  const { data: chapterData, isLoading } = useQuery(
    ['student-mushaf-chapter-progress', surahNumber, studentId, skip, take, translationId],
    () => mushafStudentChapterProgress({
        chapterId: surahNumber,
        studentId,
        skip,
        take,
        translationId,
      }),
    {
      ...QUERY_OPTIONS,
      enabled: !!surahNumber || !!studentId,
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const chapter = chapterData?.chapter;
  const summary = chapterData?.summary;
  const verses = chapterData?.verses ?? [];
  const total = summary?.totalVerses ?? 0;
  const completed = summary?.completedVerses ?? 0;
  const percent = summary?.progressPercentage ?? 0;
  const surah = surahs.find((item: any) => item.id === surahNumber);

  const handlePagination = (pageNumber: number, sizePage: number) => {
    setPage(pageNumber);
    setTake(sizePage);
    setSkip((pageNumber - 1) * sizePage);
  };

  return (
    <div className="w-full flex flex-col gap-[12px] p-[20px] mobile:p-[12px] bg-white border-[1px] border-solid border-[#D5D5D5] rounded-[10px]">
      <div className="w-full flex flex-wrap items-center gap-[12px]">
        <div className="h-[70px] shrink-0 flex items-center justify-center px-[24px] py-[10px] bg-[rgba(134,134,134,0.1)] border-[1px] border-solid border-[rgba(134,134,134,0.3)] rounded-[8px]">
          <SurahName
            surahNumber={surahNumber}
            arabicName={chapter?.nameArabic || surah?.name_arabic || ''}
            fontSize={56}
          />
        </div>

        <div className="flex-1 min-w-[200px] flex flex-col gap-[8px]">
          <Select
            value={surahNumber}
            {...selectSearch}
            onChange={onSurahChange}
            options={surahs.map((item) => ({ value: item.id, label: `Surah ${item.name}` }))}
            variant="borderless"
            popupMatchSelectWidth={false}
            suffixIcon={<DownOutlined className="text-[13px] text-[#202224]" />}
            className="!w-fit !max-w-full !h-[16px] [&_.ant-select-selector]:!p-0 [&_.ant-select-selection-item]:!pr-[28px] [&_.ant-select-selection-item]:!text-[20px] [&_.ant-select-selection-item]:!leading-[16px] [&_.ant-select-selection-item]:!font-bold [&_.ant-select-selection-item]:!text-[#202224]"
          />
          <div className="w-full flex items-center justify-between gap-[8px] text-[14px] leading-[20px]">
            <span className="text-[#F1AB16]">Ayah Progress</span>
            <span className="text-[#475569]">{`${completed} of ${total} Ayahs`}</span>
          </div>
          <div className="w-full flex items-center gap-[8px]">
            <div className="flex-1 h-[12px] bg-[#F1F5F9] rounded-full overflow-hidden">
              <div className="h-full bg-[#F1AB16] rounded-full" style={{ width: `${percent}%` }} />
            </div>
            <span className="shrink-0 text-[14px] leading-[20px] text-[#475569]">{`${percent}%`}</span>
          </div>
        </div>
      </div>

      <AyahProgressTable
        key={surahNumber}
        verses={verses}
        total={total}
        page={page}
        pageSize={take}
        isChapterLoading={isLoading}
        onPagination={handlePagination}
        onOpenVerse={onOpenVerse}
      />
    </div>
  );
}

SurahProgressSection.defaultProps = {
  onOpenVerse: undefined,
};

export default SurahProgressSection;
