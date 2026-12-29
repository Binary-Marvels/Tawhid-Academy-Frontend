/* eslint-disable react/require-default-props */
import { Button, Empty, Select } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import useDebounce from '../../../utils/debounce';
import { getLessons } from '../../../services/lesson';

interface SubjectSelectProps {
  isDepend?: boolean;
  value?: any;
  unitIds?: [];
  className?: string;
  style?: any;
  placeholder?: string;
  onChange?: (value: string | undefined) => void;
  initialOption?: { label: string; value: number };
  // Lessons already chosen (e.g. on an existing activity), so their names show
  // even when they are not in the page of lessons loaded for the search.
  selectedOptions?: { label: string; value: number }[];
  disabled?: boolean;
}

function LessonSelect({
  value, onChange, unitIds, isDepend, className, style, placeholder, initialOption,
  selectedOptions, disabled,
}: SubjectSelectProps) {
  // Names of every lesson seen so far, so a selected lesson keeps its name
  // after the search or page changes.
  const lessonLabels = useRef(new Map<number, string>());
  const [searchLessonString, setSearchLessonString] = useState<string | null>(
    '',
  );

  const debouncedSearchLessonTerm = useDebounce(searchLessonString, 300);
  const {
    data: lessonData,
    isLoading: lessonLoading,
    fetchNextPage: fetchNextPageSubject,
    hasNextPage: hasNextPageSubject,
  } = useInfiniteQuery(
    ['quiz-header-lesson', unitIds, debouncedSearchLessonTerm],
    ({ pageParam = 0 }) => getLessons({
      skip: pageParam,
      take: 10,
      search: debouncedSearchLessonTerm,
      unitIds,
    }),

    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      enabled: isDepend && !!unitIds?.length,
    },
  );

  const flattedLessonData = lessonData?.pages?.flatMap((page) => page?.data) || [];

  const handleLoadMoreLessons = (event: any) => {
    event.stopPropagation();
    if (hasNextPageSubject) {
      fetchNextPageSubject();
    }
  };

const groupedLessons = flattedLessonData.reduce((acc: any[], lesson: any) => {
  const unit = lesson.Unit?.[0];

  if (!unit) return acc;

  let group = acc.find((g) => g.label === unit.title);

  if (!group) {
    group = {
      label: unit.title,
      options: [],
    };
    acc.push(group);
  }

  group.options.push({
    label: lesson.title,
    value: lesson.id,
  });

  return acc;
}, []);

if (
  initialOption
  && !groupedLessons.some((group: any) => group.options
    ?.some((option: any) => option.value === initialOption.value))
) {
  groupedLessons.unshift({
    label: '',
    options: [initialOption],
  });
}

flattedLessonData.forEach((lesson: any) => {
  if (lesson?.id) lessonLabels.current.set(lesson.id, lesson.title);
});
[...(selectedOptions || []), ...(initialOption ? [initialOption] : [])].forEach((option) => {
  if (option?.value && option.label) lessonLabels.current.set(option.value, option.label);
});

// Selected lessons that are not in the loaded options would show their id,
// so add them with their known name.
const shownValues = new Set(
  groupedLessons.flatMap((group: any) => group.options?.map((option: any) => option.value) || []),
);
const missingSelected = (Array.isArray(value) ? value : [])
  .filter((id: number) => !shownValues.has(id) && lessonLabels.current.has(id))
  .map((id: number) => ({ label: lessonLabels.current.get(id), value: id }));
if (missingSelected.length) {
  groupedLessons.unshift({
    label: 'Selected',
    options: missingSelected,
  });
}

if (hasNextPageSubject) {
  groupedLessons.push({
    label: "",
    options: [
      {
        value: undefined,
        disabled: true,
        label: (
          <div className="flex justify-center w-full">
            <Button
              type="link"
              loading={lessonLoading}
              onMouseDown={(e) => {
                // Prevent Select from closing
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={handleLoadMoreLessons}
            >
              {lessonLoading ? "Loading..." : "Load More"}
            </Button>
          </div>
        ),
      },
    ],
  });
}

  useEffect(() => {
    if (Array.isArray(unitIds) && unitIds.length === 0) {
      onChange?.(undefined);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unitIds]);

  return (
    <Select
      showSearch
      placeholder={placeholder || "Search Lesson"}
      optionFilterProp="label"
      mode="multiple"
      className={`${className}`}
      disabled={disabled || (isDepend && !unitIds?.length)}
      style={style}
      onSearch={(val) => setSearchLessonString(val)}
      options={groupedLessons}
      onChange={onChange}
      value={isDepend && !unitIds?.length ? undefined : value}
      allowClear
      notFoundContent={
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Lessons" />
      }
    />
  );
}

export default LessonSelect;
