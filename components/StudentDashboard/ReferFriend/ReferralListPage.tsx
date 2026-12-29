/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/require-default-props */
import React, { useEffect, useState } from 'react';
import { Image, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import dayjs from 'dayjs';
import { getReferrals, Referral } from '../../../services/referFriend';
import ReferrerDetailsModal from './ReferrerDetailsModal';
import useDebounce from '../../../utils/debounce';
import { getLoginUser } from '../../../utils/loginUser';

interface ReferralListPageProps {
  parentSearch: string;
  // studentSearch: string;
  studentId?: number;
  startDate?: string;
  endDate?: string;
}

function ReferralListPage({
  parentSearch, studentId, startDate, endDate,
}: ReferralListPageProps) {
  const [pageSize, setPageSize] = useState<number>(8);
  const [take, setTake] = useState<number>(8);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(null);

  const debouncedParentSearch = useDebounce(parentSearch, 300);
  // const debouncedStudentSearch = useDebounce(studentSearch, 300);

  useEffect(() => {
    setSkip(0);
    setTake(pageSize);
    setCurrentPage(1);
  }, [debouncedParentSearch, studentId, startDate, endDate]);

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    ['get-referrals', skip, take, debouncedParentSearch, studentId, startDate, endDate],
    () => getReferrals({
        skip,
        take,
        searchParent: debouncedParentSearch,
        // searchStudent: debouncedStudentSearch,
        studentId,
        startDate,
        endDate,
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.referrals).flat(),
        pageParams: res?.pages[0]?.count,
      }),
      keepPreviousData: true,
    },
  );

  const handlePagination = (pageNumber: number, sizePage: number) => {
    setSkip(take * (pageNumber - 1));
    if (sizePage) {
      setTake(sizePage || 8);
      setPageSize(sizePage);
    } else {
      setTake(sizePage * pageNumber || 8);
    }
  };

  const { loginUserRole } = getLoginUser();
  const referrals = data?.pages ?? [];
  const count: any = data?.pageParams;

  const columns: ColumnsType<Referral> = [
    {
      title: 'Date Submitted',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (val: string) => (
        <span className="text-black text-[14px] leading-[14px] font-normal">
          {val ? dayjs(val).format('DD-MMM-YYYY') : '-'}
        </span>
      ),
    },
    {
      title: 'Student Name',
      key: 'studentName',
      render: (_: unknown, record: any) => (
        <span className="text-black text-[14px] leading-[14px] font-normal">
          {`${record?.Referrer?.firstName ?? ''} ${record?.Referrer?.lastName ?? ''}`.trim() || '-'}
        </span>
      ),
    },
    {
      title: 'Referrer Name',
      key: 'referrerName',
      align: 'center',
      render: (_: unknown, record: any) => (
        <span className="text-black text-[14px] leading-[14px] font-normal">
          {record?.Referrer?.guardianName ?? '-'}
        </span>
      ),
    },
    {
      title: 'Guardian Name',
      dataIndex: 'RefralGuardianName',
      key: 'RefralGuardianName',
      align: 'center',
      render: (val: string) => (
        <span className="text-black text-[14px] leading-[14px] font-normal">
          {val || '-'}
        </span>
      ),
    },
    ...(loginUserRole !== 'STUDENT'
      ? [
          {
            title: 'Phone Number',
            dataIndex: 'RefralGuardianNumber',
            key: 'RefralGuardianNumber',
            align: 'center' as const,
            render: (val: string) => (
              <span className="text-black text-[14px] leading-[14px] font-normal">
                {val || '-'}
              </span>
            ),
          },
          {
            title: 'Email',
            dataIndex: 'RefralGuardianEmail',
            key: 'RefralGuardianEmail',
            align: 'center' as const,
            render: (val: string) => (
              <span className="text-black text-[14px] leading-[14px] font-normal">
                {val || '-'}
              </span>
            ),
          },
        ]
      : []),
    {
      title: 'Number of Students',
      dataIndex: 'RefralStudentsNumber',
      key: 'RefralStudentsNumber',
      align: 'center',
      render: (val: string) => (
        <span className="text-black text-[14px] leading-[14px] font-normal">
          {val || '-'}
        </span>
      ),
    },
    {
      title: 'Students Converted',
      key: 'studentsConverted',
      align: 'center',
      render: (_: unknown, record: any) => (
        <span className="text-black text-[14px] leading-[14px] font-normal">
          {record?._count?.ReferredStudents ?? '-'}
        </span>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      align: 'center',
      render: (_: unknown, record: Referral) => (
        <Image
          alt="view"
          width={25}
          height={20}
          preview={false}
          className="cursor-pointer"
          src="/assets/icons/greenEye.svg"
          onClick={() => setSelectedReferral(record)}
        />
      ),
    },
  ];

  return (
    <div className="w-[calc(100%+8px)] flex flex-col gap-[15px] -ml-2 px-[10px] pb-[20px] box-border">
      <div
        className="referrals-table"
        style={{
          background: '#fff',
          border: '1px solid rgba(134, 134, 134, 0.2)',
          borderRadius: 10,
        }}
      >
        <Table<Referral>
          columns={columns}
          dataSource={referrals}
          rowKey="id"
          loading={isLoading || isRefetching}
          pagination={{
            current: currentPage,
            pageSize,
            total: count,
            showSizeChanger: false,
            showTotal: (total: number, range: [number, number]) => `Showing ${range[0]} to ${range[1]} of ${total} entries`,
            onChange: (page: number, size: number) => {
              setCurrentPage(page);
              handlePagination(page, size);
            },
          }}
          scroll={{ x: 900 }}
        />
      </div>

      <ReferrerDetailsModal
        open={!!selectedReferral}
        referral={selectedReferral}
        onClose={() => setSelectedReferral(null)}
      />
    </div>
  );
}

export default ReferralListPage;
