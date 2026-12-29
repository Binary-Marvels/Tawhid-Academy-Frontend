import React from 'react';
import Link from 'next/link';
import { QuranChapter } from '../../../services/quran.service';
import SurahName from '../Content/SurahName';

// one surah in the list, laid out like quran.com's surah list: the number in a diamond,
// the name and its meaning, then the calligraphy name and the ayah count on the right
function SurahListCard({ surah }: { surah: QuranChapter }) {
  const href = `/mushaf-course/view-surah?id=${surah.number}&name=${encodeURIComponent(surah.name)}`;
  return (
    <Link href={href} passHref>
      <a
        href={href}
        className="group w-full min-w-0 flex items-center justify-between gap-[12px] py-[16px] px-[19px] bg-white border-[1px] border-solid border-[#EBEEF0] rounded-[4px] cursor-pointer no-underline text-[#00163D] hover:text-[#00163D] hover:border-[#029385] hover:bg-[#F4F5F6] transition-colors"
      >
        <div className="min-w-0 flex items-center">
          <div className="shrink-0 w-[40px] h-[40px] mr-[19px] ml-[8px] flex items-center justify-center rounded-[4px] rotate-45 bg-[#F4F5F6] text-[#00163D] group-hover:bg-[#029385] group-hover:text-white transition-colors">
            <span className="-rotate-45 text-[16px] leading-[22px] font-bold">{surah.number}</span>
          </div>
          <div className="min-w-0 flex flex-col">
            <span className="truncate text-[16px] leading-[22px] font-semibold">{surah.name}</span>
            {surah.translated_name && (
              <span className="truncate text-[12px] leading-[16px] font-medium text-[#666666] group-hover:text-[#029385]">
                {surah.translated_name}
              </span>
            )}
          </div>
        </div>
        <div className="shrink-0 flex flex-col items-end">
          <SurahName
            surahNumber={surah.number}
            arabicName={surah.name_arabic}
            fontSize={24}
            className="!text-[#00163D]"
          />
          <span className="text-[12px] leading-[16px] font-medium text-[#666666] group-hover:text-[#029385]">
            {`${surah.verses_count} Ayahs`}
          </span>
        </div>
      </a>
    </Link>
  );
}

export default SurahListCard;
