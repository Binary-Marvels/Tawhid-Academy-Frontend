/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { Button, Form, Select } from 'antd';
import { Courses } from '../../../Calender/AddEventForm/AddEventInterface';
import useDebounce from '../../../../utils/debounce';
import { getDemoCourses } from '../../../../services/demoCourse';

function DemoCourseField({ initialValue }: { initialValue?: any }) {
  const [search, setSearch] = useState<string | null>('');
  const debouncedSearchCourseTerm = useDebounce(search, 300);
  const [selectedCourses, setSelectedCourses] = useState<any[]>([]);

  const {
    data: coursesData,
    isLoading: courseLoading,
    fetchNextPage: fetchNextPageCourse,
    hasNextPage: hasNextPageCourse,
  } = useInfiniteQuery(
    ['demo-courses', debouncedSearchCourseTerm],
    ({ pageParam = 0 }) => getDemoCourses({
        skip: pageParam,
        take: 10,
        search: debouncedSearchCourseTerm,
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedCourseData = coursesData?.pages?.flatMap((page) => page?.demoCourses) || [];

  useEffect(() => {
    if (Array.isArray(initialValue) && initialValue.length > 0) {
      setSelectedCourses((prev) => {
        const existingIds = prev.map((c) => c.value);

        const validNewOnes = initialValue.filter(
          (iv: any) => iv?.value !== undefined && iv?.label && !existingIds.includes(iv.value),
        );

        return [...prev, ...validNewOnes];
      });
    }
  }, [initialValue]);

  useEffect(() => {
    setSelectedCourses((prev) => {
      const newData = [...prev];
      let changed = false;

      flattedCourseData.forEach((c) => {
        if (!c?.id || !c?.title) return;

        const existing = newData.find((x) => x.value === c.id);

        if (!existing) {
          changed = true;
          newData.push({ value: c.id, label: c.title });
        } else if (existing.label !== c.title) {
          changed = true;
          existing.label = c.title;
        }
      });

      return changed ? newData : prev;
    });
  }, [flattedCourseData]);

  const lowerSearch = debouncedSearchCourseTerm?.toLowerCase() || '';

  const mergedCourses = [
    ...flattedCourseData.map((c: Courses) => ({
      value: c?.id,
      label: c?.title,
    })),
    ...selectedCourses.filter(
      (sc) => !flattedCourseData?.some((fc) => fc?.id === sc?.value)
        && (lowerSearch === '' || sc?.label?.toLowerCase()?.includes(lowerSearch)),
    ),
  ];

  const handleLoadMoreCourses = (event: any) => {
    event.stopPropagation();
    if (hasNextPageCourse) {
      fetchNextPageCourse();
    }
  };

  const courseOptions = [
    ...mergedCourses.map((item) => ({
      key: item?.value,
      label: item?.label,
      value: item?.value,
    })),
    ...(hasNextPageCourse
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreCourses} className="w-full">
                  {courseLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];

  return (
    <Form.Item
      label="Demo Course"
      name="demoCourse"
      initialValue={initialValue && initialValue}
      className="h-full selectCourse"
    >
      <Select
        mode="multiple"
        className="!w-full select-tag-wrap"
        placeholder="Demo Courses"
        loading={courseLoading}
        onSearch={(val) => setSearch(val)}
        onChange={() => setSearch('')}
        filterOption={false}
        allowClear
        showSearch
        style={{ width: '100%', minHeight: '30px' }}
        options={courseOptions}
      />
    </Form.Item>
  );
}

DemoCourseField.defaultProps = {
  initialValue: null,
};

export default DemoCourseField;
