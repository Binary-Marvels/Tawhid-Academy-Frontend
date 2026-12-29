/* eslint-disable react/jsx-indent */
import { TeamOutlined } from '@ant-design/icons';
import { Popover } from 'antd';
import React, { useState } from 'react';
import moment from 'moment-timezone';
import { useQuery } from 'react-query';
import slotColors from '../../../../../utils/slotTypeColors';
import statusColors from '../../../../../utils/slotStatusColors';
import { getUserMe } from '../../../../../services/viewProfile';

function RenderEventDaily({
  contentReason,
  contentPopup,
  event,
  content,
  teacherId,
  timezone,
}: {
  contentReason: any;
  contentPopup: any;
  event: any;
  content: any;
  teacherId: number;
  timezone: any | undefined;
}) {
  const [popoverVisible, setPopoverVisible] = useState(false);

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
     <div className="flex gap-1 w-full h-full items-start mt-[2px]">
          <div>
            {event?.start && (
              <div className="rounded-[5px] p-[12px] text-[14px] h-[10px] mt-[-2px] flex justify-center items-center cursor-pointer bg-primary_color text-white">
                {moment(event?.start).tz(timezone).format('h:mm A')}
{' '}
-
{' '}
                {moment(event?.end).tz(timezone).format('h:mm A')}
              </div>
            )}
          </div>
          <div
            style={{
              backgroundColor: slotTypeColor,
            }}
            className="rounded-[5px] text-white p-[12px] text-[14px] h-[10px] mt-[-2px] flex justify-center items-center cursor-pointer"
          >
            {event?.extendedProps?.slotType?.replaceAll('_', ' ')}
          </div>
          <div
            style={{
              backgroundColor: borderColor,
            }}
            className="rounded-[5px] p-[12px] text-white text-[14px] h-[10px] mt-[-2px] flex justify-center items-center cursor-pointer"
          >
            {event?.extendedProps?.status}
          </div>
          {event?.extendedProps?.slotType === 'MEETING'
          || event?.extendedProps?.slotType === 'TRAINING'
          || event?.extendedProps?.slotType === 'INTERVIEW' ? (
            <div className="flex justify-center items-center">
              <Popover content={content} title="Users" trigger="hover">
                <div className="flex justify-center items-center w-[30px] -mt-[7px] h-[30px]">
                  <TeamOutlined
                    style={{ color: borderColor }}
                    className="text-[20px] cursor-pointer font-bold"
                  />
                </div>
              </Popover>
            </div>
          ) : (
            <div className="flex -mt-[2px] ">
              {event?.extendedProps?.users?.map((user: any) => (
                <div key={user?.id}>
                  {user?.id !== teacherId && (
                    <div
                      style={{
                        backgroundColor: borderColor,
                        color: '#ffffff',
                      }}
                      className="p-[12px] !h-[15px] !rounded-[5px] text-[14px] flex justify-center items-center text-center"
                    >
                      {`${user?.firstName} ${user?.lastName}`}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
     </div>
    </Popover>
  );
}

export default RenderEventDaily;
