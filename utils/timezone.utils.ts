/* eslint-disable no-restricted-syntax */
/* eslint-disable radix */
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import utc from 'dayjs/plugin/utc';
import moment from 'moment-timezone';

dayjs.extend(utc);
dayjs.extend(isSameOrAfter);
// Extend dayjs with the plugins
dayjs.extend(timezone); // Import UTC plugin

function createUtcStringFromDateAndTime({
  timeStr,
  timezone: tz,
}: {
  timeStr: string;
  timezone: string;
}) {
  const splitValues = tz.split('-');
  const alteredTz: any = splitValues.length > 0 ? splitValues[0] : null;
  const date1 = dayjs(timeStr).format('YYYY-MM-DD HH:mm');
  const dateTimeInTimeZone = dayjs.tz(date1, alteredTz);

  return dateTimeInTimeZone.format();
}

// function isTimeInRanges(date: any, timeRanges: any, timezonenew: any) {
//   const timeToCheck = dayjs(date).tz(timezonenew);
//   const dayOfWeek = timeToCheck.day();
//   if (timeRanges?.length !== 0) {
//     for (const range of timeRanges) {
//       if (range.daysOfWeek.includes(dayOfWeek)) {
//         const start = timeToCheck
//           .clone()
//           .hour(parseInt(range.startTime.split(':')[0]))
//           .minute(parseInt(range.startTime.split(':')[1]))
//           .second(0);
//         let end = timeToCheck
//           .clone()
//           .hour(parseInt(range.endTime.split(':')[0]))
//           .minute(parseInt(range.endTime.split(':')[1]))
//           .second(0);

//         // Adjust for time range that crosses midnight
//         if (end.isBefore(start)) {
//           end = end.add(1, 'day');
//         }

//         if (timeToCheck.isSameOrAfter(start) && timeToCheck.isBefore(end)) {
//           return true;
//         }
//       }
//     }

//     return false;
//   }
//   return false;
// }

function isTimeInRanges(date: any, timeRanges: any, timezonenew: any) {
  // Check if the provided timezone is London/Europe
  const isLondonEuropeTimezone = [
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
  ].includes(timezonenew);

  if (isLondonEuropeTimezone) {
    // Code for London/Europe timezone
    const timeToCheck = new Date(date);
    timeToCheck.setTime(
      timeToCheck.getTime() + timeToCheck.getTimezoneOffset() * 60 * 1000,
    );
    const dayOfWeek = timeToCheck.getDay();

    if (timeRanges && timeRanges.length !== 0) {
      for (const range of timeRanges) {
        if (range.daysOfWeek.includes(dayOfWeek)) {
          const start = new Date(timeToCheck);
          start.setHours(parseInt(range.startTime.split(':')[0], 10));
          start.setMinutes(parseInt(range.startTime.split(':')[1], 10));
          start.setSeconds(0);

          const end = new Date(timeToCheck);
          end.setHours(parseInt(range.endTime.split(':')[0], 10));
          end.setMinutes(parseInt(range.endTime.split(':')[1], 10));
          end.setSeconds(0);

          // Adjust for time range that crosses midnight
          if (end < start) {
            end.setDate(end.getDate() + 1);
          }

          if (timeToCheck >= start && timeToCheck < end) {
            return true;
          }
        }
      }

      return false;
    }

    return false;
  }
  // Code for other timezones
  // Replace the following with your original code for other timezones
  const timeToCheck = dayjs(date).tz(timezonenew && timezonenew);
  const dayOfWeek = timeToCheck.day();
  if (timeRanges && timeRanges.length !== 0) {
    for (const range of timeRanges) {
      if (range && range.daysOfWeek && range.daysOfWeek.includes(dayOfWeek)) {
        const start = timeToCheck
          .clone()
          .hour(parseInt(range.startTime.split(':')[0]))
          .minute(parseInt(range.startTime.split(':')[1]))
          .second(0);
        let end = timeToCheck
          .clone()
          .hour(parseInt(range.endTime.split(':')[0]))
          .minute(parseInt(range.endTime.split(':')[1]))
          .second(0);

        // Adjust for time range that crosses midnight
        if (end.isBefore(start)) {
          end = end.add(1, 'day');
        }

        if (timeToCheck.isSameOrAfter(start) && timeToCheck.isBefore(end)) {
          return true;
        }
      }
    }
    return false;
  }

  return false;
}

