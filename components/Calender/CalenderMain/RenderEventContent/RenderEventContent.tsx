import React from 'react';
import { Empty } from 'antd';
import { EventType } from '../../CalenderEditEventModal/CalenderEditEvent.interface';
import RenderEventMonthly from './RenderEventMonthly/RenderEventMonthly';
import RenderEventWeekly from './RenderEventWeekly/RenderEventWeekly';
import RenderEventDaily from './RenderEventDaily/RenderEventDaily';
import statusColors from '../../../../utils/slotStatusColors';

function RenderEventContent({
  event,
  viewCalAs,
  teacherId,
  timezone,
}: {
  event: EventType;
  viewCalAs: string | null;
  teacherId: number;
  timezone: any | undefined;
}) {
  const content = (
    <ol className="flex justify-start items-center w-full flex-col">
      {event?.extendedProps?.users?.map((item: any, index: number) => (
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

  // This for the reason popup
  const contentReason = (
    <div className="flex justify-center items-center text-start">
      {event?.extendedProps?.reason ? (
        <p>{event?.extendedProps?.reason}</p>
      ) : (
        <Empty description="No Reason" />
      )}
    </div>
  );

  // This for the popup
  const student: any = event?.extendedProps?.users
    ?.filter((user) => user.role === 'STUDENT')
    .map((user) => user);

  const contentPopup = (
    <div className="flex flex-col justify-start items-start text-start">
      <div className="flex">
        <b>Username: </b>
        <p className="pl-1">{student[0]?.name}</p>
      </div>
      {student[0]?.email && (
        <div className="flex">
          <b>Email: </b>
          <p className="pl-1">{student[0]?.email}</p>
        </div>
      )}
      {/* <div className="flex">
        <b>Phone: </b>
        <p className="pl-1">{student[0]?.phone}</p>
      </div> */}
    </div>
  );

  // declare slot colors
  const status: any = event?.extendedProps?.status;

  const { borderColor, statusBackgroundColor } = (statusColors as any)[status];

  return (
    <div
      className={`my-custom-event !bg-[${statusBackgroundColor}]`}
      style={{
        backgroundColor: statusBackgroundColor,
        border: `2px solid ${borderColor}`,
        cursor: 'pointer',
      }}
    >
      {viewCalAs !== 'timeGridWeek' && viewCalAs !== 'timeGridDay' && (
        <RenderEventMonthly
          contentReason={contentReason}
          content={content}
          teacherId={teacherId}
          event={event}
          timezone={timezone}
          contentPopup={contentPopup}
        />
      )}

      {viewCalAs === 'timeGridWeek' && (
        <RenderEventWeekly
          content={content}
          contentReason={contentReason}
          event={event}
          teacherId={teacherId}
          contentPopup={contentPopup}
        />
      )}

      {viewCalAs === 'timeGridDay' && (
        <RenderEventDaily
          content={content}
          contentReason={contentReason}
          event={event}
          teacherId={teacherId}
          timezone={timezone}
          contentPopup={contentPopup}
        />
      )}
    </div>
  );
}

export default RenderEventContent;
