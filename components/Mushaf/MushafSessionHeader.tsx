import React from 'react';
import { Avatar, Image, Progress } from 'antd';
import { FileFilled, StarFilled } from '@ant-design/icons';
import { InfoField } from '../StudentDashboard/ProfileHeader';
import getTimezoneTitle from '../../utils/getTimezoneTitle';
import formatCountryName, { getCountryCode } from '../../utils/formatCountryName';
import useWindowSize from '../../hooks/windowDimensions';
import useMushafStore from '../../store/mushafStore';
import nameInitial from '../../utils/nameInitial';

function CourseInfoBox({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div
      className="h-[55px] tabletlg:h-[45px] w-full tabletminSm:w-auto flex items-center gap-[10px] px-[12px] py-[7px] rounded-[8px]"
      style={{ background: `${color}0D`, border: `0.7px solid ${color}80` }}
    >
      <span
        className="w-[35px] h-[35px] tabletlg:w-[30px] tabletlg:h-[30px] shrink-0 flex items-center justify-center rounded-[6px]"
        style={{ background: `${color}26`, border: `0.7px solid ${color}80` }}
      >
        <FileFilled className="text-[18px] tabletlg:text-[15px]" style={{ color }} />
      </span>
      <InfoField label={label} value={value} />
    </div>
  );
}

