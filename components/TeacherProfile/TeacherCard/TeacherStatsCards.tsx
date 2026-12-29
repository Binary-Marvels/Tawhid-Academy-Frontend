/* eslint-disable no-nested-ternary */
import { EyeFilled, EyeInvisibleFilled } from '@ant-design/icons';
import { Button, Image } from 'antd';
import React from 'react';
import { useRouter } from 'next/router';
import useTeacherStore from '../../../store/teacherStore';

function TeacherStatsCards({
  data,
  isEarningVisible,
  setEarningVisible,
}: {
  data: any;
  isEarningVisible: boolean;
  setEarningVisible: any;
}) {
  const router = useRouter();
  const setActiveTab = useTeacherStore((state: any) => state.setActiveTab);
  return (
    <>
      {data.map((card: any) => {
        const content = (
          <div className="cursor-pointer w-full teacher-stats-content">
            <div className="flex flex-row gap-2 items-center justify-center teacher-stats-header">
              <Image src={card?.icon} alt="" preview={false} className="!h-[20px] !w-[20px] tablet:!h-[16px] tablet:!w-[16px] " />
              <h3 className="text-black text-[15px] tablet:text-[13px] font-normal truncate pt-[1px] text-center">{card?.name}</h3>

              {card?.name === 'Your Earnings'
                && (isEarningVisible ? (
                  <EyeInvisibleFilled
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setEarningVisible(false);
                    }}
                    className="cursor-pointer"
                  />
                ) : (
                  <EyeFilled
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setEarningVisible(true);
                    }}
                    className="cursor-pointer"
                  />
                ))}
            </div>

            <h3 className="text-black text-[14px] tablet:text-[12px] font-medium text-center teacher-stats-number !ml-6 !md:ml-0">
              {card?.name === 'Your Earnings'
                ? isEarningVisible
                  ? card?.classes
                  : '*****'
                : `${card?.classes} classes`}
            </h3>
          </div>
        );

        const handelReportsRoute = () => {
          setActiveTab(card?.type ?? 'STUDENT_NO_SHOW');
          router.push(card?.href);
        };

        return (
          <div
            key={card?.id}
            className="teacher-stats-card-wrapper border-[1px] border-solid border-[#D5D5D5] rounded-[20px] bg-[#F5F6F8] w-full"
          >
            {card?.name !== 'Your Earnings' && card?.href ? (
              <Button
                onClick={handelReportsRoute}
                className="!flex !w-full !h-full !border-none !rounded-[20px] !bg-transparent !shadow-none !p-4 !justify-center"
              >
                {content}
              </Button>
            ) : (
              <div className="!p-4 flex justify-center">{content}</div>
            )}
          </div>
        );
      })}
    </>
  );
}

export default TeacherStatsCards;
