/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
import React from 'react';
import { useQuery } from 'react-query';
import { message } from 'antd';
import { useRouter } from 'next/router';
import ContentSection from '../../Shared/ContentSection/ContentSection';
import { getLesson } from '../../../services/lesson';
import LessonTabsTeacherView from '../../Shared/LessonViewTabs/LessonTabsTeacherView';

function InfoPageTeacherView() {
  const router = useRouter();
  const { id } = router.query;
  const lessonId = Number(id);

  const { data: lessonData } = useQuery(
    ['get-lesson-by-id', lessonId],
    () => getLesson({
        id: lessonId,
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!id,
      refetchOnWindowFocus: false,
    },
  );

  return (
    <div className="  w-full sm:w-[774px] h-auto gap-y-[20px]">
      <ContentSection
        image={
          lessonData?.data?.Illustration?.url
            ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${lessonData?.data?.Illustration?.url}`
            : '/assets/images/dummy.jpg'
        }
        title={lessonData?.data?.title}
        description={lessonData?.data?.description}
        createdAt={lessonData?.data?.createdAt}
        createdBy={lessonData?.data?.CreatedBy?.name}
        updatedAt={lessonData?.data?.updatedAt}
        lesson
        isTeacherView
      />
      {/* Tabs Section */}
      <LessonTabsTeacherView lessonData={lessonData} />
    </div>
  );
}

export default InfoPageTeacherView;
