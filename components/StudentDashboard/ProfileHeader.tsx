/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-nested-ternary */
import React, { useMemo } from 'react';
import {
 Avatar, Image, message, Tooltip,
} from 'antd';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import { getEnrllementByUserId, getUserMe } from '../../services/viewProfile';
import getTimezoneTitle from '../../utils/getTimezoneTitle ';
import formatCountryName, { getCountryCode } from '../../utils/formatCountryName';
import useWindowSize from '../../hooks/windowDimensions';
import useStudentStore from '../../store/studentStore';
import { getLoginUser } from '../../utils/loginUser';
import nameInitial from '../../utils/nameInitial';

function Badge({ teacherName, teacherId }: { teacherName: string; teacherId: string }) {
  const { loginUserRole } = getLoginUser();
  const router = useRouter();
  const colors = ['#FF6633', '#F79029', '#AC39D4', '#00D200', '#FFA727'];

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const randomColor = useMemo(() => colors[Math.floor(Math.random() * colors.length)], []);
  const backgroundColor = `${randomColor}1A`;
  return (
    <div
      className={`inline-flex flex-row items-center gap-[4px] rounded-[4.5px] px-[15px] h-[25px] !border !border-[${randomColor}] ${loginUserRole !== 'TEACHER' && 'cursor-pointer'}`}
      style={{ background: backgroundColor, border: `1px solid ${randomColor}` }}
      onClick={() => {
        if (loginUserRole !== 'TEACHER') {
          router.push(`/view-profile/teacher-profile?userId=${teacherId}`);
        }
      }}
    >
      <Tooltip title={teacherName}>
        <span
          className="font-roboto font-normal text-[12px] truncate max-w-[120px]"
          style={{ lineHeight: 1, color: randomColor }}
        >
          {teacherName}
        </span>
      </Tooltip>
    </div>
  );
}

export function InfoField({
  label,
  value,
  enrolledTeachers,
  countryCode,
}: {
  label: string;
  value?: string;
  enrolledTeachers?: any[];
  countryCode?: string;
}) {
  let uniqueTeachers = [];
  if (enrolledTeachers?.length) {
    uniqueTeachers = Array.from(
      new Map(enrolledTeachers?.map((item) => [item?.Teacher?.id, item])).values(),
    );
  }

  return (
    <div className="flex flex-col gap-[7px] maxTabletlg:max-w-[180px]">
      <span className="font-roboto font-normal text-[12px] leading-[12px] mobilelg:text-[10px] mobilelg:leading-[10px] text-[#8E8E93] line-clamp-1">
        {label}
      </span>

      {value ? (
        <span className="font-roboto font-medium text-[14px] leading-[16px] mobilelg:text-[12px] mobilelg:leading-[14px] text-black opacity-80 line-clamp-1">
          {countryCode && (
            <span
              className={`fi fi-${countryCode}`}
              style={{
                width: '18px',
                height: '13px',
                marginRight: '5px',
              }}
            />
          )}
          {value}
        </span>
      ) : (
        ''
      )}

      {uniqueTeachers && uniqueTeachers?.length ? (
        <div className="flex gap-2 flex-row tablet:flex-col tablet:flex-wrap">
          {uniqueTeachers?.map((teacher) => (
            <Badge
              teacherName={`${teacher?.Teacher?.firstName} ${teacher?.Teacher?.lastName}`}
              teacherId={teacher?.Teacher?.userId}
            />
          ))}
        </div>
      ) : (
        ''
      )}
    </div>
  );
}

