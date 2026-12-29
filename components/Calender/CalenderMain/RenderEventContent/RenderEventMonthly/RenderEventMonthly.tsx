import { TeamOutlined } from '@ant-design/icons';
import { Popover } from 'antd';
import moment from 'moment-timezone';
import React, { useState } from 'react';
import { useQuery } from 'react-query';
import slotColors from '../../../../../utils/slotTypeColors';
import statusColors from '../../../../../utils/slotStatusColors';
import { getUserMe } from '../../../../../services/viewProfile';

function RenderEventMonthly({
  contentReason,
  event,
  teacherId,
  content,
  timezone,
  contentPopup,
}: {
  contentReason: any;
  contentPopup: any;
  event: any;
  content: any;
  teacherId: number;
  timezone: any | undefined;
}) {
  const [popoverVisible, setPopoverVisible] = useState(false);

  const slotTypeCondition = event?.extendedProps?.slotType !== 'BREAK'
    && event?.extendedProps?.slotType !== 'LEAVE'
    && event?.extendedProps?.slotType !== 'NOT_AVAILABLE';

  // declare background colors
  // const slotType = event?.extendedProps?.slotType;
  // const slotTypeColor = (slotColors as Record<string, string>)[slotType];
 // ***********************************************

const slotType: string = event?.extendedProps?.slotType;
const slotColor: string | undefined = event?.extendedProps?.slotColor;
// const addDate: string | undefined = event?.extendedProps?.addDate;
const evenTimezone: string = event?.extendedProps?.timezone || moment.tz.guess();
const slotStartTime: string | undefined = event?.extendedProps?.slotStartTime;
// Convert both dates into the SAME timezone
const addDateStr = slotStartTime
  ? moment.utc(slotStartTime).tz(evenTimezone).format('YYYY-MM-DD')
  : null;

const eventDateStr = moment(event.start)
  .tz(evenTimezone)
  .format('YYYY-MM-DD');

// Apply slotColor only on original addDate
const slotTypeColor = slotColor && addDateStr === eventDateStr
    ? slotColor
    : slotColors[slotType as keyof typeof slotColors];
// ***********************************************

  // declare slot colors
  const status: any = event?.extendedProps?.status;
  const { borderColor } = (statusColors as any)[status];

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  return (
    <Popover
      content={
        event?.extendedProps?.slotType === 'BREAK'
        || event?.extendedProps?.slotType === 'LEAVE'
          ? contentReason
          : contentPopup
      }
      title={
        event?.extendedProps?.slotType === 'BREAK'
        || event?.extendedProps?.slotType === 'LEAVE'
          ? 'Reason'
          : 'Details'
      }
      open={popoverVisible}
      onOpenChange={(visible) => setPopoverVisible(
          visible
            && (getMe?.role === 'HR' || getMe?.role === 'SCHEDULER' || getMe?.role === 'MAIN_SCHEDULER' || getMe?.role === 'ADMIN') && (slotType === 'BREAK'
              || slotType === 'LEAVE'
              || slotType === 'REGULAR'
              || slotType === 'DEMO'
              || slotType === 'COVER_UP')
            ,
        )}
      trigger="hover"
      overlayStyle={
        event?.extendedProps?.slotType === 'BREAK'
        || event?.extendedProps?.slotType === 'LEAVE'
          ? { minWidth: '200px' }
          : { minWidth: '250px' }
      }
    >
      <div className="flex  justify-start items-center flex-col w-[100%]">
        <div className="flex flex-wrap justify-start gap-y-[3px] items-center w-full gap-x-[4px]">
          {event?.start && (
          <div
            style={{
                  backgroundColor: borderColor,
                  color: '#ffffff',
                }}
            className="rounded-[5px] px-2 text-[12px] h-[20px] flex justify-center items-center cursor-pointer"
          >
            {moment(event?.start).tz(timezone).format('h:mm A')}
          </div>
            )}
          {event?.end && (
          <div
            style={{
                  backgroundColor: borderColor,
                  color: '#ffffff',
                }}
            className="rounded-[5px] px-2 text-[12px] h-[20px] flex justify-center items-center cursor-pointer"
          >
            {moment(event?.end).tz(timezone).format('h:mm A')}
          </div>
            )}
          {/* SlotTypes etc */}
          {slotTypeCondition ? (
            <div>
              {event?.extendedProps?.slotType === 'MEETING'
              || event?.extendedProps?.slotType === 'TRAINING'
              || event?.extendedProps?.slotType === 'INTERVIEW' ? (
                // eslint-disable-next-line react/jsx-indent
                <div className="flex justify-start items-center gap-x-[10px] w-full">
                  <div
                    style={{
                      backgroundColor: slotTypeColor,
                    }}
                    className="!h-[20px] text-white !rounded-[5px] px-2 p-[2px] text-[12px] flex justify-start items-center text-center w-fit"
                  >
                    {event?.extendedProps?.slotType}
                  </div>
                  <Popover content={content} title="Users" trigger="hover">
                    <div className="flex justify-center items-center  cursor-pointer w-[20px] -mt-[7px] h-[20px]">
                      <TeamOutlined
                        style={{ color: borderColor }}
                        className="text-[20px] cursor-pointer font-bold"
                      />
                    </div>
                  </Popover>
                </div>
              ) : (
                <div className="flex">
                  {event?.extendedProps?.users?.map((user: any) => (
                    <div key={user?.id}>
                      {user?.id !== teacherId && (
                        <div
                          style={{
                            backgroundColor: slotTypeColor,
                            color: '#ffffff',
                          }}
                          className="!h-[20px] !rounded-[5px] px-2 p-[2px] text-[12px] flex justify-start items-center text-center w-full "
                        >
                          {`${user?.firstName} ${user?.lastName}`}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div
              className="w-fit !h-[20px] !rounded-[5px] text-[#ffffff] text-[12px] flex justify-center items-center text-center p-[2px] text-ellipsis overflow-hidden px-2"
              style={{
                  backgroundColor: slotTypeColor,
                }}
            >
              {`${event?.extendedProps?.slotType?.replaceAll('_', ' ')}`}
            </div>
           )}
        </div>

      </div>
    </Popover>
  );
}

export default RenderEventMonthly;
