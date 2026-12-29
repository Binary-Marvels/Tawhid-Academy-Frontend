"use client";

import React, { useState } from "react";
import {
  Table,
  message,
  Spin,
  Image,
  Breakpoint,
} from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { useRouter } from "next/router";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { useInfiniteQuery } from "react-query";
import { AxiosError } from "axios";
import { getAlreadyCheckQuizRequests } from "../../../services/quiz";
import { ErrorResponse } from "../../Users/UserTable.interface";

dayjs.extend(relativeTime);

interface CheckQuizProps {
  lessonId: number | null;
  studentId: number | null;
  teacherId: number | null;
  startDate: any;
  endDate: any;
  width?: number;
}

function CheckQuiz({
  lessonId,
  studentId,
  teacherId,
  startDate,
  endDate,
  width = 1200,
}: CheckQuizProps) {
  const router = useRouter();
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    ["already-check-requests", skip, pageSize, lessonId, studentId, startDate, endDate, teacherId],
    () => getAlreadyCheckQuizRequests({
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
      enabled: userRole !== 'STUDENT' || Boolean(studentId),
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

  const count: any = data?.pageParams;
  const topOffset = width <= 900 ? 440 : 350;
  const scrollY = `calc(100vh - ${topOffset + 80}px)`;

  const columns = [
    {
      title: <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">Student Name</span>,
      dataIndex: "name",
      key: "name",
      width: 220,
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
              {record.name?.charAt(0).toUpperCase() || "?"}
            </div>
          )}
          <span className="text-[16px] leading-[18px] font-medium text-[#575759] truncate">
            {record.name}
          </span>
        </div>
      ),
      responsive: ["xs", "sm", "md", "lg", "xl", "xxl"] as Breakpoint[],
    },
    {
      title: <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">Teacher Name</span>,
      dataIndex: "teacherName",
      key: "teacherName",
      width: 180,
      ellipsis: true,
      responsive: ["md"] as Breakpoint[],
      render: (text: string) => (
        <span className="text-[16px] leading-[18px] font-medium text-[#575759]">{text}</span>
      ),
    },
    {
      title: <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">Quiz</span>,
      dataIndex: "lesson",
      key: "lesson",
      width: 260,
      ellipsis: true,
      render: (text: string) => (
        <span className="text-[16px] leading-[18px] font-medium text-[#575759]" title={text}>
          {text}
        </span>
      ),
    },
    {
      title: <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">Marks</span>,
      dataIndex: "marks",
      key: "marks",
      width: 100,
      render: (text: any, record: any) => (
        <span className="text-[16px] leading-[18px] font-medium text-[#575759] whitespace-nowrap">
          {record.obtainedMarks}
          {' '}
          /
          {record.totalMarks}
        </span>
      ),
    },
    {
      title: <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">Time</span>,
      dataIndex: "time",
      key: "time",
      width: 130,
      responsive: ["md"] as Breakpoint[],
      render: (text: string) => (
        <span className="text-[16px] leading-[18px] font-medium text-[#575759]">{text}</span>
      ),
    },
    {
      title: <span className="text-[12px] !leading-[20px] !font-bold !text-text_black_70">View</span>,
      dataIndex: "view",
      key: "view",
      width: 70,
      render: (_: any, record: any) => (
        <EyeOutlined
          className="text-[16px] leading-[18px] font-medium text-[#575759] cursor-pointer"
          onClick={() => router.push(
              `/quizzes/view-quiz?id=${record.id}&name=${record.lesson}&title=${record.lesson}&attemptId=${record.id}`,
            )}
        />
      ),
    },
  ];

  const tableData = data?.pages?.map((card: any) => ({
    key: card.id,
    id: card.id,
    name: `${card.Student?.firstName} ${card.Student?.lastName}`,
    lesson: card.Quiz?.title,
    time: dayjs(card.createdAt)?.fromNow(),
    status: card.status,
    picture: card.Student?.User?.File?.url,
    totalMarks: card.totalMarks,
    obtainedMarks: card.totalObtainedMarks,
    teacherName: `${card.Teacher?.firstName} ${card.Teacher?.lastName}`,
  }));

  return (
    <Spin spinning={isLoading || isRefetching}>
      <Table
        columns={columns}
        dataSource={tableData}
        pagination={{
          current: currentPage,
          pageSize,
          total: count,
          showSizeChanger: true,
          showTotal: (total) => `${total} items`,
          onChange: handlePagination,
        }}
        scroll={{ x: 960, y: scrollY }}
        locale={{ emptyText: "No Quiz" }}
      />
    </Spin>
  );
}
CheckQuiz.defaultProps = {
  width: 1200,
};

export default CheckQuiz;
