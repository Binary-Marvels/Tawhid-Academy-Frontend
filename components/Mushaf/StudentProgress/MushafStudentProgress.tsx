import React, { useRef, useState } from 'react';
import {
 Image, message, Progress, Spin,
} from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';
import useMushafStore from '../../../store/mushafStore';
import StatCard, { StatIcon } from './StatCard';
import SurahProgressSection from './SurahProgressSection';
import RecentProgressList from './RecentProgressList';
import { mushafStudentProgress } from '../../../services/mushaf';

const progressLabel = (percent?: number) => (
  <span className="text-[22px] leading-[16px] font-bold text-[#F1AB16]">{`${percent}%`}</span>
);

// student progress tab for mushaf courses
function MushafStudentProgress({
  onOpenMushaf,
  studentId,
}: {
  // opens the mushaf tab of the session; not given on the student dashboard (no reader there)
  onOpenMushaf?: () => void;
  studentId: number;
}) {
  const setGoToVerseKey = useMushafStore((state) => state.setGoToVerseKey);
  // a clicked verse opens in the mushaf tab
  // the surah shown in Surah Progress; a surah clicked in Recent Progress opens there
  const [surahNumber, setSurahNumber] = useState(1);
  const surahSectionRef = useRef<HTMLDivElement>(null);
  const openSurah = (chapterId: number) => {
    setSurahNumber(chapterId);
    // when Recent Progress sits below (narrow screens), bring the surah table into view
    const top = surahSectionRef.current?.getBoundingClientRect().top;
    if (top !== undefined && (top < 0 || top > window.innerHeight * 0.6)) {
      surahSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openVerse = onOpenMushaf
    ? (verseKey: string) => {
      setGoToVerseKey(verseKey);
      onOpenMushaf();
    }
    : undefined;
  const { data, isLoading } = useQuery(
    ['student-mushaf-progress', studentId],
    () => mushafStudentProgress(studentId),
    {
      enabled: !!studentId,
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  if (isLoading) {
    return <Spin />;
  }

  // a student who has not read anything yet has no progress record: show zeros
  const {
    verseProgress = 0,
    completedVerses = 0,
    completedSurahs = 0,
    bookMarkedVerses = 0,
    recentProgress = [],
  } = data ?? {};

const fixedVerseProgress: any = Number(verseProgress)?.toFixed(1);

  return (
    <div className="w-full flex flex-col gap-[10px]">
      <div className="grid grid-cols-4 gap-[10px] desktop:grid-cols-2 mobile:grid-cols-1">
        <StatCard
          label="Overall Progress"
          value={`${fixedVerseProgress}%`}
          subText={`${completedVerses} of 6236 Ayahs`}
        >
          <Progress
            type="circle"
            size={75}
            percent={fixedVerseProgress}
            strokeWidth={13}
            strokeColor="#F1AB16"
            trailColor="rgba(241, 171, 22,0.1)"
            format={progressLabel}
            className="shrink-0 m-[5px]"
          />
        </StatCard>
        <StatCard label="Ayahs Read" value={completedVerses} subText="of 6236 Ayahs">
          <StatIcon
            color="#F1AB16"
            icon={<Image preview={false} src="/assets/icons/ayah-read.svg" alt="" />}
          />
        </StatCard>
        <StatCard
          label="Surahs Completed"
          value={completedSurahs}
          subText="of 114 Surahs"
        >
          <StatIcon
            color="#0175E0"
            icon={<Image preview={false} src="/assets/icons/surah-compl.svg" alt="" />}
          />
        </StatCard>
        <StatCard label="Bookmarks" value={bookMarkedVerses} subText="Saved Ayahs">
          <StatIcon color="#01CE34" icon={<CheckCircleOutlined />} />
        </StatCard>
      </div>

      {/* surah progress on the left, recent progress on the right */}
      <div className="w-full flex items-start gap-[16px] tabletlg:flex-col">
        <div ref={surahSectionRef} className="flex-1 min-w-0 w-full scroll-mt-[80px]">
          <SurahProgressSection
            onOpenVerse={openVerse}
            studentId={studentId}
            surahNumber={surahNumber}
            onSurahChange={setSurahNumber}
          />
        </div>
        <RecentProgressList
          recentProgress={recentProgress}
          selectedChapterId={surahNumber}
          onSelect={openSurah}
        />
      </div>
    </div>
  );
}

MushafStudentProgress.defaultProps = {
  onOpenMushaf: undefined,
};

export default MushafStudentProgress;
