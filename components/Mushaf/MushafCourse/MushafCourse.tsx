import React, { useState } from 'react';
import {
  Button, Empty, Input, Spin,
} from 'antd';
import { DownOutlined, SearchOutlined, UpOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';
import { getQuranChapters } from '../../../services/mushaf';
import useDebounce from '../../../utils/debounce';
import SurahListCard from './SurahListCard';

// the surah list, laid out like quran.com's: every surah in a grid, sortable by number
function MushafCourse() {
  const [search, setSearch] = useState('');
  const [isDescending, setIsDescending] = useState(false);
  const debouncedSearch = useDebounce(search, 300);
  const { data: surahs = [], isLoading } = useQuery(
    ['mushaf-course-chapters', debouncedSearch],
    () => getQuranChapters(debouncedSearch || undefined),
    {
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      keepPreviousData: true,
    },
  );

  const sortedSurahs = isDescending ? [...surahs].reverse() : surahs;

  return (
    <div className="w-full flex flex-col gap-[20px]">
      <div className="w-full flex flex-wrap items-center justify-between gap-[9px]">
        <h2 className="m-0 text-[24px] leading-[28px] font-medium text-black">Quran Surah&apos;s</h2>
        <Input
          allowClear
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search Surah's"
          prefix={<SearchOutlined className="text-[13px] text-[#868686]" />}
          className="!w-[231px] mobile:!w-full !h-[30px] !px-[8px] !border-[1px] !border-solid !border-[#868686] !rounded-[4.5px] !shadow-none [&_input]:!text-[14px] [&_input::placeholder]:!text-[#868686]"
        />
      </div>

      {isLoading && <div className="w-full flex justify-center py-[40px]"><Spin /></div>}

      {!isLoading && !surahs.length && (
        <Empty description="No surahs found" />
      )}

      {!!surahs.length && (
        <>
          <div className="w-full flex justify-end items-center gap-[6px] text-[12px] leading-[16px] text-[#666666]">
            <span>SORT BY:</span>
            <Button
              type="text"
              onClick={() => setIsDescending((value) => !value)}
              className="!h-auto !p-0 !flex items-center gap-[4px] !text-[12px] !leading-[16px] !font-semibold !text-[#00163D] hover:!bg-transparent"
            >
              {isDescending ? 'DESCENDING' : 'ASCENDING'}
              {isDescending
                ? <DownOutlined className="!text-[10px] !ml-0" />
                : <UpOutlined className="!text-[10px] !ml-0" />}
            </Button>
          </div>
          <div className="w-full grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] mobile:grid-cols-1 gap-[10px]">
            {sortedSurahs.map((surah) => (
              <SurahListCard key={surah.number} surah={surah} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default MushafCourse;
