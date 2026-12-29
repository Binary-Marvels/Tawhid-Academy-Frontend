/* eslint-disable no-nested-ternary */
import { EyeOutlined, StarFilled } from '@ant-design/icons';
import {
 Avatar, Button, Image, message, Progress, Spin, Table, Tag,
} from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import relativeTime from 'dayjs/plugin/relativeTime';
import { ErrorResponse } from '../../Users/UserTable.interface';
import useQuizStore from '../../../store/quizStore';
import useStudentStore from '../../../store/studentStore';
import useDebounce from '../../../utils/debounce';
import { getAllAttemptedQuizzes } from '../../../services/quiz';
import { getLoginUser } from '../../../utils/loginUser';

dayjs.extend(relativeTime);

interface QuizRecord {
  id: number; // quizAttempt id — used for both "view" and "check" routes
  key: string;
  type: 'pending' | 'checked';
  lesson: string;
  quizTitle: string;
  questionCount: number;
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

// Normalizes a "checked" (QuizAttempt) or "pending" (CheckQuizRequest) card
// into a single shape, since the merged API response nests pending data
// under `QuizAttempt` but keeps checked data flat.
const getAttemptData = (card: any) => (card?.type === 'pending' ? card?.QuizAttempt : card);

function AllQuizzes() {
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
    ['all-check-requests', skip, pageSize, lessonId, studentId, startDate, endDate, teacherId, search],
    () => getAllAttemptedQuizzes({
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
      enabled: loginUserRole !== 'STUDENT' || Boolean(studentId),
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
      select: (res: any) => ({
        pages: res?.pages?.flatMap((page: any) => page?.requests || []),
        pageParams: res?.pages[0]?.count ?? 0,
      }),
    },
  );

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };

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
                color={record.type === 'checked' ? 'success' : 'warning'}
                className="!m-0 !p-[5px] !rounded-[6px] text-[10px] leading-[12px] font-normal"
              >
                {record.type === 'checked' ? 'Completed' : 'Pending'}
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
          {record.teacherAvatar ? (
            <Avatar src={record.teacherAvatar} size={50} />
          ) : (
            <div className="w-[50px] h-[50px] rounded-full bg-[#EAF7EE] flex items-center justify-center text-[22px] font-medium">
              {record?.teacherName?.charAt(0).toUpperCase()}
            </div>
          )}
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
      render: (_: any, record: QuizRecord) => (
        record.type === 'checked' ? (
          <div className="flex flex-col gap-1 max-w-[140px]">
            <span className="text-[14px] leading-[100%] font-semibold text-[#000000]">
              {record.scoreObtained}
              /
              {record.scoreTotal}
            </span>
            <span className="text-[#000000] text-[12px] leading-[16px] font-normal">
              {record.scorePercent}
              %
            </span>
            <Progress
              percent={record.scorePercent}
              showInfo={false}
              strokeColor="#0F9D6C"
              trailColor="#E8E8E8"
              size="small"
            />
          </div>
        ) : (
          <span className="text-[#999999] text-[12px] leading-[16px] font-normal">
            Awaiting review
          </span>
        )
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
        record.type === 'pending' ? (
          <Button
            className="!bg-[#FF6633] hover:!bg-[#FF6633] !text-white !text-[12px] !font-medium"
            onClick={() => router.push(`/quiz-check/quiz?id=${record.id}`)}
            disabled={loginUserRole !== 'TEACHER'}
          >
            Check
          </Button>
        ) : (
          <Button
            icon={<EyeOutlined />}
            className="!text-[#34C759] !border-[#34C759] !rounded-[8px] !flex !items-center !gap-1"
            onClick={() => router.push(
                `/quizzes/view-quiz?id=${record.id}&title=${record.lesson}&attemptId=${record.id}`,
              )}
          >
            View Result
          </Button>
        )
      ),
    },
  ];

  const tableData: QuizRecord[] = data?.pages?.map((card: any) => {
      const attempt = getAttemptData(card);

      const scoreTotal = Number(card?.totalMarks ?? 0);
      const scoreObtained = Number(card?.totalObtainedMarks ?? 0);
      const scorePercent = scoreTotal > 0 ? Math.round((scoreObtained / scoreTotal) * 100) : 0;

      const ratings = attempt?.Teacher?.User?.ReceivedRatings ?? [];
      const ratingAnswers = ratings?.flatMap((rating: any) => rating?.RatingAnswers ?? []);
      const teacherRating = ratingAnswers?.length > 0
          ? ratingAnswers.reduce((sum: number, answer: any) => sum + Number(answer?.value ?? 0), 0)
            / ratingAnswers.length
          : 0;

      // Time taken from startedAt/endedAt; falls back to '--:--' when either
      // is missing (e.g. an attempt that hasn't been started/finished yet).
      let timeTaken = '--:--';
      if (attempt?.startedAt && attempt?.endedAt) {
        const totalSeconds = dayjs(attempt.endedAt).diff(dayjs(attempt.startedAt), 'second');
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        timeTaken = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      }

      return {
        // For pending items, id must be the quizAttempt id (quizAttemptId on
        // the CheckQuizRequest) since that's what the check-quiz page needs.
        id: card?.type === 'pending' ? card?.quizAttemptId : card?.id,
        key: `${card?.type}-${card?.id}`,
        type: card?.type,
        lesson: attempt?.LessonAttempt?.Lesson?.title ?? '-',
        quizTitle: attempt?.Quiz?.title ?? '-',
        questionCount: attempt?.AnswerAttempts?.length ?? 0,
        teacherName:
          `${attempt?.Teacher?.firstName ?? ''} ${attempt?.Teacher?.lastName ?? ''}`?.trim() || '-',
        teacherAvatar:
          attempt?.Teacher?.User?.File?.url
          && `${process.env.NEXT_PUBLIC_BACKEND_URL}/${attempt?.Teacher?.User?.File?.url}`,
        teacherRating: Number(teacherRating?.toFixed(1)),
        teacherReviews: ratings?.length,
        scoreObtained,
        scoreTotal,
        scorePercent,
        timeTaken,
        dateAttended: card?.updatedAt ? dayjs(card?.updatedAt)?.format('DD MMM YYYY') : '-',
        dateAttendedRelative: card?.updatedAt ? dayjs(card?.updatedAt)?.fromNow() : '-',
      };
    }) ?? [];

  const count: any = data?.pageParams;

  return (
    <Spin spinning={isLoading || isRefetching}>
      <Table
        columns={columns}
        dataSource={tableData}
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

export default AllQuizzes;