export default function ProfileHeader() {
  const { width } = useWindowSize();
  const { loginUserRole } = getLoginUser();
  const studentPoints = useStudentStore((state: any) => state.studentPoints);
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const { data } = useQuery(['getMe'], () => getUserMe(), {
    enabled: loginUserRole === 'STUDENT',
  });

  const studentId = loginUserRole === 'STUDENT' ? data?.id : selectedStudentId;

  const { data: getDataStudent } = useQuery(
    ['get-enrollement-by-user-id', studentId],
    () => getEnrllementByUserId({
        userId: studentId,
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!studentId,
    },
  );

  const user = getDataStudent?.user;

  const courseCount = user?.Student?.CourseEnrollment.filter(
    (enrollment: any) => enrollment.Course !== null,
  ).length;

  return (
    <div
      className="w-full bg-white rounded-[10px] px-[17px] py-[10px] flex flex-col justify-center gap-[10px] shadow-sm"
      style={{ border: '1px solid #8E8E9333' }}
    >
      <div className="flex flex-col tabletminSm:flex-row tabletminSm:items-center gap-[10px] w-full">
        {user?.File?.url ? (
          <Avatar
            size={width >= 650 ? 80 : 60}
            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${user?.File?.url}`}
            className="shrink-0 self-start tabletminSm:self-auto"
            style={{ border: '2px solid #FFFFFF' }}
          >
            {/* shown if the photo fails to load */}
            {nameInitial(user?.Student?.firstName, user?.Student?.lastName, user?.username)}
          </Avatar>
        ) : (
          <div className="h-[80px] w-[80px] mobilelg:h-[60px] mobilelg:w-[60px] bg-primary_color rounded-full flex justify-center items-center text-[26px] mobilelg:text-[18px] font-bold text-white">
            {/* names can be stored with leading (non-breaking) spaces: skip them */}
            {nameInitial(user?.Student?.firstName, user?.Student?.lastName, user?.username)}
          </div>
        )}

        <div className="flex flex-col gap-[10px] flex-1 min-w-0">
          <span className="font-roboto font-medium text-[14px] mobilelg:text-[12px] leading-[16px] mobilelg:leading-[14px] text-black">
            {user?.Student?.firstName}
            {' '}
            {user?.Student?.lastName}
          </span>

          <div className="flex gap-4 w-full justify-between items-center flex-col lgDesktopMin:flex-row">
            <div className="flex flex-col tabletminSm:flex-row tabletminSm:items-center tabletminSm:gap-[30px] tabletminSm:flex-wrap gap-y-[10px] w-full">
              <InfoField
                label="Gender"
                value={
                  user?.Student?.gender
                    ? user?.Student?.gender?.charAt(0)
                      + user?.Student?.gender?.slice(1)?.toLowerCase()
                    : '--'
                }
              />
              <InfoField label="Age" value={user?.Student?.age ?? '--'} />
              <InfoField
                label="Country"
                value={formatCountryName(user?.Student?.country)}
                countryCode={getCountryCode(user?.Student?.country)}
              />
              <InfoField label="Timezone" value={getTimezoneTitle(user?.Student?.timezone)} />
              <InfoField
                label="Assigned Teachers"
                enrolledTeachers={user?.Student?.CourseEnrollment}
              />
            </div>

            <div className="flex justify-start lgDesktopMin:justify-end flex-col tabletminSm:flex-row tabletminSm:items-center tabletminSm:flex-wrap gap-x-[9px] gap-y-[10px] w-full">
              <div
                className="inline-flex flex-row items-center gap-[4px] rounded-[4.5px] py-[7px] px-[15px] h-[55px] tabletlg:h-[45px] w-full max-w-[150px]"
                style={{ background: '#FFA7270D', border: '1px solid #8686861A' }}
              >
                <Image
                  src="/assets/icons/pointIcon.svg"
                  alt="points"
                  width={23}
                  height={23}
                  preview={false}
                  style={{ display: 'flex', alignItems: 'center' }}
                />
                <span
                  className="font-roboto font-normal text-[16px] tabletlg:text-[14px] leading-[16px] tabletlg:leading-[14px] text-[#FFA727]"
                  style={{ lineHeight: 1 }}
                >
                  Points
                </span>
                <span
                  className="font-roboto font-medium text-[16px] tabletlg:text-[14px] leading-[16px] tabletlg:leading-[14px] text-[#FFA727]"
                  style={{ lineHeight: 1 }}
                >
                  {studentPoints}
                </span>
              </div>

              <div
                className="inline-flex flex-row items-center gap-[4px] rounded-[4.5px] py-[7px] px-[15px] h-[55px] tabletlg:h-[45px] w-full max-w-[150px]"
                style={{ background: '#13B23B0D', border: '1px solid #8686861A' }}
              >
                <Image
                  src="/assets/icons/lmsGreen.svg"
                  alt="courses"
                  width={25}
                  height={18}
                  preview={false}
                  style={{ display: 'flex', alignItems: 'center' }}
                />
                <span
                  className="font-roboto font-medium text-[22px] tabletlg:text-[18px] leading-[22px] tabletlg:leading-[18px] text-[#13B23B]"
                  style={{ lineHeight: 1 }}
                >
                  {courseCount ?? 0}
                </span>
                <span
                  className="font-roboto font-normal text-[16px] tabletlg:text-[14px] leading-[16px] tabletlg:leading-[14px] text-[#13B23B]"
                  style={{ lineHeight: 1 }}
                >
                  Courses
                </span>
              </div>

              <div
                className="inline-flex flex-row items-center gap-[4px] rounded-[4.5px] py-[7px] px-[15px] h-[55px] tabletlg:h-[45px] w-full max-w-[150px]"
                style={{ background: '#007AFF0D', border: '1px solid #8686861A' }}
              >
                <Image
                  src="/assets/icons/certificateIcon.svg"
                  alt="certificate"
                  width={20}
                  height={24}
                  preview={false}
                  style={{ display: 'flex', alignItems: 'center' }}
                />
                <span
                  className="font-roboto font-medium text-[22px] tabletlg:text-[18px] leading-[22px] tabletlg:leading-[18px] text-[#007AFF]"
                  style={{ lineHeight: 1 }}
                >
                  {user?.Student?.Certificates?.length ?? 0}
                </span>
                <span
                  className="font-roboto font-normal text-[16px] tabletlg:text-[14px] leading-[16px] tabletlg:leading-[14px] text-[#007AFF]"
                  style={{ lineHeight: 1 }}
                >
                  Certificate
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

InfoField.defaultProps = {
  value: null,
  enrolledTeachers: null,
  countryCode: null,
};
