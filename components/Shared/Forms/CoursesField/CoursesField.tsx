/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { Button, Form, Select } from 'antd';
import { getCourses } from '../../../../services/courses';
import { Courses } from '../../../Calender/AddEventForm/AddEventInterface';
// import useTagCount from '../../../../hooks/useTagCount';
import useDebounce from '../../../../utils/debounce';

function CoursesField({ initialValue }: { initialValue?: any }) {
  const [search, setSearch] = useState<string | null>('');
  const debouncedSearchCourseTerm = useDebounce(search, 300);
  const [selectedCourses, setSelectedCourses] = useState<any[]>([]); // 👈 store selected manually

  const {
    data: coursesData,
    isLoading: courseLoading,
    fetchNextPage: fetchNextPageCourse,
    hasNextPage: hasNextPageCourse,
  } = useInfiniteQuery(
    ['courses', debouncedSearchCourseTerm],
    ({ pageParam = 0 }) => getCourses({
      skip: pageParam,
      take: 10,
      // createdBy: 'USER',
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

  const flattedCourseData = coursesData?.pages?.flatMap((page) => page?.courses) || [];
  // 👇 use label and value directly from initialValue
  useEffect(() => {
    if (initialValue && initialValue?.length > 0) {
      setSelectedCourses((prev) => {
        const existingIds = prev?.map((c) => c?.value);
        const newOnes = initialValue?.filter((iv: any) => !existingIds?.includes(iv?.value));
        return [...prev, ...newOnes];
      });
    }
  }, [initialValue]);

  useEffect(() => {
    setSelectedCourses((prev) => {
      const newData = [...prev];
      let changed = false;

      flattedCourseData?.forEach((c) => {
        const existing = newData?.find((x) => x?.value === c?.id);
        if (!existing || existing?.label !== c?.title) {
          changed = true;
          const idx = existing ? newData?.findIndex((x) => x?.value === c?.id) : -1;
          if (idx > -1) newData[idx] = { value: c?.id, label: c?.title };
          else newData.push({ value: c?.id, label: c?.title });
        }
      });

      return changed ? newData : prev;
    });
  }, [flattedCourseData]);

  // 👇 Merge fetched + pre-selected (without duplicates)
  const lowerSearch = debouncedSearchCourseTerm?.toLowerCase() || '';

  const mergedCourses = [
    ...flattedCourseData.map((c: Courses) => ({ value: c?.id, label: c?.title })),
    ...selectedCourses.filter(
      (sc) => !flattedCourseData?.some((fc) => fc?.id === sc?.value)
        // ✅ if searching, only keep selected items that match the search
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
  // const maxTagCount = useTagCount('selectsContainer');
  return (
    <Form.Item
      label="Courses"
      name="course"
      initialValue={initialValue && initialValue}
      className="h-full selectCourse"
    >
      <Select
        mode="multiple"
        className="!w-full select-tag-wrap"
        placeholder="Courses"
        // maxTagCount={maxTagCount}
        loading={courseLoading}
        onSearch={(val) => {
          setSearch(val);
        }}
        onChange={() => setSearch('')}
        filterOption={false}
        allowClear
        showSearch
        style={{
          width: '100%',
          minHeight: '30px',
        }}
        options={courseOptions}
      />
    </Form.Item>
  );
}

CoursesField.defaultProps = {
  initialValue: null,
};

export default CoursesField;
