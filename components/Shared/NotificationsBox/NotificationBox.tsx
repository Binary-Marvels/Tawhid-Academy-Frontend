/* eslint-disable jsx-a11y/click-events-have-key-events */
import React from 'react';
import { Divider, Popover } from 'antd';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { TeamOutlined } from '@ant-design/icons';
import moment from 'moment-timezone';
import { useRouter } from 'next/router';
import Tags from '../FilterCard/Tags';
import { useStore } from '../../../store/store';
import NotificationUserIcon from './NotificationUserIcon';

dayjs.extend(relativeTime);

function NotificationBox({
  users,
  time,
  isLastItem,
  loggedInUserTimezone,
  data,
}: {
  users: any;
  data: any;
  time: string;
  isLastItem: boolean;
  loggedInUserTimezone: string;
}) {
  const router = useRouter();
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  // This is slotType
  const classType = data?.Slot?.slotType;

  const content = (
    <ol className="flex justify-start items-center w-full flex-col">
      {users?.map((item: any, index: number) => (
        <li
          className="flex justify-start items-center w-full gap-x-[5px]"
          key={item?.role}
        >
          <div className="flex justify-start items-center w-full">
            {`${index + 1}. ${item?.firstName} ${item?.lastName} (${
              item?.role === 'MAIN_SCHEDULER' ? 'MAIN SCHEDULER' : item?.role
            })`}
          </div>
        </li>
      ))}
    </ol>
  );

  // Convert the date to the user's timezone
  const convertedDate = moment.tz(data?.createdAt, loggedInUserTimezone);
  const timeDifference = convertedDate?.fromNow();

  const isReview = data?.type === 'RATING_RECEIVED';
  const isEvaluation = data?.type === 'TEACHER_EVALUATION';

  // handleRedirect the notification to the calendar view
  const handleRedirect = (val: any) => {
    const parsedTime = moment(val?.addTimeStart)
      ?.tz(selectedTimezone)
      .format('HH:mm:ss');
    const slotTimeStart = moment(val?.addTimeStart)
      ?.tz(selectedTimezone)
      ?.format('YYYY-MM-DD');
    if (slotTimeStart) {
      router.push(
        `calender?currentView=timeGridDay&initialDate=${slotTimeStart}&slotTimeStart=${parsedTime}`,
      );
    }
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className="flex flex-row my-2 mx-4 !text-gray-500 w-full"
      onClick={() => {
        // a review the teacher received: Student Feedback, with that review open
        if (isReview) {
          router.push(`/student-feedback?teacher=true${data?.ratingId ? `&ratingId=${data.ratingId}` : ''}`);
        } else if (isEvaluation) {
          // the teacher's monthly evaluation: Teacher Evaluations, with it open
          router.push(`/teacher-evaluations${data?.teacherEvaluationId ? `?evaluationId=${data.teacherEvaluationId}` : ''}`);
        } else if (data?.Slot) handleRedirect(data?.Slot);
      }}
    >
      <div className="mr-5">
        <NotificationUserIcon
          imageData={data?.Users?.length > 0 && data?.Users[0]}
          classType={classType}
        />
      </div>
      <div className=" !w-full  minTabletlg:px-2">
        <div className="flex flex-row justify-start w-full gap-[10px] flex-wrap text-[13px] cursor-pointer">
          {users?.length > 1 && (
            <div className="bg-[#F2F2F2] text-text_color flex flex-col my-0 py-1 px-3.5 h-max w-max rounded-3xl">
              <Popover content={content} title="Users" trigger="hover">
                <div className="flex justify-center items-center w-[30px]">
                  <TeamOutlined className="text-[20px] cursor-pointer font-bold" />
                </div>
              </Popover>
            </div>
          )}

          {data?.CreatedBy && (
            <div className="bg-[#F2F2F2] text-text_color flex flex-col my-0 py-1 px-3.5 h-max w-max rounded-3xl">
              <span>
                {`${data?.CreatedBy?.username}`}

                {/* (${data?.CreatedBy?.role === 'MAIN_SCHEDULER'
                    ? 'MAIN SCHEDULER'
                    : data?.CreatedBy?.role
                  }) */}
              </span>
            </div>
          )}

          {classType && <Tags tag={classType} />}
          {(data?.type === 'USER_CREATED' || data?.type === 'RATING_REJECTED') && (
            <Tags tag={data?.type?.replaceAll('_', ' ')} />
          )}
          {isReview && <Tags tag="NEW REVIEW" />}
          {isEvaluation && <Tags tag="EVALUATION" />}
          {time && <Tags tag={time} />}
          {!data?.Slot && data?.type !== 'USER_CREATED' && data?.type !== 'RATING_REJECTED' && !isReview && !isEvaluation && (
            <Tags tag="DELETED" />
          )}
        </div>
        <div className="pt-3 w-full">
          <p className="text-[14px] text-text_color font-[500] cursor-pointer">
            {data?.description
            && data.description.includes('You have class') ? (
              <>
                {data.description.split('class')[0]}
                with
                {' '}
                <strong className="text-[14px] text-text_color font-[700] cursor-pointer">
                  {
                    data?.Users?.filter(
                      (user: any) => user?.role === 'STUDENT',
                    )[0]?.username
                  }
                </strong>
                {data.description.split('class')[1]}
              </>
            ) : (
              data.description
            )}
          </p>
        </div>

        <p className="pt-[5px] font-[700] text-[11px] text-text_color cursor-pointer">
          {timeDifference}
        </p>

        {!isLastItem && (
          <Divider className="border-2 border-gray-200 mt-[10px] mb-0 w-full" />
        )}
      </div>
    </div>
  );
}

export default NotificationBox;
