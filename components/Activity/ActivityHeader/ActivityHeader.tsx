/* eslint-disable react/require-default-props */
import {
 Button, Empty, Image, Input, Select,
} from 'antd';
import { useRouter } from 'next/router';
import React, { forwardRef, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getLessons } from '../../../services/lesson';
import { getLoginUser } from '../../../utils/loginUser';
import useDebounce from '../../../utils/debounce';
import CourseSelect from '../../Shared/Selectors/CourseSelect';
import UnitSelect from '../../Shared/Selectors/UnitSelect';
import DemoCourseSelect from '../DemoCourseSelect/DemoCourseSelect';

interface ActivityHeaderProps {
  courseId: number | undefined;
  unitId: number | undefined;
  lessonId: number | undefined;
  demoCourseId: number | undefined;
  searchActivity: string | undefined;
  setCourseId: React.Dispatch<React.SetStateAction<number | undefined>>;
  setUnitId: React.Dispatch<React.SetStateAction<number | undefined>>;
  setLessonId: React.Dispatch<React.SetStateAction<number | undefined>>;
  setDemoCourseId: (demoCourseId: number | undefined) => void;
  setSearchActivity: React.Dispatch<React.SetStateAction<string | undefined>>;
}

const ActivityHeader = forwardRef<HTMLDivElement, ActivityHeaderProps>(
  ({
 courseId, unitId, lessonId, demoCourseId, searchActivity,
 setCourseId, setUnitId, setLessonId, setDemoCourseId, setSearchActivity,
}, ref) => {
    const router = useRouter();
    const { loginUserRole } = getLoginUser();
    const [searchLessonString, setSearchLessonString] = useState<string | null>('');

    const debouncedSearchLessonTerm = useDebounce(searchLessonString, 300);

    const {
      data: lessonData,
      isLoading: lessonLoading,
      fetchNextPage: fetchNextPageSubject,
      hasNextPage: hasNextPageSubject,
    } = useInfiniteQuery(
      ['lesson-select', debouncedSearchLessonTerm],
      ({ pageParam = 0 }) => getLessons({
          skip: pageParam,
          take: 10,
          search: debouncedSearchLessonTerm,
        }),

      {
        keepPreviousData: true,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        getNextPageParam: (lastPage) => lastPage?.nextFrom,
      },
    );

    const flattedLessonData = lessonData?.pages?.flatMap((page) => page?.data) || [];

    const handleLoadMoreLessons = (event: any) => {
      event.stopPropagation();
      if (hasNextPageSubject) {
        fetchNextPageSubject();
      }
    };

    const allLessons = [
      ...flattedLessonData.map((item: any) => ({
        key: item?.id,
        label: item?.title,
        value: item?.id,
      })),
      ...(hasNextPageSubject
        ? [
            {
              label: (
                <div className="flex justify-start items-start w-full">
                  <Button type="link" onClick={handleLoadMoreLessons} className="w-full">
                    {lessonLoading ? 'Loading...' : 'Load More'}
                  </Button>
                </div>
              ),
              value: 'load_more',
            },
          ]
        : []),
    ];

    return (
      <div
        ref={ref}
        className="h-auto w-full max-w-full flex flex-col bg-[#F7F8FA] rounded-tl-[20px] rounded-tr-[20px] absolute z-[1] p-4 md:px-6 lg:px-8"
      >
        <div className="w-full flex flex-col lgDesktopMin:flex-row items-start lgDesktopMin:items-center justify-between gap-3 lgDesktopMin:gap-2">
          <div className="flex gap-3 items-center w-full lgDesktopMin:w-auto shrink-0 h-[40px]">
            <div className="bg-white h-[40px] w-[40px] rounded-[5px] flex items-center justify-center p-1.5 shrink-0">
              <Image src="/assets/icons/activitiesCompleted.svg" preview={false} alt="activities" />
            </div>
            <p className="text-primary_color font-roboto font-bold text-[15px] leading-[25px] m-0">
              Activities
            </p>
          </div>
          <div className="flex flex-wrap lgDesktopMin:min-w-0 mobile:flex-col w-full lgDesktopMin:w-auto items-center justify-start gap-2">
            <Input
              className="customSelect w-full max-w-[150px] mobile:max-w-full p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
              placeholder="Search Activity"
              value={searchActivity}
              onChange={(e) => setSearchActivity(e?.target?.value)}
              allowClear
            />
            <div className="relative min-w-[150px] mobile:min-w-0 mobile:w-full">
              <CourseSelect courseId={courseId} setCourseId={setCourseId} />
            </div>
            <div className="relative min-w-[150px] mobile:min-w-0 mobile:w-full">
              <UnitSelect unitId={unitId} setUnitId={setUnitId} />
            </div>
            <div className="relative min-w-[150px] mobile:min-w-0 mobile:w-full">
              <Select
                showSearch
                placeholder="Select your Lesson"
                optionFilterProp="label"
                value={lessonId}
                options={allLessons}
                onChange={(val) => setLessonId(val)}
                onSearch={(val) => setSearchLessonString(val)}
                allowClear
                className="customSelect w-full h-[40px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
                popupClassName="!min-w-[220px] !left-1/2 !-translate-x-1/2"
                getPopupContainer={(trigger) => trigger.parentElement}
                notFoundContent={
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Lessons" />
                }
              />
            </div>
            {/* teachers and students only get activities from their lessons here */}
            {loginUserRole !== 'TEACHER' && loginUserRole !== 'STUDENT' && (
              <div className="relative min-w-[150px] mobile:min-w-0 mobile:w-full">
                <DemoCourseSelect
                  demoCourseId={demoCourseId}
                  setDemoCourseId={setDemoCourseId}
                />
              </div>
            )}
            {(loginUserRole === 'ADMIN' || loginUserRole === 'LMS_MANAGER') && (
              <Button
                className="!bg-primary_color hover:!bg-primary_color !text-white py-2 px-4 rounded-[20px] border-transparent flex items-center h-[40px] mobile:w-full min-w-[133px] justify-center font-bold leading-[20px] text-[12px] shrink-0"
                onClick={() => router.push('/activities/add-activity')}
              >
                Add New Activities
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  },
);

ActivityHeader.displayName = 'ActivityHeader';

export default ActivityHeader;
