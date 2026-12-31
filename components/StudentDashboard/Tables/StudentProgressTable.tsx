/* eslint-disable no-nested-ternary */
/* eslint-disable max-len */
// StudentProgressTable.tsx
import React from 'react';
import {
 Button, Empty, Image, message, Progress, Table, Tooltip,
} from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import useStudentStore from '../../../store/studentStore';
import { getLoginUser } from '../../../utils/loginUser';
import { getStudentLessonDetails } from '../../../services/student.service';
import useStudentMushafEnrollment from '../../../hooks/useStudentMushafEnrollment';

const progressIcon = (status: string, percent: number) => {
  if (status === 'Skipped') {
    return (
      <Progress type="circle" size={25} percent={percent} format={() => ''} strokeColor="#F79029" />
    );
  }
  if (status === 'Completed') return <CheckCircleFilled className="text-[#1F9254] !text-[22px]" />;
  return (
    <Progress type="circle" size={25} percent={percent} format={() => ''} strokeColor="#F79029" />
  );
};

const columns = [
  {
    title: 'Title',
    dataIndex: 'title',
    width: 130,
    render: (title: string, record: any) => (
      <div className="truncate" title={title}>
        {`${record?.index}. ${title}`}
      </div>
    ),
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    width: 60,
    align: 'center' as const,
    render: (_: any, record: any) => {
      if (record?.isSkipped) {
        return (
          <div className="flex justify-center items-center">
            <Tooltip title="Skipped">
              <div className="w-[12px] h-[12px] !rounded-full aspect-square bg-[#483b3b]" />
            </Tooltip>
          </div>
        );
      }
      if (record?.isCompleted) {
        return (
          <div className="flex justify-center items-center">
            <Tooltip title="Completed">
              <div className="w-[12px] h-[12px] !rounded-full aspect-square bg-[#34C759]" />
            </Tooltip>
          </div>
        );
      }
      // if (record?.percent === 0) {
      //   return (
      //     <div className="flex justify-center items-center">
      //       <Tooltip title="Not Started">
      //         <div className="w-[12px] h-[12px] !rounded-full aspect-square bg-[#868686]" />
      //       </Tooltip>
      //     </div>
      //   );
      // }
      return (
        <div className="flex justify-center items-center">
          <Tooltip title="In Progress">
            <div className="w-[12px] h-[12px] !rounded-full aspect-square bg-[#F79029]" />
          </Tooltip>
        </div>
      );
    },
  },
  {
    title: 'Date Completed',
    dataIndex: 'date',
    key: 'date',
    width: 120,
    align: 'center' as const,
    render: (date: string) => <div className="flex justify-center">{date}</div>,
  },
  {
    title: 'Progress',
    dataIndex: 'status',
    key: 'progress',
    width: 85,
    align: 'center' as const,
    render: (status: string, data: any) => (
      <div className="flex justify-center">{progressIcon(status, data?.percent)}</div>
    ),
  },
];

function StudentProgressTable() {
  const router = useRouter();
  const { loginUserRole, loginUserData } = getLoginUser();
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);

  const studentId = loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId;

  const { data, isLoading } = useQuery(
    ['student-lessons-details', studentId],
    () => getStudentLessonDetails({
        studentId,
      }),
    {
      enabled: !!studentId,
      keepPreviousData: false,
      staleTime: 0,
      refetchOnWindowFocus: false,
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const lessonRows = (data?.lessons ?? []).map((progress: any) => {
    const percent = progress?.attempts[0]?.totalSlides > 0
      ? Math.round(
        (progress.attempts[0].completedSlides / progress.attempts[0].totalSlides) * 100,
      )
      : 0;

    let status = '';
    if (progress?.attempts[0]?.isSkipped) {
      status = 'Skipped';
    } else if (progress?.attempts[0]?.isCompleted) {
      status = 'Completed';
    }

    return {
      id: progress?.id,
      key: `lesson-${progress?.id}`,
      title: progress?.title,
      isSkipped: progress?.attempts[0]?.isSkipped,
      isCompleted: progress?.attempts[0]?.isCompleted,
      status,
      date: progress?.endDate ? dayjs(progress?.endDate).format('DD MMM YY') : '______',
      percent,
    };
  });

  // mushaf students: the surahs they have read (most recent first), after the lessons
  const { progress: mushafProgress } = useStudentMushafEnrollment(studentId);
  const surahRows = (mushafProgress?.recentProgress ?? []).map((surah: any) => {
    const isCompleted = Number(surah?.progress) >= 100;
    return {
      id: surah?.chapterId,
      key: `surah-${surah?.chapterId}`,
      title: `Surah ${surah?.name} (${surah?.completedAyahs}/${surah?.totalAyahs} Ayahs)`,
      isSkipped: false,
      isCompleted,
      status: isCompleted ? 'Completed' : '',
      // a surah is completed when its last ayah is read: its last read date
      date: isCompleted && surah?.lastReadAt ? dayjs(surah.lastReadAt).format('DD MMM YY') : '______',
      percent: Math.round(Number(surah?.progress) || 0),
    };
  });

  const rows = [...lessonRows, ...surahRows].map((row, index) => ({ ...row, index: index + 1 }));
  // full progress: the lessons' Progress tab, or the Mushaf tab when there are only surahs
  const fullProgressTab = !lessonRows.length && surahRows.length ? 'mushaf' : 'progress';

  return (
    <div
      style={{ border: '1px solid #8E8E9333' }}
      className="flex flex-col bg-white rounded-[10px] py-4 px-2 h-full"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Image src="/assets/icons/studentProgress.svg" preview={false} height={20} />
          <h3 className="text-[16px] leading-[16px] font-medium">Student Progress</h3>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex justify-start items-center gap-1 text-[#34C759] text-[12px] leading-[12px] font-normal whitespace-nowrap">
            <div className="w-[7px] h-[7px] !rounded-full aspect-square bg-[#34C759] mb-[2px]" />
            {' '}
            Completed
          </div>
          <div className="flex justify-start items-center gap-1 text-[#F79029] text-[12px] leading-[12px] font-normal whitespace-nowrap">
            <div className="w-[7px] h-[7px] !rounded-full aspect-square bg-[#F79029] mb-[2px]" />
            {' '}
            In Progress
          </div>
          {/* <div className="flex justify-start items-center gap-1 text-[#868686] text-[12px] leading-[12px] font-normal whitespace-nowrap">
            <div className="w-[7px] h-[7px] !rounded-full aspect-square bg-[#868686] mb-[2px]" />
            {' '}
            Not Started
          </div> */}
          {/* <div className="flex justify-start items-center gap-1 text-[#483b3b] text-[12px] leading-[12px] font-normal whitespace-nowrap">
            <div className="w-[7px] h-[7px] !rounded-full aspect-square bg-[#483b3b] mb-[2px]" />
            {' '}
            Skipped
          </div> */}
        </div>
      </div>

      {!rows.length ? (
        <div className="flex justify-center items-center py-10">
          <Empty description="No Student Progress found" />
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            dataSource={rows}
            pagination={false}
            size="small"
            tableLayout="fixed"
            scroll={{ x: 395 }}
            className="progress-table student-stats-tables"
            loading={isLoading}
          />
          <div className="flex justify-center mt-auto pt-3">
            <Button
              onClick={() => router.push(`?tab=${fullProgressTab}`)}
              style={{ border: '1px solid #86868633' }}
              className="bg-[#F9F8F8] text-[#F1AB16] text-[12px] leading-[16px] font-medium rounded-[5px]"
            >
              View Full Progress
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default StudentProgressTable;
