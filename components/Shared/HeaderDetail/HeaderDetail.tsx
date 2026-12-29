import { LeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import React from 'react';
import SubjectActionButton from '../../Subject/SubjectActionButton';
import CourseActionButton from '../../Courses/CourseActionButton';
import UnitActionButton from '../../Units/UnitActionButton';
import LessonActionButton from '../../Lesson/LessonActionButton';
import QuizActionButton from '../../ViewQuiz/QuizActionButton';
import useHistoryStore from '../../../store/breadcrums.store';
import DemoCourseActionButton from '../../DemoCourses/DemoCourseActionButton';
import LibraryActionButton from '../../StudentLibrary/LibraryActionButton';

function HeaderDetail({ id, title }: { id: any; title: string }) {
  const router = useRouter();
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const history = useHistoryStore((state) => state?.history);
  const previousItem = history?.slice(-2)[0];
  const previousRoute = previousItem?.href;

  return (
    <div className="h-[70px] w-full flex flex-row justify-between items-center bg-[#FAFBFC] rounded-t-[15px] px-4">
      <div className="flex flex-row gap-3 !text-primary_color !font-bold text-[15px]">
        <LeftOutlined onClick={() => router.back()} />
        <span>{title?.replace(/_/g, ' ')}</span>
      </div>
      {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && (
      <>
        {title === 'Subject' && <SubjectActionButton id={id} />}
        {title === 'Course' && <CourseActionButton id={id} previousRoute={previousRoute} />}
        {title === 'Unit' && <UnitActionButton id={id} previousRoute={previousRoute} />}
        {title === 'Lesson' && <LessonActionButton id={id} previousRoute={previousRoute} />}
        {title === 'Quiz' && <QuizActionButton id={id} previousRoute={previousRoute} />}
        {title === 'Demo_Course' && <DemoCourseActionButton id={id} previousRoute={previousRoute} />}
        {title === 'Book' && <LibraryActionButton id={id} previousRoute={previousRoute} />}
      </>
)}
    </div>
  );
}

export default HeaderDetail;
