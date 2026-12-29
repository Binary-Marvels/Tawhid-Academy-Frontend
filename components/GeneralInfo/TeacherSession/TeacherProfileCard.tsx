import { Image, Tag } from 'antd';
import React from 'react';
import dayjs from 'dayjs';
import TeacherLessonInfoCard from './TeacherLessonInfoCard';
import getTimezoneTitle from '../../../utils/getTimezoneTitle';
import formatCountryName from '../../../utils/formatCountryName';
import slotColors from '../../../utils/slotTypeColors';
import nameInitial from '../../../utils/nameInitial';

export default function TeacherProfileCard({ student, slotData }: { student: any; slotData: any }) {
  const getSlotColor = (slotType?: string) => {
    if (!slotType) return slotColors.DEFAULT;

    return slotColors[slotType as keyof typeof slotColors] ?? slotColors.DEFAULT;
  };

  return (
    <div className="flex items-center justify-center flex-col bg-white py-[10px] px-[17px] rounded-[20px] gap-[10px] border-solid border-[1px] border-[#8E8E93]">
      <div className="w-full flex items-start minTabletlg:items-center gap-[10px]">
        {student?.File?.url ? (
          <Image
            width={80}
            height={80}
            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${student?.File?.url}`}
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
              student?.Student?.firstName,
              student?.Student?.lastName,
              student?.username,
            )}
          </div>
        )}
        <div className="w-full flex items-center flex-col gap-[10px] py-[10px] pl-3">
          <div className="w-full flex flex-row items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="font-medium text-[15px] leading-[16px]">
                {student?.Student?.firstName}
                {' '}
                {student?.Student?.lastName}
              </h2>
              <Tag
                color={getSlotColor(slotData?.slot?.slotType)}
                className="rounded-full py-[3px] px-[9px] font-medium text-[10px] leading-[12px] flex justify-center items-center gap-[2px]"
              >
                <span className="font-semibold text-[16px]">•</span>
                {' '}
                {slotData?.slot?.slotType}
              </Tag>
            </div>
          </div>
          <div className="w-full flex items-center gap-[30px] flex-wrap">
            <div className="flex flex-col gap-[5px]">
              <span className="text-[#8E8E93] font-normal text-[15px] leading-[12px]">Title:</span>
              <span className="font-medium text-[14px] leading-[16px]">
                {slotData?.slot?.slotType === 'DEMO'
                  ? slotData?.slot?.DemoCourse?.title
                  : slotData?.slot?.Course?.title || '--'}
              </span>
              {' '}
            </div>
            <div className="flex flex-col gap-[5px]">
              <span className="text-[#8E8E93] font-normal text-[15px] leading-[12px]">Age:</span>
              <span className="font-medium text-[14px] leading-[16px]">
                {student?.Student?.age || '--'}
              </span>
              {' '}
            </div>
            <div className="flex flex-col gap-[5px]">
              <span className="text-[#8E8E93] font-normal text-[15px] leading-[12px]">
                Date of Enrollment:
              </span>
              <span className="font-medium text-[14px] leading-[16px]">
                {dayjs(slotData?.slot?.enrollmentDate).format('DD-MMM-YYYY')}
              </span>
              {' '}
            </div>
            <div className="flex flex-col gap-[5px]">
              <span className="text-[#8E8E93] font-normal text-[15px] leading-[12px]">
                Country:
              </span>
              <span className="font-medium text-[14px] leading-[16px]">
                {formatCountryName(student?.Student?.country)}
              </span>
              {' '}
            </div>
            <div className="flex flex-col gap-[5px]">
              <span className="text-[#8E8E93] font-normal text-[15px] leading-[12px]">
                Timezone:
              </span>
              <span className="font-medium text-[14px] leading-[16px]">
                {getTimezoneTitle(student?.Student?.timezone)}
              </span>
              {' '}
            </div>
          </div>
        </div>
      </div>
      {slotData?.slot?.slotType !== 'DEMO' && <TeacherLessonInfoCard slot={slotData?.slot} />}
    </div>
  );
}
