/* eslint-disable no-nested-ternary */
import { StarFilled } from '@ant-design/icons';
import {
 Avatar, Button, Image, message, Spin, Table, Tag,
} from 'antd';
import React, { useState } from 'react';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import { getCheckQuizRequests } from '../../../services/quiz';
import { ErrorResponse } from '../../Users/UserTable.interface';
import { getLoginUser } from '../../../utils/loginUser';
import useStudentStore from '../../../store/studentStore';
import useQuizStore from '../../../store/quizStore';
import useDebounce from '../../../utils/debounce';

interface QuizRecord {
  id: number;
  key: string;
  quizTitle: string;
  status: 'Completed' | 'In Progress' | 'Up Coming';
  questionCount: number;
  quizIcon: string;
  teacherName: string;
  teacherAvatar: string;
  teacherRating: number;
  teacherReviews: number;
  scoreObtained: number;
  scoreTotal: number;
  scorePercent: number;
  timeTaken: string;
  dateAttended: string;
  dateAttendedRelative: string;
}

function InProgressQuizzes() {
  const router = useRouter();
  const { loginUserRole, loginUserData } = getLoginUser();
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const searchText = useQuizStore((state: any) => state.quizSearch);
  const search = useDebounce(searchText, 300);
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const teacherId = useQuizStore((state: any) => state.selectedTeacherId);
  const lessonId = useQuizStore((state: any) => state.lessonId);
  const startDate = useQuizStore((state: any) => state.quizStatStartDate);
  const endDate = useQuizStore((state: any) => state.quizStatEndDate);

  const studentId = loginUserRole !== 'STUDENT' ? selectedStudentId : loginUserData?.id;

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    ['check-requests', skip, pageSize, lessonId, studentId, startDate, endDate, teacherId, search],
    () => getCheckQuizRequests({
        skip,
        take,
        search,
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
      enabled: loginUserRole !== 'STUDENT' || Boolean(studentId),
    },
  );

  const columns = [
    {
      title: 'Quiz Detail',
      dataIndex: 'quizTitle',
      key: 'quizTitle',
      render: (_: any, record: QuizRecord) => (
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-full bg-[#EAF7EE] shrink-0 pb-1 pl-1"
            style={{ width: 50, height: 50 }}
          >
            <Image
              preview={false}
              src="/assets/icons/totalQuizzes.svg"
              alt=""
              width={22}
              height={22}
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[14px] leading-[100%] font-semibold text-[#000000]">
              {record.quizTitle}
            </span>
            <div className="flex items-center gap-2">
              <Tag
                color="warning"
                className="!m-0 !p-[5px] !rounded-[6px] text-[10px] leading-[12px] font-normal"
              >
                Pending
              </Tag>
              <span className="text-[#000000] font-normal text-[12px] leading-[16px]">
                {record.questionCount}
                {' '}
                Question
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Teacher',
      dataIndex: 'teacherName',
      key: 'teacherName',
      render: (_: any, record: QuizRecord) => (
        <div className="flex items-center gap-2">
          <Avatar src={record.teacherAvatar} size={50} />
          <div className="flex flex-col gap-2.5">
            <span className="text-[16px] leading-[16px] font-medium text-[#000000]">
              {record.teacherName}
            </span>
            <div className="flex items-center gap-1">
              <StarFilled className="text-[#FAAD14] text-[12px]" />
              <span className="text-[#202224] text-[12px] leading-[100%] font-normal">
                {record.teacherRating}
                {' '}
                (
                {record.teacherReviews}
                {' '}
                Reviews)
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Score',
      dataIndex: 'scorePercent',
      key: 'score',
      render: () => (
        <span className="text-[#999999] text-[12px] leading-[16px] font-normal">
          Awaiting review
        </span>
      ),
    },
    {
      title: 'Time Taken',
      dataIndex: 'timeTaken',
      key: 'timeTaken',
      render: (_: any, record: QuizRecord) => (
        <div className="flex items-center gap-2">
          <Image
            preview={false}
            src="/assets/icons/calendarGreen.svg"
            alt=""
            width={25}
            height={25}
          />
          <div className="flex flex-col gap-1">
            <span className="text-[14px] leading-[100%] font-semibold text-[#000000]">
              {record.timeTaken}
            </span>
            <span className="text-[#000000] text-[12px] leading-[16px] font-normal">mm : ss</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Date Attended',
      dataIndex: 'dateAttended',
      key: 'dateAttended',
      render: (_: any, record: QuizRecord) => (
        <div className="flex items-center gap-2">
          <Image
            preview={false}
            src="/assets/icons/calendarGreen.svg"
            alt=""
            width={25}
            height={25}
          />
          <div className="flex flex-col gap-1">
            <span className="text-[14px] leading-[100%] font-semibold text-[#000000]">
              {record.dateAttended}
            </span>
            <span className="text-[#000000] text-[12px] leading-[16px] font-normal">
              {record.dateAttendedRelative}
            </span>
          </div>
        </div>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: QuizRecord) => (
        <Button
          className="!bg-[#FF6633] hover:!bg-[#FF6633] !text-white !text-[12px] !font-medium"
          onClick={() => router.push(`/quiz-check/quiz?id=${record.id}`)}
          disabled={loginUserRole !== 'TEACHER'}
        >
          Check
        </Button>
      ),
    },
  ];

  const quizList: QuizRecord[] = data?.pages.map((card: any) => {
      const teacher = card?.QuizAttempt?.Teacher;
      const receivedRatings = teacher?.User?.ReceivedRatings ?? [];

      // Get all RatingAnswers from all ReceivedRatings
      const ratingAnswers = receivedRatings.flatMap((rating: any) => rating?.RatingAnswers ?? []);

      // Calculate average rating
      const totalRating = ratingAnswers.reduce(
        (sum: number, answer: any) => sum + Number(answer?.value ?? 0),
        0,
      );

      const teacherRating = ratingAnswers.length
        ? Number((totalRating / ratingAnswers.length).toFixed(1))
        : 0;

      return {
        id: card?.quizAttemptId,
        key: String(card?.quizAttemptId),
        quizTitle: card?.QuizAttempt?.Quiz?.title ?? '-',
        questionCount: card?.QuizAttempt?.AnswerAttempts?.length ?? 0,
        status: card?.QuizAttempt?.status,
        teacherName: `${teacher?.firstName ?? ''} ${teacher?.lastName ?? ''}`.trim() || '-',
        teacherAvatar: teacher?.User?.File?.url
          ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${teacher.User.File.url}`
          : '',
        teacherRating,
        teacherReviews: receivedRatings.length,
        scoreObtained: Number(card?.totalObtainedMarks ?? 0),
        scoreTotal: Number(card?.totalMarks ?? 0),
        scorePercent: 0,
        timeTaken: '--:--',
        dateAttended: card?.createdAt ? dayjs(card.createdAt).format('DD MMM YYYY') : '-',
        dateAttendedRelative: card?.createdAt ? dayjs(card.createdAt).fromNow() : '-',
        quizIcon: '/assets/icons/totalQuizzes.svg',
      };
    }) ?? [];

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };

  const count: any = data?.pageParams;

  return (
    <Spin spinning={isLoading || isRefetching}>
      <Table
        columns={columns}
        dataSource={quizList}
        rowKey="key"
        scroll={{
          x: 'calc(1000px + 20%)',
        }}
        pagination={{
          current: currentPage,
          pageSize,
          total: count,
          showSizeChanger: true,
          showTotal: (total) => `${total} items`,
          onChange: handlePagination,
        }}
      />
    </Spin>
  );
}

export default InProgressQuizzes;
