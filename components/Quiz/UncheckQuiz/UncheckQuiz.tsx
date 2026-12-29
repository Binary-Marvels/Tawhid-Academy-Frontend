'use client';

import React, { useState } from 'react';
import {
 Table, Image, Button, message, Spin,
} from 'antd';
import { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useInfiniteQuery, InfiniteData } from 'react-query';
import { AxiosError } from 'axios';
import { getCheckQuizRequests } from '../../../services/quiz';
import { ErrorResponse } from '../../Users/UserTable.interface';

dayjs.extend(relativeTime);

interface QuizData {
  id: number;
  name: string;
  lesson: string;
  time: string;
  status: string;
  picture?: string;
  teacherName: string; // Added to complete the interface contract matching map code
}

interface UncheckQuizProps {
  lessonId: number | null;
  studentId: number | null;
  teacherId: number | null;
  startDate: any;
  endDate: any;
  width?: number;
}

function UncheckQuiz({
  lessonId,
  studentId,
  teacherId,
  startDate,
  endDate,
  width = 1200,
}: UncheckQuizProps) {
  const router = useRouter();
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    ['check-requests', skip, pageSize, lessonId, studentId, startDate, endDate, teacherId],
    () => getCheckQuizRequests({
        skip,
        take,
        lessonId,
        studentId,
        teacherId,
        startDate,
        endDate,
      }),
    {
      refetchOnWindowFocus: false,
      onError: (err: AxiosError<ErrorResponse>) => {
        message.error(err?.response?.data?.message);
      },
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.flatMap((page) => page?.requests || []),
        pageParams: res?.pages[0]?.count ?? 0,
      }),
      enabled: userRole !== 'STUDENT',
    },
  );

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };

  const count: any = data?.pageParams;
  const topOffset = width <= 900 ? 440 : 350;
  const scrollY = `calc(100vh - ${topOffset + 80}px)`;

  const quizList: QuizData[] = data?.pages.map((card) => ({
      id: card?.quizAttemptId,
      name: `${card?.QuizAttempt?.Student?.firstName} ${card?.QuizAttempt?.Student?.lastName}`,
      lesson: card?.QuizAttempt?.Quiz?.title,
      time: dayjs(card?.createdAt)?.fromNow(),
      status: card?.QuizAttempt?.status,
      picture: card?.QuizAttempt?.Student?.User?.File?.url,
      teacherName: `${card?.QuizAttempt?.Teacher?.firstName} ${card?.QuizAttempt?.Teacher?.lastName}`,
    })) || [];

  const columns: ColumnsType<QuizData> = [
    {
      title: (
        <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">
          Student Name
        </span>
      ),
      dataIndex: 'name',
      key: 'name',
      width: 220, // explicitly sizing the student space
      render: (text: string, record: any) => (
        <div className="flex items-center gap-2">
          {record.picture ? (
            <Image
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${record.picture}`}
              alt={record.name}
              className="!h-10 !w-10 flex-shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="h-10 w-10 flex-shrink-0 flex items-center justify-center rounded-full bg-primary_color text-white font-bold">
              {record.name?.charAt(0).toUpperCase() || '?'}
            </div>
          )}
          <span className="text-[16px] leading-[18px] font-medium text-[#575759] truncate">
            {record.name}
          </span>
        </div>
      ),
    },
    {
      title: (
        <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">
          Teacher Name
        </span>
      ),
      dataIndex: 'teacherName',
      key: 'teacherName',
      responsive: ['md'],
      width: 180,
      ellipsis: true, // Gracefully truncate long teacher names
      render: (text: string) => (
        <span className="text-[16px] leading-[18px] font-medium text-[#575759]">{text}</span>
      ),
    },
    {
      title: (
        <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">Quiz</span>
      ),
      dataIndex: 'lesson',
      key: 'lesson',
      width: 280, // Sets a dedicated width allocation for the quiz title
      ellipsis: true, // Tells Ant Design to inject standard ellipsis when boundaries cross
      render: (text) => (
        <span className="text-[16px] leading-[18px] font-medium text-[#575759]" title={text}>
          {text}
        </span>
      ),
    },
    {
      title: (
        <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">Time</span>
      ),
      dataIndex: 'time',
      key: 'time',
      width: 130, // Prevents time strings from overlapping with buttons
      render: (text) => (
        <span className="text-[16px] leading-[18px] font-medium text-[#575759]">{text}</span>
      ),
    },
    {
      title: (
        <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">
          Check Quiz
        </span>
      ),
      key: 'action',
      width: 110,
      render: (_, record) => (
        <Button
          className="!bg-[#FF6633] hover:!bg-[#FF6633] !text-white !text-[12px] !font-medium"
          onClick={() => router.push(`/quiz-check/quiz?id=${record.id}`)}
          disabled={userRole !== 'TEACHER'}
        >
          Check
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Spin spinning={isLoading || isRefetching}>
        <Table
          columns={columns}
          dataSource={quizList}
          rowKey="id"
          pagination={{
            current: currentPage,
            pageSize,
            total: count,
            showSizeChanger: true,
            onChange: handlePagination,
            showTotal: (total) => `${total} items`,
          }}
          scroll={{ x: 920, y: scrollY }}
          locale={{ emptyText: 'No Quiz' }}
          className="!bg-white"
          bordered={false}
        />
      </Spin>
    </div>
  );
}
UncheckQuiz.defaultProps = {
  width: 1200,
};

export default UncheckQuiz;
