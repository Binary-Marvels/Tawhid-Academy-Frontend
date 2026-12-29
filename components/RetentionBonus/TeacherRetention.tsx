/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
import React from 'react';
import { Spin } from 'antd';
import { useQuery } from 'react-query';
import { getRetentionOverview } from '../../services/retentionBonus';
import RetentionHero from './RetentionHero';
import StudentJourney from './StudentJourney';
import MilestoneTabs from './MilestoneTabs';

/** The teacher's retention page; staff pass the teacher to look at. */
function TeacherRetention({ teacherId }: { teacherId?: number | null }) {
  const { data, isLoading, isError } = useQuery(
    ['retentionOverview', teacherId || 'me'],
    () => getRetentionOverview(teacherId),
    { refetchOnWindowFocus: false },
  );

  if (isLoading) {
    return <div className="flex justify-center py-[120px]"><Spin size="large" /></div>;
  }
  if (isError || !data) {
    return <p className="text-center text-[15px] text-[#5D6E6A] py-[80px]">Could not load the retention bonus. Please try again.</p>;
  }
  return (
    <div>
      <RetentionHero overview={data} />
      <StudentJourney key={data.teacher.id} overview={data} />
      <MilestoneTabs key={`m-${data.teacher.id}`} overview={data} />
    </div>
  );
}

export default TeacherRetention;
