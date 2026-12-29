import {
 Avatar, Button, Col, Grid, Image, Row, Tag,
} from 'antd';
import React, { useMemo } from 'react';
import { useRouter } from 'next/router';

const { useBreakpoint } = Grid;

function LessonStudentListCard({ student }: { student: any }) {
  const router = useRouter();
  const screens = useBreakpoint();
  const colors = ['#FF6633', '#F79029', '#AC39D4', '#ED66AF', '#45A6CC'];

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const randomColor = useMemo(() => colors[Math.floor(Math.random() * colors.length)], []);

  return (
    <Row
      key={student?.id}
      gutter={[8, 8]}
      className="items-center rounded-[3px] p-[10px] border-solid border-[#8E8E93] border-[1px] text-[14px] mb-2"
    >
      {/* Student Name */}
      <Col xxl={8} xl={8} lg={8} md={8} sm={8} xs={18}>
        <div className="flex items-center gap-2">
          {student?.student?.avatar?.url ? (
            <Image
              height={35}
              width={35}
              preview={false}
              className="rounded-full"
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${student?.student?.avatar?.url}`}
            />
          ) : (
            <Avatar size={35} style={{ backgroundColor: randomColor }}>
              {student?.student?.firstName?.charAt(0)}
            </Avatar>
          )}
          <span className="text-[16px] font-[500] leading-[18px] text-[#575759]">
            {student?.student?.firstName}
            {' '}
            {student?.student?.lastName}
          </span>
        </div>
      </Col>

      {/* Quiz Result */}
      <Col xxl={4} xl={4} lg={4} md={4} sm={4} xs={6}>
        <div className="text-[16px] font-[500] leading-[18px] text-[#575759] text-center">
          {student?.obtainedMarks !== null ? student?.obtainedMarks : '0'}
          {' '}
          /
          {student?.totalMarks}
        </div>
      </Col>

      {/* Quiz Tag */}
      <Col xxl={6} xl={6} lg={6} md={6} sm={6} xs={12}>
        <div
          className={`flex ${
            !screens.xs ? 'justify-center' : 'justify-start'
          } items-center h-full w-full`}
        >
          {student?.quizTitle ? (
            <Tag
              style={{
                backgroundColor: randomColor,
                // backgroundColor: 'orange',
                color: '#fff',
                border: 'none',
              }}
              className={`px-3 py-1 h-[27px] max-w-[120px] truncate text-[12px] font-[500] rounded-[4.5px] !bg-${[
                student?.avatarColor,
              ]} !border-none !text-white`}
            >
              {student?.quizTitle}
            </Tag>
          ) : (
            '-'
          )}
        </div>
      </Col>

      {/* Action Button */}
      <Col xxl={6} xl={6} lg={6} md={6} sm={6} xs={12}>
        <div
          className={`flex ${
            !screens.xs ? 'justify-center' : 'justify-end'
          } items-center h-full w-full`}
        >
          <Button
            type="primary"
            onClick={() => (student?.status !== 'RESULT_ANNOUNCED'
                ? router.push(`/quiz-check/quiz?id=${student?.attemptId}`)
                : undefined)}
            className={`bg-primary_color h-[27px] !border-none min-w-[128px] !outline-none text-[12px] bordern font-[500] rounded-[4.5px] text-white ${
              student?.status === 'RESULT_ANNOUNCED' && '!cursor-default'
            }`}
          >
            {student?.status === 'RESULT_ANNOUNCED' ? 'Completed' : 'Mark as Complete'}
          </Button>
        </div>
      </Col>
    </Row>
  );
}

export default LessonStudentListCard;
