import {
 Button, Empty, message, Select,
} from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import useDebounce from '../../../../utils/debounce';
import { ErrorResponse } from '../../../Users/UserTable.interface';
import { getSubjects } from '../../../../services/subjects';

function SubjectSelect({ setSubjectId }: { setSubjectId: any }) {
  const [searchSubjectString, setSearchSubjectString] = useState<string | null>('');

  const debouncedSearchSubjectTerm = useDebounce(searchSubjectString, 300);
  const {
    data: getSubjectsData,
    isLoading: getSubjectsIsLoading,
    isFetching: getSubjectsIsFetching,
    hasNextPage: getSubjectsHasNextPage,
    fetchNextPage: getSubjectsFetchNextPage,
  } = useInfiniteQuery(
    ['lesson-header-subject', debouncedSearchSubjectTerm],
    ({ pageParam = 0 }) => getSubjects({
        skip: pageParam,
        take: 10,
        search: debouncedSearchSubjectTerm,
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

  const handleLoadMoreSubjectsOption = (event: any) => {
    event.stopPropagation();
    if (getSubjectsHasNextPage) {
      getSubjectsFetchNextPage();
    }
  };

  const allSubjects: any[] = [
    ...(getSubjectsData?.pages?.flatMap((page: any) => page?.subjects?.map((subject: any) => ({
        label: `${subject?.title}`,
        value: subject?.id,
      }))) || []),
    ...(getSubjectsHasNextPage
      ? [
          {
            key: 'loadMore',
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  disabled={getSubjectsIsLoading || getSubjectsIsFetching}
                  onClick={(event) => handleLoadMoreSubjectsOption(event)}
                  className="w-full"
                >
                  {getSubjectsIsLoading || getSubjectsIsFetching ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <Select
      showSearch
      placeholder="Select Subjects"
      optionFilterProp="label"
      onSearch={(val) => setSearchSubjectString(val)}
      options={allSubjects}
      onChange={(e) => setSubjectId(e)}
      allowClear
      className="customSelect w-full p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Subjects" />}
    />
  );
}

export default SubjectSelect;
