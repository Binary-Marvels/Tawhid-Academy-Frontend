/* eslint-disable react/require-default-props */
import { Button, Select, Spin } from 'antd';
import React, {
  Dispatch, SetStateAction, useEffect, useState,
} from 'react';
import { useInfiniteQuery } from 'react-query';
import useDebounce from '../../../../utils/debounce';
import { getAvailableUserForTransfer } from '../../../../services/viewProfile';

function AvailableTeacherSelect({
  record,
  setSlots,
  endDate,
  timezone,
  repetitionValue,
}: {
  record: any;
  setSlots: Dispatch<SetStateAction<any[]>>;
  endDate: string;
  timezone: any;
  repetitionValue: string;
  // passed by the table; not needed here
  // eslint-disable-next-line react/no-unused-prop-types
  slotsData?: any;
}) {
  const [searchString, setSearchString] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const [selectedStartDate, setSelectedStartDate] = useState<any>();
  const [selectedEndDate, setSelectedEndDate] = useState<any>();
  const [selectedStartDateInMin, setSelectedStartDateInMin] = useState<any>();
  const [selectedEndDateInMin, setSelectedEndDateInMin] = useState<any>();
  const [linkedSlots] = useState<any>(record?.linkedSlots);

  const handleTeacherChange = (teacherId: number, recordKey: React.Key) => {
    setSlots((prevSlots: any) => prevSlots.map((slot: any) => (slot.key === recordKey
      ? { ...slot, selectedTeacherId: teacherId }
      : slot)));
  };

  // pages of available teachers: "Load More" adds the next page to the list,
  // and a new search starts again from the first page
  const {
    data: availableUserData,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery(
    [
      'get-all-available-users',
      selectedStartDate,
      selectedEndDate,
      endDate,
      debouncedSearchTerm,
      timezone,
      repetitionValue,
    ],
    ({ pageParam = 0 }) => getAvailableUserForTransfer({
      // () => getAvailableUser({
      userRoles: ['TEACHER'],
      slotTimeStart: selectedStartDateInMin,
      selectedDate: record.selectedDate,
      slotTimeEnd: selectedEndDateInMin,
      linkedSlots,
      addTimeStart: selectedStartDate,
      addTimeEnd: selectedEndDate,
      addDate: endDate,
      search: debouncedSearchTerm,
      offset: { role: 'TEACHER', skip: pageParam, take: 10 },
      timezone,
      repetitionValue,
    }),
    {
      getNextPageParam: (lastPage: any) => lastPage?.allCounts
        ?.find((item: any) => item?.role === 'TEACHER')?.nextFrom || undefined,
      enabled:
        timezone?.length !== 0
        && !!selectedStartDate
        && !!selectedEndDate
        && !!timezone
        && !!repetitionValue,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
    },
  );

  const handleSearch = (value: string) => {
    setSearchString(value);
  };
  useEffect(() => {
    if (record) {
      // const startTime = mergeDateWithTimezone({
      //   addDate: record?.selectedDate,
      //   time: record?.startTime,
      //   timezone: record?.timezone,
      // });
      // const endTime = mergeDateWithTimezone({
      //   time: record?.endTime,
      //   addDate: record?.selectedDate,
      //   timezone: record?.timezone,
      // });
      setSelectedStartDateInMin(record?.timeStartInMin);
      setSelectedEndDateInMin(record?.timeEndInMin);
      setSelectedStartDate(record?.addTimeStart);
      setSelectedEndDate(record?.addTimeEnd);
      // setSelectedStartDate(startTime);
      // setSelectedEndDate(endTime);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record]);

  // the teachers of every loaded page
  const loadedTeachers: any[] = (availableUserData?.pages ?? []).flatMap(
    (page: any) => page?.users?.find((item: any) => item?.role === 'TEACHER')?.data ?? [],
  );

  const handleLoadMoreOption = () => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  };

  const teacherData = [
    ...loadedTeachers.map((item: any) => ({
      label: `${item?.Teacher?.firstName} ${item?.Teacher?.lastName} (${item?.username})`,
      value: item?.id,
      key: item?.id,
    })),

    // Hardcoded option
    ...(hasNextPage
      ? [
        {
          key: 'load-more',
          disabled: true,
          label: (
            <div className="flex justify-start items-start w-full">
              <Button
                type="link"
                onClick={() => handleLoadMoreOption()}
                className="w-full"
                loading={isFetchingNextPage}
              >
                {isFetchingNextPage ? 'Loading...' : 'Load More'}
              </Button>
            </div>
          ),
        },
      ]
      : []),
  ];

  // checking every teacher's classes takes a few seconds: say so instead of "No data"
  const isSearching = isLoading || (isFetching && !isFetchingNextPage);

  // {availableUserData?.users[0]?.data?.map((teacher: any) => (
  //       <Select.Option key={teacher?.id} value={teacher?.id}>
  //         {`${teacher.Teacher.firstName} ${teacher.Teacher.lastName} (${teacher.username})`}
  //       </Select.Option>
  //     ))}

  return (
    <Select
      style={{ width: '100%' }}
      placeholder="Select a teacher"
      onSearch={(e) => handleSearch(e)}
      onChange={(value: any) => handleTeacherChange(value, record.key)}
      showSearch
      value={record?.selectedTeacherId ? record?.selectedTeacherId : undefined}
      allowClear
      options={teacherData}
      filterOption={false}
      loading={isSearching}
      notFoundContent={isSearching ? (
        <div className="flex items-center gap-2 px-2 py-3 text-[#6E6E73]">
          <Spin size="small" />
          Finding available teachers...
        </div>
      ) : 'No available teacher found'}
    />
  );
}
// test shahmir
export default AvailableTeacherSelect;