function addOrSubtractTime(time1: string, time2: string) {
  function parseTime(time: string) {
    const parts = time.split(':');
    return {
      hours: parseInt(parts[0], 10),
      minutes: parseInt(parts[1], 10),
    };
  }

  const isSubtraction = time1.charAt(0) === '-';
  const cleanTime1 = time1.replace(/[-+]/, '');

  const parsedTime1 = parseTime(cleanTime1);
  const parsedTime2 = parseTime(time2);

  const totalMinutes1 = parsedTime1.hours * 60 + parsedTime1.minutes;
  const totalMinutes2 = parsedTime2.hours * 60 + parsedTime2.minutes;

  let totalMinutes = isSubtraction
    ? totalMinutes1 + totalMinutes2
    : totalMinutes1 - totalMinutes2;

  totalMinutes = (totalMinutes + 24 * 60) % (24 * 60);

  const resultHours = Math.floor(totalMinutes / 60);
  const resultMinutes = totalMinutes % 60;

  return `${resultHours.toString().padStart(2, '0')}:${resultMinutes
    .toString()
    .padStart(2, '0')}`;
}

const convertToMins = ({ time }: { time: string }) => {
  const [hours, minutes] = time.split(':');
  return Number(hours) * 60 + Number(minutes);
};

function convertTimeToUTCMinuets(time: string, inTimezone: string) {
  const timeInUTC = createUtcStringFromDateAndTime({
    timeStr: time,
    timezone: inTimezone,
  });
  const additionalHours = timeInUTC
    .split('T')[1]
    .split('+')[0]
    ?.substring(0, 5);
  const hoursAndMins = timeInUTC.split('T')[1]?.substring(8, 14);
  return convertToMins({
    time: addOrSubtractTime(additionalHours, hoursAndMins),
  });
}

function convertTimezoneNew(
  time: string,
  toTimezone: string,
  fromTimezone = 'UTC',
) {
  const defaultDate = moment().format('YYYY-MM-DD'); // Default date
  if (!time.includes('-')) {
    time = `${defaultDate} ${time}`;
  }

  const timeInUTC = dayjs.tz(time, fromTimezone);
  const convertedTime = timeInUTC.tz(toTimezone);

  return convertedTime.format('HH:mm');
}

function convertDateToUtc({
  startDate,
  endDate,
}: {
  startDate: string;
  endDate: string;
}) {
  const ds = dayjs(startDate).startOf('day');
  const de = dayjs(endDate).endOf('day');
  const convertedStartDate = dayjs.tz(ds, 'UTC').toISOString();
  const convertedEndDate = dayjs.tz(de, 'UTC').toISOString();
  return { convertedStartDate, convertedEndDate };
}

function converHourtToMinutes(time: string) {
  const [hours, minutes] = time.split(':');
  return Number(hours) * 60 + Number(minutes);
}

function setTimeToCurrentDate(time: string) {
  // Split the time string into hours and minutes
  const [hours, minutes]: any = time.split(':');

  // Set the time to the current date
  // eslint-disable-next-line newline-per-chained-call
  return dayjs().hour(hours).minute(minutes).second(0).format();
}

// function convertDateAccourdingToTimezones
// ( date: string, toTimezone: string, fromTimezone = "UTC" ) {
//   // if (Intl.DateTimeFormat().resolvedOptions().timeZone === toTimezone) {
//   //  return time;
//   // }

//   const timeInUTC = dayjs.tz(date, fromTimezone);

