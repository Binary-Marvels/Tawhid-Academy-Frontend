import FullCalendar from '@fullcalendar/react';
import dayjs from 'dayjs';
import React, { Dispatch, MutableRefObject } from 'react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import multiMonthPlugin from '@fullcalendar/multimonth';
import rrulePlugin from '@fullcalendar/rrule';
import utc from 'dayjs/plugin/utc'; // required for timezone support
import timezone from 'dayjs/plugin/timezone'; // timezone plugin
import momentTimezonePlugin from '@fullcalendar/moment-timezone';
import { useRouter } from 'next/router';
import moment from 'moment-timezone';
import RenderEventContent from './RenderEventContent/RenderEventContent';
import { SlotDataInterface } from './CalenderMain.interface';
import slotColors from '../../../utils/slotTypeColors';
import { timeZoneOptionModel } from '../../../utils/calenderDropdownOptions.utils';
// import { isTimeInRanges } from '../../../utils/timezone.utils';

dayjs.extend(utc);
dayjs.extend(timezone);
type TimeZoneOption = {
  value: string;
  title: string;
  selectable?: boolean;
  children?: TimeZoneOption[];
};
function CalenderMain({
  data,
  viewCalAs,
  calendarRef,
  setSelectedEventDate,
  initialView,
  openModal,
  handleEditEventClick,
  teacherId,
  myId,
  view,
  firstDateShow,
  timezone: tz,
}: {
  firstDateShow: any;
  data: SlotDataInterface;
  viewCalAs: string | null;
  calendarRef: MutableRefObject<any>;
  setSelectedEventDate: Dispatch<any>;
  initialView: string;
  openModal: () => void;
  handleEditEventClick: (event: any) => void;
  teacherId: number;
  view: string;
  myId: number;
  timezone: any | undefined;
}) {
  const router = useRouter();

  const renderEventContent = (arg: any) => {
    const slots = data?.slots?.filter((slot: any) => slot.slotType === 'BREAK');
    slots?.forEach((slot: any) => {
      const date = dayjs(slot.addDate).format('DD-MMM-YYYY');
      const selectedTd = document.querySelector(`td[data-date="${date}"]`);
      if (selectedTd) {
        selectedTd.classList.add('gray-cell');
      }
    });
    const getTimeZoneLabel = (
      stdTz: string,
      options: TimeZoneOption[],
    ): string | null => {
      // eslint-disable-next-line no-restricted-syntax
      for (const option of options) {
        const normalizedValue = option?.value.replace(/-\d+$/, '');

        if (normalizedValue === stdTz) {
          // Special case for "Greenwich Mean Time (GMT)"
          if (option?.title.includes('Greenwich Mean Time (GMT)')) {
            return 'UK';
          }

          // Extract the abbreviation(s)
          const match = option?.title.match(/\(([^)]+)\)(?: - \([^)]+\))?/);
          return match ? match[1] : option?.title;
        }

        // Recursively check child options
        if (option?.children) {
          const childResult = getTimeZoneLabel(stdTz, option.children);
          if (childResult) return childResult;
        }
      }

      return null;
    };

    const { event } = arg;
    // const slotType = event?.extendedProps?.slotType;
    const timezoneLabel = getTimeZoneLabel(
      event?.extendedProps?.timezone,
      timeZoneOptionModel,
    );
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
    return (
      <div className="relative h-full">
        {event && (
          <div
            style={{
              backgroundColor: slotTypeColor,
            }}
            className="w-fit py-[4px] px-[2px] text-[10px] !h-[12px] absolute left-[6px] -top-[7px] !rounded-[2px] text-[#ffffff] flex justify-center items-center text-centertext-ellipsis mt-[1px] overflow-hidden"
          >
            {timezoneLabel}
          </div>
        )}
        <RenderEventContent
          teacherId={teacherId || myId}
          event={event}
          viewCalAs={viewCalAs}
          timezone={tz}
        />
      </div>
    );
  };

  const handleEventClick = (eventInfo: any) => {
    setSelectedEventDate(eventInfo);
    openModal();
  };

  // This is the scrollTime For that notification class we need to scroll
  const scrollTime: any = router?.query?.slotTimeStart;

  return (
    <FullCalendar
      timeZone={tz}
      slotMinTime="00:00:00"
      scrollTime={scrollTime}
      key={`${teacherId}-${view}${tz?.split('-')[0]}`}
      ref={calendarRef}
      plugins={[
        dayGridPlugin,
        timeGridPlugin,
        multiMonthPlugin,
        interactionPlugin,
        rrulePlugin,
        momentTimezonePlugin,
      ]}
      selectConstraint="businessHours"
      businessHours={data?.shiftTime}
      initialView={initialView}
      initialDate={firstDateShow || null}
      dayMaxEvents
      multiMonthMaxColumns={2}
      editable={false}
      nowIndicator
      views={{
        timeGridWeek: {
          slotDuration: '00:30:00',
          slotLabelInterval: '00:30:00',
          dayHeaderFormat: { weekday: 'short', month: 'short', day: 'numeric' },
          slotLabelContent: (slotInfo) => {
            const time = tz
              && slotInfo?.date
                ?.toLocaleTimeString([], {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                  timeZone: tz,
                })
                .toLowerCase();
            return time;
          },
        },
        timeGridDay: {
          slotDuration: '00:30:00',
          slotLabelInterval: '00:30:00',
          slotLabelContent: (slotInfo: any) => {
            const time = new Date(slotInfo.date);
            const formattedTime = tz
              && time?.toLocaleTimeString([], {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
                timeZone: tz,
              });
            return formattedTime?.toLowerCase();
          },
        },
      }}
      moreLinkContent={(num) => `+${num?.num} show`}
      slotEventOverlap={false}
      allDaySlot={false}
      selectable
      // dateClick={(info) => {
      //   if (info?.view?.type === 'dayGridMonth') {
      //     handleEventClick({ date: info?.date, dateStr: info?.dateStr });
      //   }
      // }}
      select={(info) => {
        handleEventClick({ date: info?.start, dateStr: info?.startStr });
      }}
      events={data?.slots}
      eventClick={(info) => handleEditEventClick(info?.event)}
      eventContent={renderEventContent}
      // eventSources={[data?.slots]}
    />
  );
}
// dummy comment
export default CalenderMain;
