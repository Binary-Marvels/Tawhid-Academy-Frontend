/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/require-default-props */
/* eslint-disable react-hooks/exhaustive-deps */
import {
 Button, Empty, message, Select,
} from 'antd';
import React, { useMemo, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import useDebounce from '../../../utils/debounce';
import { ErrorResponse } from '../../Users/UserTable.interface';
import { getUsers } from '../../../services/auth';

function AgentSelect({
  agentId,
  setAgentId,
  agentName,
  setAgentName,
  setUserId,
  disabled = false,
  filter,
}: {
  agentId: number | null;
  setAgentId: (value: number) => void;
  agentName: string;
  setAgentName: (value: string) => void;
  setUserId?: (value: string) => void;
  filter?: string;
  disabled?: boolean;
}) {
  const [searchString, setSearchString] = useState<string | null>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);

  const {
 data, isLoading, isFetching, hasNextPage, fetchNextPage,
} = useInfiniteQuery(
    ['get-all-agents', debouncedSearchTerm, filter],
    ({ pageParam = 0 }) => getUsers({
        skip: pageParam,
        userRole: 'AGENT',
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

  const allAgents = useMemo(
    () => [
      ...(data?.pages?.flatMap((page: any) => page?.users?.map((agent: any) => ({
          label: `${agent?.Agent?.firstName} ${agent?.Agent?.lastName}`,
          value: agent?.Agent?.id,
          userId: agent?.id,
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

  return (
    <Select
      placeholder="Select Agent"
      showSearch
      className="customSelect w-full p-[10px] bg-white border-solid border-[1px] border-[#8E8E93] rounded-[10px] h-[30px] max-w-[200px]"
      value={agentId ? { value: agentId, label: agentName } : undefined}
      optionFilterProp="label"
      onSearch={(val) => setSearchString(val)}
      options={allAgents}
      disabled={disabled}
      allowClear
      onChange={(_: any, option: any) => {
        setAgentId(option?.value);
        setAgentName(option?.label ?? undefined);
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        setUserId && setUserId(option?.userId);
      }}
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Agent's" />}
    />
  );
}

export default AgentSelect;
