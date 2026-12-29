/* eslint-disable react/no-array-index-key */
import React, { useEffect } from 'react';
import { Empty, Image, Spin } from 'antd';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import moment from 'moment-timezone';
import { getUpcomingSlotsTeacher } from '../../../services/teacherProfile';
import { useStore } from '../../../store/store';
import getTimezoneTitle from '../../../utils/getTimezoneTitle';
import formatCountryName from '../../../utils/formatCountryName';
import StartSessionBtn from '../../Graphs/UpcomingSessionGraph/StartSessionBtn';
import nameInitial from '../../../utils/nameInitial';

export default function StudentDetailsCard() {
  const router = useRouter();
  const { id } = router.query;
  const currentSlotId = Number(id);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const setHasNextSession = useStore((state: any) => state.setHasNextSession);
  const setNextSessionApiData = useStore((state: any) => state.setNextSessionApiData);
  const userData = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(userData);
  const userId = parsedDataUser?.User?.id;
  const { data, isLoading } = useQuery(
    ['next-session', userId, selectedTimezone],
    () => getUpcomingSlotsTeacher({
        teacherId: userId,
        timezone: selectedTimezone,
      }),
    {
      enabled: !!userId && !!selectedTimezone,
    },
  );
  // 1. Sort upcoming slots by slotStartTime (just in case the API isn't already sorted)
  // eslint-disable-next-line max-len
  const sortedSlots = [...(data?.upcomingSlots || [])]?.sort((a, b) => moment(a?.slotStartTime)?.diff(moment(b?.slotStartTime)));

  // 2. Find index of the current slot
  const currentIndex = sortedSlots?.findIndex((slot) => slot?.slotId === currentSlotId);

  // 3. Get the next slot (if any)
  const nextSlot = currentIndex !== -1 && currentIndex + 1 < sortedSlots?.length
      ? sortedSlots[currentIndex + 1]
      : null;
  useEffect(() => {
    const isValidNextSession = !!(nextSlot && nextSlot?.Lesson?.id);
    setHasNextSession(isValidNextSession);

    if (nextSlot) {
      setNextSessionApiData({
        slotId: nextSlot?.slotId ?? null,
        addDate: moment(nextSlot?.addDate)?.toISOString() ?? null,
        addTimeStart: nextSlot?.slotStartTime ?? null,
        addTimeEnd: nextSlot?.slotEndTime ?? null,
        users: nextSlot?.users?.map((u: any) => ({ id: u?.id, role: u?.role })) ?? [],
        slotType: nextSlot?.slot ?? null,
        slotStatus: nextSlot?.status ?? null,
        timezone: nextSlot?.timezone ?? null,
        lessonId: nextSlot?.Lesson?.id ?? null,
        courseId: nextSlot?.courses?.id ?? null,
      });
    } else {
      setNextSessionApiData(null);
    }
  }, [nextSlot, setHasNextSession, setNextSessionApiData]);

  const cardData = [
    {
      icon: '/assets/icons/subject_2.svg',
      label: 'Subject Name',
      width: 14,
      height: 16,
      value: nextSlot?.CourseEnrollment?.Course?.Subject?.title || '---',
    },
    {
      icon: '/assets/icons/courseNew.svg',
      label: 'Course Name',
      width: 20,
      height: 18,
      value: nextSlot?.CourseEnrollment?.Course?.title || '---',
    },
    {
      icon: '/assets/icons/unitOrange.svg',
      label: 'Unit Name',
      width: 15,
      height: 19,
      value: nextSlot?.Unit?.title || '---',
    },
    {
      icon: '/assets/icons/lessonBlue.svg',
      width: 18,
      height: 16,
      label: 'Lesson Name',
      value: nextSlot?.Lesson?.title || '---',
    },
    {
      icon: '/assets/icons/quizOrange.svg',
      width: 20,
      height: 18,
      label: 'Previous Quiz Result',
      value: `${nextSlot?.LastQuiz?.obtainedMarks || 0} / ${
        nextSlot?.LastQuiz?.totalMarks || 0
      } Marks`,
    },
    {
      icon: '/assets/icons/sessionIcon.svg',
      width: 22,
      height: 20,
      label: 'Session',
      value: `${moment(nextSlot?.slotStartTime)?.format('hh:mm A')} - ${moment(
        nextSlot?.slotEndTime,
      )?.format('hh:mm A')}`,
    },
  ];

  if (isLoading) {
    return (
      <div className="h-[300px] w-full flex justify-center items-center">
        <Spin />
      </div>
    );
  }

  if (!nextSlot) {
    return (
      <div className="h-[311px] w-full flex justify-center items-center">
        <Empty description="No Next Session" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center flex-col bg-white py-[10px] px-[17px] rounded-[20px] gap-[10px] border-solid border-[1px] border-[#8E8E93]">
      <div className="w-full flex items-start minTabletlg:items-center gap-[10px]">
        {nextSlot?.StudentProfile?.File?.url ? (
          <Image
            width={80}
            height={80}
            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${nextSlot?.StudentProfile?.File?.url}`}
            preview={false}
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              objectFit: 'cover',
            }}
          />
        ) : (
          <div className="!h-[80px] !w-[80px] aspect-square bg-primary_color rounded-full !text-white !font-bold !text-[26px] flex justify-center items-center">
            {nameInitial(
              nextSlot?.StudentProfile?.Student?.firstName,
              nextSlot?.StudentProfile?.Student?.lastName,
            )}
          </div>
        )}
        <div className="w-full flex items-center flex-col gap-[10px] py-[10px]">
          <h2 className="font-[500] text-[15px] leading-[16px] w-full text-start">
            {' '}
            {nextSlot?.StudentProfile?.Student?.firstName}
            {' '}
            {nextSlot?.StudentProfile?.Student?.lastName}
          </h2>

          <div className="w-full flex items-center gap-[30px] flex-wrap">
            <div className="flex flex-col gap-[5px]">
              <span className="text-[#8E8E93] font-[400] text-[15px] leading-[12px]">Age:</span>
              <span className="font-[500] text-[14px] leading-[16px]">
                {nextSlot?.StudentProfile?.Student?.age ?? '--'}
              </span>
              {' '}
            </div>
            <div className="flex flex-col gap-[5px]">
              <span className="text-[#8E8E93] font-[400] text-[15px] leading-[12px]">
                Date of Enrollment:
              </span>
              <span className="font-[500] text-[14px] leading-[16px]">
                {' '}
                {moment(nextSlot?.enrollmentDate)?.format('DD/MM/YYYY')}
              </span>
              {' '}
            </div>
            <div className="flex flex-col gap-[5px]">
              <span className="text-[#8E8E93] font-[400] text-[15px] leading-[12px]">Country:</span>
              <span className="font-[500] text-[14px] leading-[16px]">
                {' '}
                {formatCountryName(nextSlot?.StudentProfile?.Student?.country)}
              </span>
              {' '}
            </div>
            <div className="flex flex-col gap-[5px]">
              <span className="text-[#8E8E93] font-[400] text-[15px] leading-[12px]">
                Timezone:
              </span>
              <span className="font-[500] text-[14px] leading-[16px]">
                {getTimezoneTitle(nextSlot?.timezone)}
              </span>
              {' '}
            </div>
          </div>
        </div>
      </div>
      {nextSlot?.slot !== 'DEMO' && (
        <div className="w-full flex items-center flex-wrap minTabletlg:justify-start justify-center gap-[15px]">
          {cardData?.map((item, i: any) => (
            <div
              key={i}
              className="min-w-[180px] !w-[220px] rounded-[10px] border-[1px] border-solid border-[#D5D5D5] bg-[#F5F6F8] py-[12px] flex items-start"
            >
              <div className="flex gap-1">
                <div className="flex-shrink-0">
                  <div className="pl-2 w-6 h-4 sm:w-7 sm:h-7 md:w-8 md:h-8 flex items-center justify-center">
                    <Image
                      src={item?.icon}
                      alt={item?.label}
                      width={item?.width}
                      height={item?.height}
                      preview={false}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  </div>
                </div>
                <div className="w-full flex gap-2 flex-col">
                  <p className="font-normal text-[15px] tabletlg:text-[13px] leading-[18px] tabletlg:leading-[15px] truncate w-full text-start">
                    {item?.label}
                  </p>
                  <p
                    className="font-medium text-[14px] tabletlg:text-[12px] leading-[16px] tabletlg:leading-[13px] w-[170px] tabletlg:w-[120px] mobile:w-[100px] overflow-hidden whitespace-nowrap text-ellipsis text-start"
                    title={item?.value}
                  >
                    {item?.value}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="w-full flex justify-end">
        <StartSessionBtn slotData={nextSlot} />
      </div>
    </div>
  );
}
