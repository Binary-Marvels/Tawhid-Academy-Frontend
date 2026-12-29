import { Button, Image, Select } from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getCreators } from '../../../services/auth';
import useDebounce from '../../../utils/debounce';

export default function SelectCreator({
  setCurrentPage,
  setSkip,
  setTake,
  ignoreArchivedUsers,
  setCreatorId,
}: any) {
  const [creatorSearchString, setCreatorSearchString] = useState<string>('');
  const debouncedSearchTermStudent = useDebounce(creatorSearchString, 300);
  const {
    data: creatorData,
    isLoading: creatorLoading,
    fetchNextPage: NextPageCreator,
    hasNextPage: hasNextPageCreator,
  } = useInfiniteQuery(
    ['get-creators', debouncedSearchTermStudent, ignoreArchivedUsers],
    ({ pageParam = 0 }) => getCreators({
        skip: pageParam,
        take: 10,
        debouncedSearchTerm: debouncedSearchTermStudent,
        isIgnoreArchiveUser: ignoreArchivedUsers,
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedCreatorData = creatorData?.pages
    ?.map((val) => val?.creators)
    .flat();

  const handleLoadMoreOptionCreator = (event: any) => {
    event.stopPropagation();
    if (hasNextPageCreator) {
      NextPageCreator();
    }
  };
  const creatorOptions = [
    ...(flattedCreatorData?.map((item: any) => ({
      key: item?.id,
      label:
        item?.firstName && item?.lastName
          ? `${item?.firstName} ${item?.lastName}`
          : item?.username,
      value: item?.id,
    })) || []),
    ...(hasNextPageCreator
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  onClick={(event) => handleLoadMoreOptionCreator(event)}
                  className="w-full"
                >
                  {creatorLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];
// for commit
  return (
    <Select
      placeholder={(
        <div className="flex">
          <div className="flex justify-center items-center w-[30px] h-[30px] ">
            <Image
              src="/assets/icons/user.svg"
              alt="img"
              width={30}
              height={30}
              preview={false}
            />
          </div>
          &nbsp;
          <div className=" !font-bold !text-[14px] text-[#6B7A99] mt-[5px]">
            Creators
          </div>
        </div>
      )}
      style={{ width: '100%', height: 40 }}
      allowClear
      showSearch
      onSearch={(value: any) => {
        setCreatorSearchString(value);
      }}
      filterOption={false}
      onChange={(e: any) => {
        setSkip(0);
        setTake(10);
        setCurrentPage(1);
         setCreatorId(e);
        setCreatorSearchString('');
      }}
      options={creatorOptions}
    />
  );
}
