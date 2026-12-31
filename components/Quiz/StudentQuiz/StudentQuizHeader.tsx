/* eslint-disable max-len */
import React, { useEffect } from 'react';
import { DatePicker, Image, message } from 'antd';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import TeacherSelect from '../../Shared/TeacherSelect/TeacherSelect';
import useQuizStore from '../../../store/quizStore';
import StudentSelect from '../../StudentDashboard/StudentSelect';
import LessonSelect from './LessonSelect';
import { getLoginUser } from '../../../utils/loginUser';
import useStudentStore from '../../../store/studentStore';
import { getQuizHeader } from '../../../services/quiz';

const { RangePicker } = DatePicker;

function StudentQuizHeader() {
  const router = useRouter();
  const { tId, tName }: any = router.query;
  const { loginUserRole, loginUserData } = getLoginUser();
  const activeTab = useQuizStore((state: any) => state.quizTab);
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const selectedTeacherId = useQuizStore((state: any) => state.selectedTeacherId);
  const setSelectedTeacherId = useQuizStore((state: any) => state.setSelectedTeacherId);
  const selectedTeacherName = useQuizStore((state: any) => state.selectedTeacherName);
  const setSelectedTeacherName = useQuizStore((state: any) => state.setSelectedTeacherName);
  const lessonId = useQuizStore((state: any) => state.lessonId);
  const setLessonId = useQuizStore((state: any) => state.setLessonId);
  const quizStatStartDate = useQuizStore((state: any) => state.quizStatStartDate);
  const setQuizStatStartDate = useQuizStore((state: any) => state.setQuizStatStartDate);
  const quizStatEndDate = useQuizStore((state: any) => state.quizStatEndDate);
  const setQuizStatEndDate = useQuizStore((state: any) => state.setQuizStatEndDate);

  const studentId = loginUserRole !== 'STUDENT' ? selectedStudentId : loginUserData?.id;

  const { data } = useQuery(
    [
      'quiz-header-data',
      studentId,
      selectedTeacherId,
      lessonId,
      activeTab,
      quizStatStartDate,
      quizStatEndDate,
    ],
    () => getQuizHeader({
        studentId,
        teacherId: selectedTeacherId,
        lessonId,
        status: activeTab,
        startDate: quizStatStartDate,
        endDate: quizStatEndDate,
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  useEffect(() => {
    if (tId && tName) {
      setSelectedTeacherId(tId);
      setSelectedTeacherName(tName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tId, tName]);

  const statsCards = [
    {
      id: 1,
      title: 'Total Quizzes',
      value: data?.totalQuizzes ?? 0,
      description: 'All time quizzes attempted',
      imageUrl: '/assets/icons/totalQuizzes.svg',
      iconBg: '#F1AB161A',
    },
    {
      id: 2,
      title: 'Average Score',
      value: `${data?.averageScore ?? 0}%`,
      description: 'Your average performance',
      imageUrl: '/assets/icons/averageScore.svg',
      iconBg: '#0175E01A',
    },
    {
      id: 3,
      title: 'Highest Score',
      value: `${data?.highestScore?.obtainedMarks ?? 0}/${data?.highestScore?.totalMarks ?? 0}`,
      description: data?.highestScore?.quizTitle,
      imageUrl: '/assets/icons/highestScore.svg',
      iconBg: '#01CE341A',
    },
    {
      id: 4,
      title: 'Total Time Spent',
      value: data?.totalTimeSpentFormatted ?? '-- --',
      description: 'Across all quizzes',
      imageUrl: '/assets/icons/totalTime.svg',
      iconBg: '#F790291A',
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex items-center justify-between gap-4 mb-2 maxTabletlg:flex-col maxTabletlg:items-stretch">
        <div className="shrink-0">
          <h2>Student Quizzes</h2>
        </div>
        <div className="flex items-center justify-end gap-2 w-auto maxTabletlg:grid maxTabletlg:grid-cols-2 maxTabletlg:w-full mobile:grid-cols-1">
          {loginUserRole !== 'STUDENT' && <StudentSelect isActive={false} isCloseable />}
          {loginUserRole !== 'TEACHER' && (
            <TeacherSelect
              autoSelectFirst={false}
              teacherName={selectedTeacherName}
              setTeacherName={setSelectedTeacherName}
              teacherId={selectedTeacherId}
              setTeacherId={setSelectedTeacherId}
              className="border-[#8E8E93] rounded-[10px] h-[30px] w-full"
            />
          )}
          <LessonSelect
            setLessonId={setLessonId}
            className="customSelect !border-[1px] !border-solid !border-[#8E8E93] rounded-[10px] h-[30px] !w-full"
          />
          <RangePicker
            defaultValue={[quizStatStartDate, quizStatEndDate]}
            format="DD-MM-YYYY"
            style={{
              width: '100%',
              height: 30,
              border: '1px solid #8E8E93',
              background: 'transparent',
              borderRadius: '10px',
            }}
            onChange={(e) => {
              setQuizStatStartDate(e && e[0]);
              setQuizStatEndDate(e && e[1]);
            }}
            suffixIcon={false}
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 w-full maxTabletlg:grid-cols-2 mobile:!grid-cols-1 mobile:gap-3">
        {statsCards.map((card) => (
          <div
            key={card?.id}
            className=" flex justify-between items-center gap-3 min-w-0 border border-solid border-[#86868633] shadow-md rounded-[16px] px-5 py-4 mobilesm:px-3 mobilesm:py-3 w-full overflow-hidden"
          >
            <div className="flex flex-col justify-start items-start gap-1 min-w-0 flex-1">
              <h4 className="text-[#5C5E64] leading-[16px] text-[16px] font-medium m-0 truncate w-full">
                {card?.title}
              </h4>
              <h2 className="text-[#000000] leading-[27px] text-[30px] font-medium m-0 truncate w-full">
                {card?.value}
              </h2>
              <h4 className="text-[#5C5E64] leading-[16px] text-[13px] font-medium m-0 truncate w-full">
                {card?.description}
              </h4>
            </div>
            <div
              className="flex items-center justify-center rounded-full shrink-0"
              style={{ backgroundColor: card?.iconBg, width: 48, height: 48 }}
            >
              <Image
                src={card?.imageUrl}
                alt={card?.title}
                preview={false}
                width={22}
                height={22}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StudentQuizHeader;