export default function MushafSessionHeader({
  student,
  slotData,
}: {
  student: any;
  slotData: any;
}) {
  const { width } = useWindowSize();
  const surahName = useMushafStore((state) => state.surahName);
  const gender: string | undefined = student?.Student?.gender;
  const genderLabel = gender ? `${gender.charAt(0)}${gender.slice(1).toLowerCase()}` : '--';
  const verseCount = slotData?.slot?.MushafProgress?._count;
  const progress = verseCount?.TotalVerses
    ? Number((((verseCount.CompletedVerses ?? 0) / verseCount.TotalVerses) * 100).toFixed(1))
    : 0;
  // the student's mushaf teacher, with their average rating (from the session api)
  const assignedTeacher: { name: string; averageRating: number; totalRatings: number } | null = (
    slotData?.slot?.assignedTeacher ?? null
  );
  const courseImage = slotData?.slot?.courseProgress?.imageUrl
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${slotData?.slot?.courseProgress?.imageUrl}`
    : '/assets/images/dummy.jpg';

  return (
    <>
      {/* Page title */}
      <div className="w-full min-h-[38px] flex items-center px-[10px] pb-[10px]">
        <h1 className="mb-3 text-[26px] mobilelg:text-[20px] leading-[18px] font-medium text-black">
          Teacher Session
        </h1>
      </div>

      <div className="w-full bg-white rounded-[10px] px-[17px] py-[10px] flex flex-col justify-center gap-[10px] border-[1px] border-solid border-[rgba(142,142,147,0.2)] shadow-[0px_0px_6px_rgba(0,0,0,0.1)]">
        <div className="flex flex-col tabletminSm:flex-row tabletminSm:items-center gap-[10px] w-full">
          {student?.File?.url ? (
            <Avatar
              size={width >= 650 ? 80 : 60}
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${student?.File?.url}`}
              className="shrink-0 self-start tabletminSm:self-auto"
              style={{ border: '2px solid #FFFFFF' }}
            />
          ) : (
            <div className="h-[80px] w-[80px] mobilelg:h-[60px] mobilelg:w-[60px] shrink-0 bg-primary_color rounded-full flex justify-center items-center text-[28px] mobilelg:text-[20px] font-bold text-white">
              {nameInitial(
                student?.Student?.firstName,
                student?.Student?.lastName,
                student?.username,
              )}
            </div>
          )}

          <div className="flex flex-col gap-[10px] flex-1 min-w-0">
            <span className="font-medium text-[16px] mobilelg:text-[14px] leading-[16px] mobilelg:leading-[14px] text-black">
              {student?.Student?.firstName}
              {' '}
              {student?.Student?.lastName}
            </span>

            <div className="flex gap-4 w-full justify-between items-start lgDesktopMin:items-center flex-col lgDesktopMin:flex-row">
              {/* Student details */}
              <div className="flex flex-col tabletminSm:flex-row tabletminSm:items-center tabletminSm:gap-[30px] tabletminSm:flex-wrap gap-y-[10px] w-full lgDesktopMin:w-auto">
                <InfoField label="Gender" value={genderLabel} />
                <InfoField label="Age" value={student?.Student?.age ?? '--'} />
                <InfoField
                  label="Country"
                  value={formatCountryName(student?.Student?.country)}
                  countryCode={getCountryCode(student?.Student?.country)}
                />
                <InfoField label="Timezone" value={getTimezoneTitle(student?.Student?.timezone)} />

                {/* Assigned teacher */}
                <div className="flex flex-col gap-[7px]">
                  <span className="text-[14px] leading-[12px] mobilelg:text-[12px] mobilelg:leading-[10px] font-normal text-[#8E8E93]">
                    Assigned Teacher
                  </span>
                  <span className="w-fit h-[23px] flex items-center px-[6px] rounded-[5px] border-[1px] border-solid border-[#F79029] bg-[rgba(247,144,41,0.15)] opacity-80 text-[16px] leading-[16px] mobilelg:text-[14px] mobilelg:leading-[14px] font-medium text-[#F79029]">
                    {assignedTeacher?.name || '--'}
                  </span>
                  <span className="flex items-center gap-[3px] text-[14px] leading-[14px] mobilelg:text-[12px] mobilelg:leading-[12px] font-normal text-[#202224]">
                    <StarFilled className="text-[15px] mobilelg:text-[12px] text-[#FBB540]" />
                    {assignedTeacher?.totalRatings
                      ? `${assignedTeacher.averageRating} (${assignedTeacher.totalRatings} Reviews)`
                      : 'No reviews yet'}
                  </span>
                </div>
              </div>

              {/* Subject, course and progress */}
              <div className="flex justify-start lgDesktopMin:justify-end flex-col tabletminSm:flex-row tabletminSm:items-center tabletminSm:flex-wrap gap-x-[9px] gap-y-[10px] w-full lgDesktopMin:w-auto">
                <CourseInfoBox
                  label="Subject Name"
                  // value={slotData?.slot?.Course?.Subject?.title || '--'}
                  value="Mushaf"
                  color="#FFA727"
                />
                <CourseInfoBox
                  label="Course Name"
                  // value={slotData?.slot?.Course?.title || '--'}
                  value={surahName || '--'}
                  color="#13B23B"
                />

                <div className="h-[55px] tabletlg:h-[45px] w-full tabletminSm:w-auto flex items-center px-[16px] py-[6px] mobilelg:px-[10px] bg-white rounded-[8px] border-[1px] border-solid border-[#E2E8F0]">
                  <span className="shrink-0">
                    <Image
                      src={courseImage}
                      alt="course"
                      preview={false}
                      width={48}
                      height={36}
                      className="rounded-[4px] object-cover"
                    />
                  </span>
                  <div className="flex-1 tabletminSm:flex-none tabletminSm:w-[142px] min-w-0 pl-[12px] flex flex-col">
                    <div className="flex items-center justify-between pb-[4px]">
                      <span className="text-[14px] leading-[12px] mobilelg:text-[12px] font-normal text-[#8E8E93]">
                        Progress:
                      </span>
                      <span className="text-[15px] leading-[16px] mobilelg:text-[14px] font-medium text-[#F1AB16]">
                        {`${progress}%`}
                      </span>
                    </div>
                    <Progress
                      percent={progress}
                      showInfo={false}
                      strokeColor="#F1AB16"
                      trailColor="#F1F5F9"
                      size={['100%', 8]}
                      className="!m-0"
                    />
                  </div>
                  <span className="ml-[25px] mobilelg:ml-[12px] shrink-0 px-[12px] py-[6px] mobilelg:px-[8px] rounded-[5px] border-[1px] border-solid border-[#13B23B] bg-[#FEF8E9] text-[14px] leading-[12px] mobilelg:text-[12px] font-normal text-[#13B23B] whitespace-nowrap">
                    In progress
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
