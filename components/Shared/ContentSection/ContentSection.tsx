/* eslint-disable react/require-default-props */
import { Divider, Image } from 'antd';
import React from 'react';
import DOMPurify from 'dompurify';
import dayjs from 'dayjs';
import ReadMoreHtml from '../ReadMoreHtml/ReadMoreHtml';

function ContentSection({
  image,
  title,
  description,
  createdAt,
  updatedAt,
  createdBy,
  lesson = false,
  isTeacherView = false,
}: {
  image: string;
  title: string;
  description: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  lesson?: boolean;
  isTeacherView?: boolean;
}) {
  const plainText = DOMPurify.sanitize(description);
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  return (
    <div>
      <div className="flex justify-between items-start w-full gap-x-20 tablet:gap-x-10 mobile:gap-x-5 mobile:flex-col mobile:items-center">
        <div className="flex gap-[15px] items-start min-h-[152px] mobile:mb-[20px] mobile:h-[full] flex-col w-full">
          {/* {isTeacherView && (
            <Button className="h-[17px] min-w-[71px] !rounded-full !border-none !text-white
              !hover:text-white !bg-[#34C759] hover:!border-none
              hover:!bg-[#34C759] text-[10px] leading-[12px] font-[500]">
              • Published
            </Button>
          )} */}
          <div className="font-semibold text-[20px] leading-[27px] text-[#000000] ">{title}</div>
          {/* {isTeacherView && (
            <div className="flex gap-[15px] items-center">
              <Button className="h-[22px] min-w-[102px] !rounded-full
                hover:!text-[#000] !border-none !bg-[#E5E5EA] hover:!border-none
                hover:!bg-[#E5E5EA] text-[11px] leading-[16px] font-[500]">
                Level 1
              </Button>
              <Button className="h-[22px] min-w-[102px] !rounded-full
                hover:!text-[#000] !border-none !bg-[#E5E5EA] hover:!border-none
                hover:!bg-[#E5E5EA] text-[11px] leading-[16px] font-[500]">
                Geography{' '}
              </Button>
            </div>
          )} */}
          {userRole !== 'STUDENT' && (
            <div className="text-[12px] font-normal leading-4 !opacity-70">
              {createdBy ? (
                <>
                  Created by
                  {' '}
                  <b>{createdBy}</b>
                  &nbsp; on&nbsp;
                  <b>{dayjs(createdAt).format('DD MMM YYYY')}</b>
                </>
              ) : (
                <>
                  Created on
                  {' '}
                  <b>{dayjs(createdAt).format('DD MMM YYYY')}</b>
                </>
              )}
              &nbsp; • Edited on
              {' '}
              <b>{dayjs(updatedAt).format('DD MMM YYYY')}</b>
            </div>
          )}
          {lesson && !isTeacherView && <h2 className="mb-[5px]">Lesson Detail</h2>}
          {plainText && (
            <ReadMoreHtml
              html={plainText}
              textClassName="text-[14px] leading-[22px] font-normal"
              buttonStyle="underline mt-2"
              collapsedHeight={90}
            />
          )}
        </div>

        <div className=" mobile:w-full">
          <div className="flex justify-center items-center w-full rounded-[10px]">
            <Image
              src={image}
              alt={title}
              preview={false}
              className="!w-[272px] !h-[152px] rounded-[10px] mobile:!w-full mobile:!h-[200px] mobile:mt-2"
              style={{
                objectFit: 'cover',
                borderRadius: '10px',
              }}
            />
          </div>
        </div>
      </div>
      <Divider className="my-8  " />
    </div>
  );
}

export default ContentSection;
