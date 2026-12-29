import React, { useState } from 'react';
import {
 Input, Button, Spin, Empty, Image, Pagination,
} from 'antd';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import KalmaCard from './KalmaCard/KalmaCard';
import useDebounce from '../../utils/debounce';
import { getKalmas, getKalmasByStudentId } from '../../services/kalma.service';
import useHeaderHeight from '../../hooks/useHeaderHeight';
import { getLoginUser } from '../../utils/loginUser';

function Kalma() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { loginUserRole, loginUserData } = getLoginUser();
  const debouncedSearch = useDebounce(search, 300);
  const { headerRef, headerHeight } = useHeaderHeight();
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const studentId = loginUserData?.id;

  const isStudent = loginUserRole === 'STUDENT';

  // Only used for the non-student (server-paginated) case
  const skip = pageSize * (currentPage - 1);

  const { data, isLoading } = useQuery(
    ['get-all-kalmas', isStudent ? null : skip, isStudent ? null : pageSize, debouncedSearch, studentId],
    () => (isStudent
        // Student: fetch everything once (no skip/take), paginate client-side below
        ? getKalmasByStudentId({
            search: debouncedSearch,
            studentId,
          })
        // Non-student: server-side pagination as before
        : getKalmas({ skip, take: pageSize, search: debouncedSearch })),
    { refetchOnWindowFocus: false },
  );

  const items = data?.kalmas ?? [];

  const handlePagination = (page: number, size: number) => {
    setCurrentPage(page);
    setPageSize(size);
  };

  // Text search (applies in both cases, since student data is fully in-memory
  // and non-student data is already server-filtered/paginated)
  const searched = items.filter((item: any) => {
    if (!debouncedSearch) return true;
    const q = debouncedSearch.toLowerCase();
    return item.title.toLowerCase().includes(q);
  });

  // Student: the most recently completed kalma goes first; the rest keep their order.
  const completedAtOf = (item: any) => (
    new Date(item?.KalmaAttempts?.[0]?.completedAt || 0).getTime()
  );
  const lastCompleted = isStudent
    ? [...searched]
        .filter((item: any) => item?.KalmaAttempts?.[0]?.status === 'COMPLETED')
        .sort((a: any, b: any) => completedAtOf(b) - completedAtOf(a))[0]
    : undefined;
  const ordered = lastCompleted
    ? [lastCompleted, ...searched.filter((item: any) => item.id !== lastCompleted.id)]
    : searched;

  // Student: slice the full (searched) list on the frontend for pagination.
  // Non-student: backend already returned the correct page.
  const filtered = isStudent
    ? ordered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : searched;

  const totalItems = isStudent ? searched.length : (data?.count ?? 0);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div
        ref={headerRef}
        className="h-auto w-full max-w-full flex flex-col bg-[#F7F8FA] rounded-tl-[20px] rounded-tr-[20px] absolute z-[1] p-4 md:px-6 lg:px-8"
      >
        <div className="w-full flex mobile:flex-col mobile:gap-3 items-center justify-between gap-2">
          <div className="flex gap-3 items-center mobile:w-full">
            <div className="bg-white h-[40px] w-[40px] rounded-[5px] flex items-center justify-center p-1.5 shrink-0">
              <Image src="/assets/icons/kalma.svg" preview={false} alt="kalma" />
            </div>
            <p className="text-primary_color font-roboto font-bold text-[15px] leading-[25px] m-0">
              Kalma&apos;s
            </p>
          </div>
          <div className="flex mobile:flex-col mobile:w-full items-center gap-2">
            <Input
              className="customSelect w-full max-w-[150px] mobile:max-w-full p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
              placeholder="Search Kalma"
              value={search}
              onChange={(e) => {
                setSearch(e?.target?.value);
                setCurrentPage(1); // reset to page 1 on new search
              }}
              allowClear
            />
            {(loginUserRole === 'ADMIN' || loginUserRole === 'LMS_MANAGER') && (
              <Button
                className="!bg-primary_color hover:!bg-primary_color !text-white py-2 px-4 rounded-[20px] border-transparent flex items-center h-[40px] mobile:w-full min-w-[133px] justify-center font-bold leading-[20px] text-[12px] shrink-0"
                onClick={() => router.push('/kalmas/add-kalma')}
              >
                Add Kalma
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="w-full h-full overflow-hidden bg-[#FFFFFF] border-[1px] border-solid border-[#e5e5ea] rounded-[20px] relative">
        <div className="w-full h-full overflow-y-auto" style={{ paddingTop: `${headerHeight}px` }}>
          {isLoading && (
            <div className="flex justify-center items-center py-10">
              <Spin size="large" />
            </div>
          )}

          {!isLoading && filtered.length === 0 && (
            <div className="flex justify-center items-center py-10">
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Kalma's Found!" />
            </div>
          )}

          {!isLoading && filtered.length > 0 && (
            <>
              <div className="grid grid-cols-1 tabletminSm:grid-cols-2 minTabletlg:grid-cols-4 gap-4 w-full !p-4">
                {filtered.map((item: any) => (
                  <KalmaCard key={item.id} kalma={item} />
                ))}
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
        </div>
      </div>
    </div>
  );
}

export default Kalma;
