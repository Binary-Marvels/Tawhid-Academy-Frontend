import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { message } from 'antd';
import UserTopBar from './UserTopBar/UserTopBar';
import UserTable from './UserTable/UserTable';
import UsersMobile from './UsersMobile/UsersMobile';
import useDebounce from '../../utils/debounce';
import { getUsers } from '../../services/auth';
import useWindowSize from '../../hooks/windowDimensions';
import { useStore } from '../../store/store';

function Users() {
  const urlParams = new URLSearchParams(window.location.search);
  const ActiveUserTab = urlParams.get('tab');
  const teacherId = urlParams.get('tId');
  const [take, setTake] = useState(20);
  const [skip, setSkip] = useState(0);
  const [pageSize, setPageSize] = useState<number>(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchString, setSearchString] = useState<string>('');
  const [isIgnoreArchiveUser, setIsIgnoreArchiveUser] = useState<boolean>(true);
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const [calheight, setCalHeight] = useState<number>(100);
  const divHeight = document.getElementById('divHeight');
  // const [userRole, setUserRole]: any = useState<any>();
  const setUserRole = useStore((state: any) => state.setUserRole);
  const userRole = useStore((state: any) => state.userRole);
  const { width } = useWindowSize();
  // const queryClient = useQueryClient();

  if (divHeight instanceof Element) {
    const resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        const { height } = entry.contentRect;
        setCalHeight(height);
      });
    });
    resizeObserver.observe(divHeight);
  }

  const onArchiveUserCheck = (checked: boolean) => {
    setIsIgnoreArchiveUser(checked);
  };

  const handleSearchInput = (value: string) => {
    setSearchString(value);
    setSkip(0);
    setTake(20);
    setPageSize(20);
    setCurrentPage(1); // Reset the current page to 1
  };

  const handlePagenation = (page: number, pagesize: number) => {
    setSkip(take * (page - 1));
    if (pagesize) {
      setTake(pagesize || 20);
      setPageSize(pagesize);
      setCurrentPage(page);
    } else {
      setTake(pagesize * page || 20);
    }
  };

  // Construct the query key
  const queryKey = [
    'get-all-users',
    debouncedSearchTerm,
    skip,
    userRole,
    pageSize,
    isIgnoreArchiveUser,
  ];

  // Check if the data is cached
  // const isCached = queryClient.getQueryData(queryKey);

  const {
    data, isLoading, refetch, isRefetching,
  } = useInfiniteQuery(
    queryKey,
    () =>
      // eslint-disable-next-line implicit-arrow-linebreak
      getUsers({
        teacherId,
        userRole,
        isIgnoreArchiveUser,
        skip,
        debouncedSearchTerm,
        take,
      }),
    {
      onError: (err: any) => {
        message.error({
          content: err?.response?.data.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
      refetchOnMount: 'always', // always refetch when this page mounts
      refetchOnWindowFocus: true, // also refetch when tab regains focus
      // enabled: !isCached,
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
    },
  );

  const flattedData = data?.pages.map((val) => val?.users).flat();

  // when i change the userRole then reset the current page
  useEffect(() => {
    if (userRole) {
      setSkip(0);
      setTake(20);
      setPageSize(20);
      setCurrentPage(1);
    }
  }, [userRole]);

  useEffect(() => {
    setUserRole(ActiveUserTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ActiveUserTab]);

  return (
    <div className="flex justify-start items-center w-full pl-[10px] flex-col">
      <div className="w-full" id="divHeight">
        <UserTopBar
          setUserRole={setUserRole}
          handleSearchInput={handleSearchInput}
          onArchiveUserCheck={onArchiveUserCheck}
        />
      </div>
      <UserTable
        refetch={refetch}
        isRefetching={isRefetching}
        flattedData={flattedData}
        data={data}
        handlePagenation={handlePagenation}
        isLoading={isLoading}
        pageSize={pageSize}
        userRole={userRole}
        currentPage={currentPage}
        calheight={calheight}
      />

      {width <= 575 && (
        <UsersMobile
          refetch={refetch}
          data={data}
          pageSize={pageSize}
          flattedData={flattedData}
          handlePagenation={handlePagenation}
          userRole={userRole}
        />
      )}
    </div>
  );
}

export default Users;