//     const convertedTime = timeInUTC.tz(toTimezone);

//     return convertedTime.format();
// }

function convertDateAccordingToTimezones(
  date: string,
  toTimezone: string,
  format = 'HH:mm',
) {
  return dayjs(date).tz(toTimezone, false).format(format);
}

const convertMinutesToHours = ({ minutes }: { minutes: any }) => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  // Pad the minutes with a leading zero if it's less than 10
  const formattedMinutes = remainingMinutes.toString().padStart(2, '0');

  return `${hours}:${formattedMinutes}`;
};

const convertTimeToMinutes = (time: string) => {
  const [hours, minutes] = time.split(':');
  return Number(hours) * 60 + Number(minutes);
};

function convertTimeToMinsInPatches(
  st: number,
  et: number,
  toTimezone: string,
) {
  const defaultDate = '2024-01-01T00:00:00Z'; // Default date

  // const startUTC = dayjs.utc(defaultDate).add(st, 'minute');
  // const endUTC = dayjs.utc(defaultDate).add(et, 'minute');
  // const start = dayjs.tz(startUTC, 'UTC').tz(toTimezone);
  // const end = dayjs.tz(endUTC, 'UTC').tz(toTimezone);
  const startUTC = moment(defaultDate).utc().add(st, 'minutes');
  const endUTC = moment(defaultDate).utc().add(et, 'minutes');
  const start = moment(startUTC).utc().tz(toTimezone);
  const end = moment(endUTC).utc().tz(toTimezone);

  const result = [];

  // Check if the end time is on the next day
  if (
    // eslint-disable-next-line operator-linebreak
    start.format('HH:mm') > end.format('HH:mm')
  ) {
    result.push({
      startTime: convertTimeToMinutes(start.format('HH:mm')),
      endTime: convertTimeToMinutes('24:00'),
    });
    result.push({
      startTime: convertTimeToMinutes('00:00'),
      endTime: convertTimeToMinutes(end.add(1, 'day').format('HH:mm')),
    });
  } else {
    result.push({
      startTime: convertTimeToMinutes(start.format('HH:mm')),
      endTime: convertTimeToMinutes(end.format('HH:mm')),
    });
  }

  return result;
}
// seconds to 0
function chngTimeToZeroSeconds(date: any) {
  if (date instanceof Date) {
    date.setSeconds(0);
    return date;
  }
  return date;
}

const utcTimeToUtcMinutes = ({ date }: { date: string }) => {
  const minutes = moment(date).utc().get('minutes');
  const hours = moment(date).utc().get('hours');
  const hoursInMins = hours * 60;
  return hoursInMins + minutes;
};

export {
  chngTimeToZeroSeconds,
  utcTimeToUtcMinutes,
  convertDateAccordingToTimezones,
  setTimeToCurrentDate,
  converHourtToMinutes,
  convertTimezoneNew,
  convertTimeToUTCMinuets,
  createUtcStringFromDateAndTime,
  isTimeInRanges,
  convertMinutesToHours,
  convertTimeToMinsInPatches,
  convertDateToUtc,
};

// The logged-in user's timezone ("Asia/Karachi-1" -> "Asia/Karachi"). A profile
// without one (e.g. an admin account created without a timezone) falls back to
// the browser's timezone, so pages that wait for a timezone (teacher dashboard,
// upcoming sessions) still load instead of staying empty.
export const userTimezone = (user: any): string => {
  const profileTimezone = user?.timezone
    || user?.Admin?.timezone
    || user?.Agent?.timezone
    || user?.Hr?.timezone
    || user?.MainScheduler?.timezone
    || user?.Scheduler?.timezone
    || user?.Student?.timezone
    || user?.Teacher?.timezone
    || user?.LmsManager?.timezone;
  if (profileTimezone) return String(profileTimezone).split('-')[0];
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/London';
  } catch {
    return 'Europe/London';
  }
};
