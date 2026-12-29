/* eslint-disable no-restricted-syntax */
/* eslint-disable consistent-return */
import React, { useEffect, useState } from 'react';
import { Empty, Pagination, Spin } from 'antd';
import { useQuery } from 'react-query';
import ActivityHeader from './ActivityHeader/ActivityHeader';
import ActivityCard from './ActivityCard/ActivityCard';
import LmsFooter from '../Shared/LmsFooter/LmsFooter';
import useDebounce from '../../utils/debounce';
import useHeaderHeight from '../../hooks/useHeaderHeight';
import { getActivities, getActivitiesByStudentId } from '../../services/activity';
import { getLoginUser } from '../../utils/loginUser';

function Activities() {
  const { loginUserRole, loginUserData } = getLoginUser();
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [courseId, setCourseId] = useState<number | undefined>(undefined);
  const [unitId, setUnitId] = useState<number | undefined>(undefined);
  const [lessonId, setLessonId] = useState<number | undefined>(undefined);
  const [demoCourseId, setDemoCourseId] = useState<number | undefined>(undefined);
  const [searchActivity, setSearchActivity] = useState<string | undefined>(undefined);
  const debouncedSearch = useDebounce(searchActivity, 300);
  const { headerRef, headerHeight } = useHeaderHeight();
  const [calWidth, setCalWidth] = useState<number>(100);

  const studentId = loginUserData?.id;

  useEffect(() => {
    const divWidth = document.getElementById('activityDivWidth');
    if (!(divWidth instanceof Element)) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setCalWidth(entry.contentRect.width);
      }
    });
    resizeObserver.observe(divWidth);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const calc = Math.floor(calWidth / 275);
    if (calWidth > 564) {
      if (calc === 6) setPageSize(18);
      else if (calc === 5) setPageSize(15);
      else if (calc === 4) setPageSize(12);
      else if (calc === 3) setPageSize(9);
      else if (calc === 2) setPageSize(10);
    }
  }, [calWidth]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, courseId, unitId, lessonId, demoCourseId, pageSize]);

  const skip = pageSize * (currentPage - 1);

  const { data, isLoading } = useQuery(
    ['activities', skip, pageSize, debouncedSearch, courseId, unitId, lessonId, demoCourseId, studentId],
    () => (loginUserRole === 'STUDENT'
        ? getActivitiesByStudentId({
            skip,
            take: pageSize,
            search: debouncedSearch,
            studentId,
            courseId,
            unitId,
            lessonId,
          })
        : getActivities({
            skip,
            take: pageSize,
            search: debouncedSearch,
            courseId,
            unitId,
            lessonId,
            demoCourseId,
          })),
    { keepPreviousData: true },
  );

  const activities = data?.activities ?? [];
  const totalItems = data?.count ?? 0;

  // An activity has either lessons or demo courses, so the two kinds of filter
  // would never match together: choosing one clears the other.
  const withoutDemoCourse = (
    setFilter: React.Dispatch<React.SetStateAction<number | undefined>>,
  ): React.Dispatch<React.SetStateAction<number | undefined>> => (value) => {
    setFilter(value);
    if (value) setDemoCourseId(undefined);
  };

  const handleDemoCourseChange = (value: number | undefined) => {
    setDemoCourseId(value);
    if (value) {
      setCourseId(undefined);
      setUnitId(undefined);
      setLessonId(undefined);
    }
  };

  const handlePagination = (page: number, size: number) => {
    setCurrentPage(page);
    setPageSize(size);
  };

  return (
    <div id="activityDivWidth" className="relative w-full h-full overflow-hidden">
      <ActivityHeader
        courseId={courseId}
        setCourseId={withoutDemoCourse(setCourseId)}
        unitId={unitId}
        setUnitId={withoutDemoCourse(setUnitId)}
        lessonId={lessonId}
        setLessonId={withoutDemoCourse(setLessonId)}
        demoCourseId={demoCourseId}
        setDemoCourseId={handleDemoCourseChange}
        searchActivity={searchActivity}
        setSearchActivity={setSearchActivity}
        ref={headerRef}
      />

      <div className="w-full h-full overflow-hidden bg-[#FFFFFF] border-[1px] border-solid border-[#e5e5ea] rounded-[20px] relative">
        <div className="w-full h-full overflow-y-auto" style={{ paddingTop: `${headerHeight}px` }}>
          {isLoading && (
            <div className="p-4 min-h-[calc(100vh-658px)] flex justify-center items-center">
              <Spin size="large" />
            </div>
          )}
          {!isLoading && activities.length > 0 && (
            <>
              <div className="p-4 min-h-[calc(100vh-618px)]">
                <div className="flex w-full h-full justify-start items-start flex-wrap gap-[20px]">
                  {activities.map((item: any) => (
                    <ActivityCard card={item} key={item.id} />
                  ))}
                </div>
              </div>
              <div className="w-full flex justify-end items-center pr-2">
                <Pagination
                  className="mb-2 !mt-3"
                  current={currentPage}
                  pageSize={pageSize}
                  total={totalItems}
                  showSizeChanger
                  showTotal={(total) => `${total} items`}
                  onChange={handlePagination}
                />
              </div>
            </>
          )}
          {!isLoading && activities.length === 0 && (
            <div className="p-4 min-h-[calc(100vh-658px)] flex justify-center items-center">
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Activities Found!" />
            </div>
          )}
          <div className="mt-[20px] overflow-hidden">
            <LmsFooter />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Activities;
