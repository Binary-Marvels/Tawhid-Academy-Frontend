/* eslint-disable react/jsx-indent */
import { TeamOutlined } from '@ant-design/icons';
import { Popover } from 'antd';
import React, { useState } from 'react';
import { useQuery } from 'react-query';
import moment from 'moment-timezone';
import slotColors from '../../../../../utils/slotTypeColors';
import statusColors from '../../../../../utils/slotStatusColors';
import { getUserMe } from '../../../../../services/viewProfile';

function RenderEventWeekly({
  event,
  contentReason,
  content,
  teacherId,
  contentPopup,
}: {
  event: any;
  contentReason: any;
  contentPopup: any;
  content: any;
  teacherId: number;
}) {
  const [popoverVisible, setPopoverVisible] = useState(false);

  const slotTypeCondition = event?.extendedProps?.slotType !== 'BREAK' && event?.extendedProps?.slotType !== 'RAMADAN_BREAK'
    && event?.extendedProps?.slotType !== 'LEAVE'
    && event?.extendedProps?.slotType !== 'NOT_AVAILABLE';

  // declare background colors
  // const slotType = event?.extendedProps?.slotType;
  // const color = event?.extendedProps?.slotColor;

  // const slotTypeColor = color || (slotColors as Record<string, string>)[slotType];
// ***********************************************

const slotType: string = event?.extendedProps?.slotType;
const slotColor: string | undefined = event?.extendedProps?.slotColor;
// const addDate: string | undefined = event?.extendedProps?.addDate;
const slotStartTime: string | undefined = event?.extendedProps?.slotStartTime;
const evenTimezone: string = event?.extendedProps?.timezone || moment.tz.guess();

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
        event?.extendedProps?.slotType === 'BREAK' || event?.extendedProps?.slotType === 'RAMADAN_BREAK'
          || event?.extendedProps?.slotType === 'LEAVE'
          ? contentReason
          : contentPopup
      }
      title={
        event?.extendedProps?.slotType === 'BREAK' || event?.extendedProps?.slotType === 'RAMADAN_BREAK'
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
      <div className="flex w-full items-start h-full ">
        {slotTypeCondition ? (
          <div className="w-full">
            {event?.extendedProps?.slotType === 'MEETING'
              || event?.extendedProps?.slotType === 'TRAINING'
              || event?.extendedProps?.slotType === 'INTERVIEW' ? (
              <div className="flex justify-between items-center w-full">
                <div
                  style={{
                    backgroundColor: slotTypeColor,
                  }}
                  className="w-fit p-[10px] text-[12px] !h-[12px] !rounded-[5px] text-[#ffffff] flex justify-center items-center text-centertext-ellipsis mt-[1px] overflow-hidden"
                >
                  {event?.extendedProps?.slotType}
                </div>
                <Popover content={content} title="Users" trigger="hover">
                  <div className="flex justify-center items-center w-[30px]">
                    <TeamOutlined
                      style={{ color: borderColor }}
                      className="text-[20px] cursor-pointer font-bold"
                    />
                  </div>
                </Popover>
              </div>
            ) : (
              <div className="flex gap-x-1">
                {event?.extendedProps?.users?.map((user: any) => (
                  <div key={user?.id}>
                    {user?.id !== teacherId && (
                      <div
                        style={{
                          backgroundColor: slotTypeColor,
                          color: '#ffffff',
                        }}
                        className="w-full p-[10px] text-[12px] !h-[12px] !rounded-[5px] text-[#ffffff] flex justify-center items-center text-centertext-ellipsis mt-[1px] overflow-hidden"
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
          <div className="flex justify-around gap-1 w-[100%]">
            <div>
              {event?.extendedProps?.users?.map((user: any) => (
                <div key={user?.id} className="w-full">
                  {user?.id !== teacherId && (
                    <div
                      className="w-full p-[10px] text-[12px] !h-[12px] !rounded-[5px] text-[#ffffff] flex justify-center items-center text-centertext-ellipsis mt-[1px] overflow-hidden"
                      style={{ backgroundColor: slotTypeColor }}
                    >
                      {`${user?.firstName} ${user?.lastName}`}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div
              className="w-full p-[10px] text-[12px] !h-[12px] !rounded-[5px] text-[#ffffff] flex justify-center items-center text-centertext-ellipsis mt-[1px] overflow-hidden"
              style={{
                backgroundColor: slotTypeColor,
              }}
            >
              {`${event?.extendedProps?.slotType?.replaceAll('_', ' ')}`}
            </div>
          </div>
        )}
      </div>
    </Popover>
  );
}

export default RenderEventWeekly;
