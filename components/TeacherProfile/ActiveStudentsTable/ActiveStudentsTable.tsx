import { Empty, message, Table } from 'antd';
import { ColumnType } from 'antd/es/table';
import React, { useState } from 'react';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import moment from 'moment-timezone';
import { getActiveStudents } from '../../../services/teacherProfile';

function ActiveStudentsTable({
 selectedTeacher, selectedTimezone, endDate, startDate,
}: any) {
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    [
      'get-teachers-active-students',
      selectedTeacher,
      skip,
      pageSize,
      selectedTimezone,
      startDate,
      endDate,
    ],
    () => getActiveStudents({
        skip,
        take,
        teacherId: selectedTeacher,
        startDate,
        endDate,
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val).flat(),
        pageParams: res?.pages[0]?.count,
      }),
      getNextPageParam: (lastPage) => lastPage.nextFrom,

      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!selectedTeacher && !!startDate && !!endDate,
    },
  );

  const columns: ColumnType<any>[] = [
    {
      title: 'Student',
      dataIndex: 'student',
      key: 'student',
      align: 'center',
      width: 120,
      fixed: 'left',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      render: (text) => {
        const color = text === 'Active' ? '#067460' : '#FF6633';
        return (
          <span
            style={{ background: `${color}` }}
            className="px-[10px] py-[6px] inline-block !w-[93px] !h-[27px] text-white text-[12px] font-[700] rounded-[4.5px]"
          >
            {text?.replaceAll('_', ' ')}
          </span>
        );
      },
    },
    {
      title: 'Start Time',
      dataIndex: 'startTime',
      key: 'startTime',
      align: 'center',
    },
    {
      title: 'Regular',
      dataIndex: 'regular',
      key: 'regular',
      align: 'center',
    },
    {
      title: 'Coverup',
      dataIndex: 'coverup',
      key: 'coverup',
      align: 'center',
    },
    {
      title: 'Complete',
      dataIndex: 'complete',
      key: 'complete',
      align: 'center',
    },
    {
      title: 'Student N.S',
      dataIndex: 'studentNS',
      key: 'studentNS',
      align: 'center',
    },
    {
      title: 'Teacher N.S',
      dataIndex: 'teacherNS',
      key: 'teacherNS',
      align: 'center',
    },

    {
      title: 'Quizzes',
      dataIndex: 'quizzes',
      key: 'quizzes',
      align: 'center',
    },
  ];

  const count: any = data?.pageParams;

  const handlePageination = (pageNumber: number, sizePage: number) => {
    setSkip(take * (pageNumber - 1));
    if (sizePage) {
      setTake(sizePage || 10);
      setPageSize(sizePage);
    } else {
      setTake(sizePage * pageNumber || 10);
    }
  };

  const tableData = data?.pages?.map((item: any) => ({
      key: item?.id,
      student: `${item?.firstName} ${item?.lastName}`,
      status: item?.User?.archived ? 'In Active' : 'Active',
      startTime: moment(item?.createdAt).tz(selectedTimezone).format('DD MMM YYYY') || '--',
      complete: item?.count?.COMPLETE || '--',
      studentNS: item?.count?.STUDENT_NO_SHOW || '--',
      teacherNS: item?.count?.TEACHER_NO_SHOW || '--',
      coverup: item?.count?.COVER_UP || '--',
      regular: item?.count?.REGULAR || '--',
      quizzes: item?.QuizAttempt?.length || '--',
    })) || [];

  return (
    <div className="!overflow-hidden rounded-[21px] bg-white">
      <div className="flex justify-between items-center w-full">
        <h2 className="py-[20px] pl-5 !text-text_color !font-[600] text-[25px] tablet:text-[20px] mobile:text-[16px]">
          Active Students
        </h2>
      </div>
      <Table
        columns={columns}
        dataSource={tableData}
        pagination={{
          pageSize,
          current: currentPage,
          total: count,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          showTitle: true,
          showSizeChanger: true,
          onChange: (pageNumber: any, sizePage: any) => {
            setCurrentPage(pageNumber);
            handlePageination(pageNumber, sizePage);
          },
        }}
        scroll={{
          x: 'calc(1000px + 30%)',
          //  y: '380px',
        }}
        loading={isLoading || isRefetching}
        // rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
        locale={{
          emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Warnings" />,
        }}
        className="customLogsTable"
      />
    </div>
  );
}

export default ActiveStudentsTable;
