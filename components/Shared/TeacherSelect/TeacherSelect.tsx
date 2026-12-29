/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/require-default-props */
/* eslint-disable react-hooks/exhaustive-deps */
import {
 Button, Empty, message, Select,
} from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import useDebounce from '../../../utils/debounce';
import { ErrorResponse } from '../../Users/UserTable.interface';
import { getUsers } from '../../../services/auth';

function TeacherSelect({
  teacherId,
  setTeacherId,
  teacherName,
  disabled = false,
  setTeacherName,
  filter,
  className,
  setUserId,
  setIsRating,
  setLastRatedAt,
  autoSelectFirst = true,
}: {
  teacherId: number | null;
  setTeacherId: (value: number) => void;
  teacherName: string;
  setTeacherName: (value: string) => void;
  filter?: string;
  disabled?: boolean;
  className?: string;
  setUserId?: (value: string) => void;
  setIsRating?: (value: boolean) => void;
  // students: when they last reviewed the selected teacher this month (null if not)
  setLastRatedAt?: (value: string | null) => void;
  autoSelectFirst?: boolean;
}) {
  const [searchString, setSearchString] = useState<string | null>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);

  const {
 data, isLoading, isFetching, hasNextPage, fetchNextPage,
} = useInfiniteQuery(
    ['get-all-teachers', debouncedSearchTerm, filter],
    ({ pageParam = 0 }) => getUsers({
        skip: pageParam,
        userRole: 'TEACHER',
        take: 10,
        debouncedSearchTerm,
        ...(filter ? { filter } : {}),
      }),
    {
      onError: (err: AxiosError<ErrorResponse>) => {
        message.error({
          content: err?.response?.data?.message,
        });
      },
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
    },
  );

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const allTeahers = useMemo(
    () => [
      ...(data?.pages?.flatMap((page: any) => page?.users?.map((teacher: any) => ({
          label: `${teacher?.Teacher?.firstName} ${teacher?.Teacher?.lastName}`,
          value: teacher?.Teacher?.id,
          userId: teacher?.id,
          isRating: teacher?.ReceivedRatings?.length > 0,
          // newest of the student's reviews of this teacher this month
          lastRatedAt: (teacher?.ReceivedRatings ?? [])
            .map((rating: any) => rating?.createdAt)
            .filter(Boolean)
            .sort()
            .pop() ?? null,
        }))) || []),
      ...(hasNextPage
        ? [
            {
              key: 'loadMore',
              label: (
                <div className="flex justify-start items-start w-full">
                  <Button
                    type="link"
                    disabled={isLoading || isFetching}
                    onClick={(event) => handleLoadMoreOption(event)}
                    className="w-full"
                  >
                    {isLoading || isFetching ? 'Loading...' : 'Load More'}
                  </Button>
                </div>
              ),
            },
          ]
        : []),
    ],
    [data, hasNextPage, isLoading, isFetching],
  );

  useEffect(() => {
    if (!autoSelectFirst || teacherId !== null || !allTeahers.length) {
      return;
    }

    if (teacherId !== null || !allTeahers.length) {
      return;
    }

    const firstTeacher = allTeahers.find((teacher: any) => typeof teacher?.value === 'number');

    if (firstTeacher) {
      setTeacherId(firstTeacher.value);
      setTeacherName(firstTeacher.label);

      setUserId?.(firstTeacher.userId);
      setIsRating?.(firstTeacher.isRating);
      setLastRatedAt?.(firstTeacher.lastRatedAt);
    }
  }, [allTeahers, teacherId]);

  // the list reloaded (e.g. after a review was sent): refresh the selected teacher's
  // "already reviewed" state, which was only read when the teacher was picked
  useEffect(() => {
    if (!setIsRating && !setLastRatedAt) return;
    const selected: any = allTeahers.find((teacher: any) => teacher?.value === teacherId);
    if (!selected) return;
    setIsRating?.(selected.isRating);
    setLastRatedAt?.(selected.lastRatedAt);
  }, [allTeahers]);

  // useEffect(() => {
  //   if (teacherId === null && allTeahers.length > 0
  // && typeof allTeahers[0]?.value === 'number') {
  //     setTeacherId(allTeahers[0].value);
  //     setTeacherName(allTeahers[0].label);
  //   }
  // }, [teacherId, allTeahers]);

  return (
    <Select
      placeholder="Select Teacher"
      showSearch
      className={`customSelect w-full p-[10px] bg-white border-solid border-[1px]  ${className || 'border-[#8E8E93] rounded-[10px] h-[30px] max-w-[200px]'}`}
      value={teacherId ? { value: teacherId, label: teacherName } : undefined}
      optionFilterProp="label"
      onSearch={(val) => setSearchString(val)}
      options={allTeahers}
      disabled={disabled}
      allowClear
      onChange={(_: any, option: any) => {
        setTeacherId(option?.value);
        setTeacherName(option?.label ?? undefined);
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        setUserId && setUserId(option?.userId);
        setIsRating && setIsRating(option?.isRating);
        setLastRatedAt?.(option?.lastRatedAt ?? null);
      }}
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Teacher's" />}
    />
  );
}

export default TeacherSelect;
