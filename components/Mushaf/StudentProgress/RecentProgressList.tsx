import React from 'react';
import SurahName from '../Content/SurahName';

interface RecentProgress {
  chapterId: number;
  name: string;
  nameArabic: string;
  completedAyahs: number;
  totalAyahs: number;
  progress: number;
  lastReadAt: string;
}

function RecentProgressList({
  recentProgress,
  selectedChapterId,
  onSelect,
}: {
  recentProgress: RecentProgress[];
  // the surah open in Surah Progress (highlighted); clicking another opens it there
  selectedChapterId?: number;
  onSelect?: (chapterId: number) => void;
}) {
  return (
    <div className="w-[385px] tabletlg:w-full shrink-0 flex flex-col gap-[10px] p-[13px] bg-white border-[1px] border-solid border-[rgba(142,142,147,0.2)] rounded-[10px]">
      <h3 className="m-0 text-[18px] leading-[22px] font-bold text-black">Recent Progress</h3>
      {recentProgress?.map((item) => {
        const percent = item.progress;

        return (
          <button
            key={item.chapterId}
            type="button"
            onClick={() => onSelect?.(item.chapterId)}
            aria-pressed={item.chapterId === selectedChapterId}
            title={`Open Surah ${item.name} in Surah Progress`}
            className={`w-full min-h-[60px] flex items-center gap-[8px] p-[6px] -mx-[6px] text-left border-0 rounded-[8px] cursor-pointer transition-colors ${
              item.chapterId === selectedChapterId ? 'bg-[#FDF3DC]' : 'bg-transparent hover:bg-[#F8FAFC]'
            }`}
          >
            {/* surah name calligraphy, as in the surah banner */}
            <div className="shrink-0 w-[90px] h-[44px] flex items-center justify-center overflow-hidden leading-none bg-white border-[1px] border-solid border-[rgba(142,142,147,0.2)] rounded-[6px]">
              <SurahName surahNumber={item.chapterId} arabicName={item.nameArabic} fontSize={30} />
            </div>

            <div className="flex-1 min-w-0 flex flex-col">
              <span className="text-[14px] leading-[22px] font-bold text-black">{item.name}</span>

              <div className="w-full flex items-center justify-between gap-[10px]">
                <span className="shrink-0 text-[12px] leading-[16px] text-black">
                  {`${item.completedAyahs}/${item.totalAyahs} Ayahs`}
                </span>

                <div className="w-[205px] max-w-[65%] flex items-center gap-[8px]">
                  <div className="flex-1 h-[10px] bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#34C759] rounded-full"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <span className="shrink-0 text-[14px] leading-[20px] text-[#475569]">
                    {`${percent}%`}
                  </span>
                </div>
              </div>

              <span className="text-[12px] leading-[16px] text-black">
                {`Last read: ${new Date(item.lastReadAt).toLocaleDateString()}`}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

RecentProgressList.defaultProps = {
  selectedChapterId: undefined,
  onSelect: undefined,
};

export default RecentProgressList;
