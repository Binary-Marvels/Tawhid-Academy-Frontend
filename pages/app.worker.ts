/* eslint-disable import/no-anonymous-default-export */
/* eslint-disable no-restricted-globals */
/* eslint-disable consistent-return */
/* eslint-disable no-undef */

// worker.js
/* eslint-disable no-plusplus */
/* eslint-disable function-paren-newline */
/* eslint-disable implicit-arrow-linebreak */
/* eslint-disable operator-linebreak */
import dayjs from 'dayjs';
import { RRule, RRuleSet } from 'rrule';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import moment from 'moment-timezone';
import { FilterTotalStats } from '../store/store.interface';
import { convertTimeToMinsInPatches } from '../utils/timezone.utils';
import {
  normalEndDateToUtc,
  normalStartDateToUtc,
} from '../utils/calender.utils';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);
function isTimeOverlap({
  time1,
  time2,
  bookedSlot,
  freeSlot,
}: {
  time1: string;
  time2: string;
  bookedSlot: any;
  freeSlot: any;
}) {
  if (
    bookedSlot.addDate === freeSlot.addDate &&
    +bookedSlot.teacherId === +freeSlot.teacherId
  ) {
    const format = 'h:mm A'; // Format of the input time strings

    const parseTime = (time: any) => dayjs(time, format);
    // eslint-disable-next-line prefer-const
    let [start1, end1] = time1.split(' - ').map(parseTime);
    // eslint-disable-next-line prefer-const
    let [start2, end2] = time2.split(' - ').map(parseTime);

    // Adjust if end time is on the next day
    if (end1.isBefore(start1)) {
      end1 = end1.add(1, 'day');
    }
    if (end2.isBefore(start2)) {
      end2 = end2.add(1, 'day');
    }

    // Check for overlap
    return start2.isBefore(end1) && start1.isBefore(end2);
  }
  return false;
}

function convertTo24HourFormat(time: any) {
  // Split the time by space to separate the time and the period (AM/PM)
  const [timePart, period] = time.split(' ');
  // eslint-disable-next-line prefer-const
  let [hours, minutes] = timePart.split(':');

  // Convert hours to number to perform calculations
  hours = parseInt(hours, 10);

  // Adjust hours based on AM/PM
  if (period === 'PM' && hours < 12) {
    hours += 12;
  } else if (period === 'AM' && hours === 12) {
    hours = 0;
  }

  // Return the time in 24-hour format
  return `${hours.toString().padStart(2, '0')}:${minutes}`;
}

function compareStartTimes(time1: any, time2: any) {
  // Convert both times to 'Date' objects for today
  const date1 = new Date(`1970-01-01T${convertTo24HourFormat(time1)}Z`);
  const date2 = new Date(`1970-01-01T${convertTo24HourFormat(time2)}Z`);

  // Compare the 'Date' objects
  if (date1 >= date2) {
    return true;
  }
  return false;
}

function compareEndTimes(time1: any, time2: any) {
  // Convert both times to 'Date' objects for today
  const date1 = new Date(`1970-01-01T${convertTo24HourFormat(time1)}Z`);
  const date2 = new Date(`1970-01-01T${convertTo24HourFormat(time2)}Z`);

  // Compare the 'Date' objects
  if (date1 <= date2) {
    return true;
  }
  return false;
}

const isSlotWithinTimeRanges = ({
  slotStart,
  slotEnd,
  multipleTimeRows,
  selectedTimezone,
  day,
}: any) =>
  multipleTimeRows.some((timeRow: any) => {
    // Extract time in 'HH:mm' format
    let isStartSameOrAfter = true;
    let isEndSameOrBefore = true;
    let dayWise = true;
    if (Array.isArray(timeRow?.time) && timeRow?.time[0] !== null) {
      for (let i = 0; i < timeRow.time.length; i++) {
        const time = timeRow.time[i];
        const format = 'hh:mm A';
        const rangeStartTime =
          time && moment(time[0]).tz(selectedTimezone).format(format);
        const rangeEndTime =
          time && moment(time[1]).tz(selectedTimezone).format(format);

        const slotStartTime = moment(slotStart)
          .tz(selectedTimezone)
          .format(format);
        let slotEndTime = moment(slotEnd).tz(selectedTimezone).format(format);

        if (slotEndTime === '12:00 AM') {
          slotEndTime = '11:59 PM';
        }

        // Compare times
        isStartSameOrAfter = compareStartTimes(slotStartTime, rangeStartTime);
        isEndSameOrBefore = compareEndTimes(slotEndTime, rangeEndTime);

        // Break out of loop if both conditions are true
        if (isStartSameOrAfter && isEndSameOrBefore) {
          break;
        }
      }
    }
    if (
      Array.isArray(timeRow?.day) &&
      timeRow?.day[0] !== null &&
      timeRow?.day.length !== 0
    ) {
      dayWise = timeRow.day.includes(day);
    }

    return isStartSameOrAfter && isEndSameOrBefore && dayWise;
  });
const generateFreeSlots = ({
  availableTime,
  startDate,
  endDate,
  tz,
  firstName,
  lastName,
  teacherId,
  avatar,
  multipleTimeRows,
  selectedTimezone,
}: {
  availableTime: any;
  startDate: string;
  endDate: string;
  tz: string;
  firstName: string;
  lastName: string;
  teacherId: number;
  avatar: string;
  multipleTimeRows: any;
  selectedTimezone: string;
}) => {
  const slots: any = [];
  // // Create a rule for each day in the date range
  const dailyRule = new RRule({
    freq: RRule.DAILY,
    dtstart: dayjs(startDate).tz(tz).startOf('day').toDate(),
    until: dayjs(endDate).tz(tz).endOf('day').toDate(),
  });

  dailyRule.all().forEach((dayOrg) => {
    const day = moment(dayOrg).tz(selectedTimezone).toISOString();
    const isSunday = moment(day).format('dddd') === 'Sunday';
    if (!isSunday) {
      availableTime?.forEach((time: any) => {
        let slotStartTime = moment(day)
          .tz(selectedTimezone)
          .set('minutes', time.startTime);
        const slotEndTime = moment(day)
          .tz(selectedTimezone)
          .set('minutes', time.endTime);

        // Generate the slots for this day
        while (slotStartTime.isBefore(slotEndTime)) {
          const slotEnd = moment(slotStartTime)
            .tz(selectedTimezone)
            .add(30, 'minutes');

          let shouldAddSlot = true;

          if (multipleTimeRows.length !== 0) {
            shouldAddSlot = isSlotWithinTimeRanges({
              slotStart: slotStartTime,
              slotEnd,
              multipleTimeRows,
              day: slotStartTime.format('dddd'),
              selectedTimezone,
            });
          }

          if (shouldAddSlot) {
            slots.push({
              addDate: slotStartTime.format('DD-MMM-YYYY'),
              slotStartTime: slotStartTime.format(),
              slotEndTime: slotEnd.format(),
              teacherId,
              day: slotStartTime.format('dddd'),
              time: `${moment(slotStartTime.toISOString())
                .tz(selectedTimezone)
                .format('h:mm A')} - ${moment(slotEnd.toISOString())
                .tz(selectedTimezone)
                .format('h:mm A')}`,
              slot: 'FREE',
              status: 'FREE',
              avatar,
              teacher: `${firstName} ${lastName}`,
              student: null,
              guardian: null,
            });
          }
          slotStartTime = slotEnd;

          // Break the loop if slotStartTime becomes equal to or after slotEndTime
          if (!slotStartTime.isBefore(slotEndTime)) {
            break;
          }
        }
      });
    }
  });

  return slots;
};

const filterSlots = ({
  slots,
  slotTypes,
  statuses,
}: {
  slots: any;
  slotTypes?: string[];
  statuses?: string[];
}) => {
  let filteredSlots = slots;

  if (slotTypes && slotTypes.length !== 0) {
    filteredSlots = filteredSlots?.filter((item: any) =>
      slotTypes?.includes(item?.slot),
    );
  }

  if (statuses && statuses.length !== 0) {
    filteredSlots = filteredSlots?.filter((item: any) =>
      statuses?.includes(item?.status),
    );
  }

  return filteredSlots;
};

const populateStats = ({
  stats,
  combinedSlots,
  filterTotalStats,
  setFilterTotalStats,
}: {
  stats: any;
  combinedSlots: any;
  filterTotalStats: FilterTotalStats[];
  setFilterTotalStats?: (filterStats: FilterTotalStats[]) => void | null;
}) => {
  // Create a map to hold the counts of each status for each sessionType
  const countsMap: any = {};
  // Initialize the map with session types
  stats.forEach((stat: any) => {
    countsMap[stat.sessionType] = {};
  });

  // Populate the countsMap with counts from combinedSlots
  combinedSlots.forEach((slot: any) => {
    const { slot: sessionType, status } = slot;

    if (!countsMap[sessionType]) {
      countsMap[sessionType] = {};
    }
    // Convert the status to a key that matches the target format
    const statusKey = status.toLowerCase();
    if (!countsMap[sessionType][statusKey]) {
      countsMap[sessionType][statusKey] = 0;
    }
    countsMap[sessionType][statusKey]++;
  });

  // Initialize counters
  let currentId = 1;
  let schedulingTotal = 0;
  let completeTotal = 0;
  let teacherNSTotal = 0;
  let studentNSTotal = 0;
  let incompleteTotal = 0;
  let unavailableTotal = 0;
  let freeTotal = 0;

  // Define a helper function to update totals
  const updateTotals = (sessionCounts: any) => {
    Object.entries(sessionCounts).forEach(([status, count]: any) => {
      if (status === 'scheduled') schedulingTotal += count;
      else if (status === 'complete') completeTotal += count;
      else if (status === 'teacher_no_show') teacherNSTotal += count;
      else if (status === 'student_no_show') studentNSTotal += count;
      else if (status === 'incomplete') incompleteTotal += count;
      else if (status === 'unavailable') unavailableTotal += count;
      else if (status === 'free') freeTotal += count;
    });
  };

  // Create resultStats with added totals
  const resultStats = stats.map((stat: any) => {
    const sessionCounts = countsMap[stat.sessionType] || {};
    // Update totals using the helper function
    updateTotals(sessionCounts);

    // Calculate the session total
    const total = Object.values(sessionCounts).reduce(
      (sum: any, count: any) => sum + (count || 0),
      0,
    );

    return {
      key: currentId++,
      sessionType: stat.sessionType,
      ...sessionCounts,
      total,
      ...(stat.sessionType === 'TOTAL'
        ? {
            scheduled: schedulingTotal,
            complete: completeTotal,
            teacher_no_show: teacherNSTotal,
            student_no_show: studentNSTotal,
            incomplete: incompleteTotal,
            unavailable: unavailableTotal,
            free: freeTotal,
            total:
              schedulingTotal +
              completeTotal +
              teacherNSTotal +
              studentNSTotal +
              incompleteTotal +
              unavailableTotal +
              freeTotal,
          }
        : {}),
    };
  });

  let resultFilterStats = filterTotalStats?.map(
    (filterStat: FilterTotalStats) => {
      const statData = resultStats.find(
        (stat: any) => stat.sessionType === filterStat.machingTag,
      );

      if (statData && statData.sessionType !== 'TOTAL') {
        return {
          ...filterStat,
          number: statData.total,
        };
      }

      return filterStat;
    },
  );

  resultFilterStats = resultFilterStats?.map((rfs: any) => {
    const matchedObject = resultStats.find(
      (rs: any) => rs?.sessionType === 'TOTAL',
    );

    if (matchedObject && rfs?.mainTitle && rfs?.mainTitle === 'TOTAL') {
      return {
        ...rfs,
        number: matchedObject[rfs?.machingTag],
      };
    }
    return rfs;
  });
  if (setFilterTotalStats && resultFilterStats) {
    setFilterTotalStats(resultFilterStats);
  }
  return resultStats;
};

const removeOverlappingSlots = ({
  bookedSlots,
  freeSlots,
  slotTypes,
  statuses,
  stats,
  filterTotalStats,
  setFilterTotalStats,
  multipleTimeRows,
  selectedTimezone,
}: {
  bookedSlots: any;
  freeSlots: any;
  slotTypes?: string[];
  statuses?: string[];
  stats: any;
  filterTotalStats: FilterTotalStats[];
  setFilterTotalStats?: (filterStats: FilterTotalStats[]) => void;
  multipleTimeRows: any;
  selectedTimezone: string;
}) => {
  // Create an array to store the combined slots
  let combinedSlots: any = [];

  if (freeSlots?.length !== 0) {
    // Iterate through each teacher's key in the freeSlots object
    Object?.keys(freeSlots)?.forEach((teacherId) => {
      const teacherFreeSlots = freeSlots[teacherId];

      // Iterate through each free slot for this teacher
      teacherFreeSlots.forEach((freeSlot: any) => {
        // eslint-disable-next-line max-len
        // we need to store two
        // free slots of same data if there are two booked slots of
        // same time but change slot type
        // (like std_on_leave and cover_up should be at same time and day)
        const sameTimeBookedSlots = bookedSlots.filter((slot: any) =>
          isTimeOverlap({
            time1: slot.time,
            time2: freeSlot.time,
            bookedSlot: slot,
            freeSlot,
          }),
        );

        if (sameTimeBookedSlots && sameTimeBookedSlots?.length !== 0) {
          sameTimeBookedSlots.forEach((overlappingBookedSlot: any) => {
            // we need to check here whether this booked slot
            //  is already pushed in the combinedSlots
            const slotExisted = combinedSlots.find(
              (slot: any) =>
                slot.addDate === overlappingBookedSlot.addDate &&
                slot.time === overlappingBookedSlot.time &&
                +slot.teacherId === +overlappingBookedSlot.teacherId &&
                slot.slot === overlappingBookedSlot.slot &&
                slot.status === overlappingBookedSlot.status,
            );

            if (!slotExisted) {
              // If there is an overlapping booked slot, add it to the combinedSlots array
              combinedSlots.push(overlappingBookedSlot);
            }
          });
        } else {
          // If there is no overlap, add the free slot to the combinedSlots array
          combinedSlots.push(freeSlot);
        }
      });
    });
  }

  // console.log('combinedSlots===>>>', combinedSlots);
  const sundaySlots = bookedSlots
    ?.filter((bookedSlot: any) => {
      let shouldAddSlot = true;
      if (multipleTimeRows.length !== 0) {
        shouldAddSlot = isSlotWithinTimeRanges({
          slotStart: bookedSlot.slotStartTime,
          slotEnd: bookedSlot.slotEndTime,
          multipleTimeRows,
          day: bookedSlot.day,
          selectedTimezone,
        });
      }

      if (shouldAddSlot && bookedSlot.day === 'Sunday') {
        return bookedSlot;
      }

      return null;
    })
    .filter((s: any) => s !== null);

  // adding sunday slots
  combinedSlots = [...combinedSlots, ...sundaySlots];

  combinedSlots = filterSlots({
    slots: combinedSlots,
    slotTypes,
    statuses,
  });

  // eslint-disable-next-line no-confusing-arrow
  combinedSlots = combinedSlots.sort((a: any, b: any) =>
    dayjs(a.addDate).isAfter(dayjs(b.addDate)) ? 1 : -1,
  );

  const statsResult = populateStats({
    stats,
    combinedSlots,
    filterTotalStats,
    setFilterTotalStats,
  });
  return { combinedSlots, statsResult };
};

function isUniqueSlot(slot: any, index: any, self: any) {
  const uniqueKey = `${slot.addDate}-${slot.time}-${slot.teacherId}-${slot.slot}-${slot.status}`;
  return (
    self.findIndex(
      (s: any) =>
        `${s.addDate}-${s.time}-${s.teacherId}-${s.slot}-${s.status}` ===
        uniqueKey,
    ) === index
  );
}

function checkTimeArray(mtrArray: any) {
  return mtrArray.map((obj: any) => {
    // Check if 'time' is an array and does not consist solely of [null]
    const timeCheck =
      Array.isArray(obj.time) &&
      !(obj.time.length === 1 && obj.time[0] === null);
    return { ...obj, timeCheck };
  });
}

function isTeacherIdInArray(teacherId: any, teachers: any) {
  return teachers.some((teacher: any) => teacher.id === teacherId);
}

function weekdaysArray({
  slotFullTime,
  slotTimezone,
  userTimezone,
}: {
  slotFullTime: any;
  slotTimezone: any;
  userTimezone: any;
}) {
  const utcDate = dayjs(slotFullTime).utc().format('YYYY-MM-DD');

  const demandedDate = dayjs(slotFullTime)
    .utc()
    .tz(userTimezone)
    .format('YYYY-MM-DD');

  const slotTimezoneDate = dayjs(slotFullTime)
    .utc()
    .tz(slotTimezone)
    .format('YYYY-MM-DD');

  if (
    (demandedDate === utcDate && demandedDate < slotTimezoneDate) ||
    (demandedDate === slotTimezoneDate && demandedDate > utcDate)
  ) {
    return [
      RRule.MO,
      RRule.TU,
      RRule.WE,
      RRule.TH,
      RRule.FR,
      // RRule.SA,
      RRule.SU,
    ];
  }
  if (
    (demandedDate === slotTimezoneDate && utcDate > demandedDate) ||
    (utcDate === demandedDate && utcDate > slotTimezoneDate)
  ) {
    return [
      // RRule.MO,
      RRule.TU,
      RRule.WE,
      RRule.TH,
      RRule.FR,
      RRule.SA,
      RRule.SU,
    ];
  }

  return [
    RRule.MO,
    RRule.TU,
    RRule.WE,
    RRule.TH,
    RRule.FR,
    RRule.SA,
    // RRule.SU,
  ];
}

// const slotsFormation = ({
//   parentSlots,
//   startDate,
//   endDate,
//   teachers,
//   slotTypes,
//   statuses,
//   stats,
//   setStats,
//   setFilterTotalStats,
//   filterTotalStats,
//   multipleTimeRows,
//   selectedTimezone,
//   students,
// }: {
//   parentSlots: any;
//   startDate: string;
//   endDate: string;
//   slotTypes: string[] | null;
//   statuses: string[] | null;
//   teachers: any;
//   stats: any;
//   setStats?: any;
//   filterTotalStats: FilterTotalStats[];
//   setFilterTotalStats?: (filterStats: FilterTotalStats[]) => void;
//   multipleTimeRows: any;
//   selectedTimezone: string;
//   students: any;
// }) => {
//   // console.log('parentSlots====>>>', parentSlots);
//   // console.log('startDate, endDate====>>>', startDate, endDate);
//   const slots = parentSlots
//     ?.map((slot: any) => {
//       let slotsArray: any = [];
//       if (slot?.repeat !== 'no-repeat') {
//         // Create an RRuleSet
//         const rruleSet = new RRuleSet();
//         let freq;
//         if (slot?.repeat === 'Weekly') {
//           freq = RRule.WEEKLY;
//         } else if (slot?.repeat === 'Yearly') {
//           freq = RRule.YEARLY;
//         } else if (slot?.repeat === 'Monthly') {
//           freq = RRule.MONTHLY;
//         } else if (slot?.repeat === 'Daily') {
//           freq = RRule.DAILY;
//         }

//         // Add a rule to repeat
//         rruleSet.rrule(
//           new RRule({
//             freq,
//             dtstart: new Date(slot?.addTimeStart),
//             byweekday:
//               freq === RRule.DAILY
//                 ? weekdaysArray({
//                     slotFullTime: slot.addTimeStart,
//                     slotTimezone: slot.timezone,
//                     userTimezone: selectedTimezone,
//                   })
//                 : undefined,
//             until: new Date(slot?.rRuleEnd || endDate),
//           }),
//         );

//         if (slot?.Children?.length !== 0) {
//           const excludeDates = slot?.Children?.map(
//             (child: any) => child?.addTimeStart,
//           );

//           excludeDates?.forEach((date: string) => {
//             rruleSet?.exdate(new Date(date));
//           });
//         }

//         // Calculate occurrences
//         const occurrences = rruleSet
//           .all()
//           .map((date) => {
//             if (moment(date).tz(selectedTimezone).utc().format() >= startDate) {
//               return moment(date).tz(selectedTimezone).format();
//             }

//             return null;
//           })
//           .filter((o: string | null) => o !== null);

//         const commonTeachers = slot?.User?.filter(
//           (user: any) => user.role === 'TEACHER',
//         );

//         slotsArray = commonTeachers
//           ?.flatMap((teacher: any) => {
//             const isTeacherPresent = isTeacherIdInArray(teacher.id, teachers);
//             if (isTeacherPresent) {
//               return occurrences
//                 .map((occurrence: any) => {
//                   const student = slot?.User?.find(
//                     (user: any) => user.role === 'STUDENT',
//                   );
//                   let shouldAddSlot = true;
//                   const slotStartTimeInSelectedTz = occurrence;

//                   // find difference between addTimeStart and addTimeEnd of utc
//                   const diffInMinutes = moment(slot?.addTimeEnd)
//                     .utc()
//                     .diff(slot?.addTimeStart, 'minutes');

//                   const slotEndTimeInSelectedTz = moment(occurrence)
//                     .tz(selectedTimezone)
//                     .add(diffInMinutes, 'minutes')
//                     .format();

//                   const timeInTimeFormat = `${moment(slotStartTimeInSelectedTz)
//                     .tz(selectedTimezone)
//                     .format('h:mm A')} - ${moment(slotEndTimeInSelectedTz)
//                     .tz(selectedTimezone)
//                     .format('h:mm A')}`;

//                   // UTC CONVERSION START
//                   const slotStartTimeInUtc = moment(slotStartTimeInSelectedTz)
//                     .tz(selectedTimezone)
//                     .utc()
//                     .format();
//                   const slotEndTimeInUtc = moment(slotEndTimeInSelectedTz)
//                     .tz(selectedTimezone)
//                     .utc()
//                     .format();
//                   // UTC CONVERSION END

//                   if (
//                     multipleTimeRows.length !== 0 &&
//                     checkTimeArray(multipleTimeRows)
//                   ) {
//                     shouldAddSlot = isSlotWithinTimeRanges({
//                       slotStart: slotStartTimeInSelectedTz,
//                       slotEnd: slotEndTimeInSelectedTz,
//                       multipleTimeRows,
//                       day: moment(occurrence)
//                         .tz(selectedTimezone)
//                         .format('dddd'),
//                       selectedTimezone,
//                     });
//                   }

//                   return shouldAddSlot &&
//                     occurrence >=
//                       moment(startDate).tz(selectedTimezone).format()
//                     ? {
//                         addDate: moment(occurrence)
//                           .tz(selectedTimezone)
//                           .format('DD-MMM-YYYY'),
//                         teacherId: teacher?.id,
//                         users: slot?.User,
//                         parentSlotId: slot.id,
//                         day: moment(`${occurrence}`)
//                           .tz(selectedTimezone)
//                           .format('dddd'),
//                         time: timeInTimeFormat,
//                         slot: slot?.slotType,
//                         status: slot?.status,
//                         avatar:
//                           slot?.User?.find(
//                             (user: any) => user?.role === 'TEACHER',
//                           )?.File?.url || null,
//                         teacher: `${teacher?.firstName} ${teacher?.lastName}`,
//                         student:
//                           student &&
//                           `${student?.firstName} ${student?.lastName}`,
//                         guardian: student?.guardian,
//                         timezone: slot?.timezone,
//                         slotStartTime: slotStartTimeInUtc,
//                         slotEndTime: slotEndTimeInUtc,
//                         courses: slot?.Course,
//                         notes: slot?.notes,
//                       }
//                     : null;
//                 })
//                 .filter((s: any) => s !== null);
//             }
//             return null;
//           })
//           .filter((s: any) => s !== null);
//       } else {
//         const commonTeachers = slot?.User?.filter(
//           (user: any) => user.role === 'TEACHER',
//         );
//         const student = slot?.User?.find(
//           (user: any) => user?.role === 'STUDENT',
//         );

//         let shouldAddSlot = true;

//         if (multipleTimeRows.length !== 0) {
//           shouldAddSlot = isSlotWithinTimeRanges({
//             slotStart: moment(slot?.addTimeStart).tz(selectedTimezone).format(),
//             slotEnd: moment(slot?.addTimeEnd).tz(selectedTimezone).format(),
//             multipleTimeRows,
//             day: moment(slot?.addTimeStart).tz(selectedTimezone).format('dddd'),
//             selectedTimezone,
//           });
//         }
//         if (shouldAddSlot) {
//           slotsArray = commonTeachers
//             ?.map((teacher: any) => {
//               const isTeacherPresent = isTeacherIdInArray(teacher.id, teachers);
//               if (isTeacherPresent) {
//                 return {
//                   addDate: moment(slot?.addTimeStart)
//                     .tz(selectedTimezone)
//                     .format('DD-MMM-YYYY'),
//                   teacherId: teacher?.id,
//                   parentSlotId: slot.id,
//                   users: slot?.User,
//                   day: moment(`${slot?.addTimeStart}`)
//                     .tz(selectedTimezone)
//                     .format('dddd'),
//                   time: `${moment(slot?.addTimeStart)
//                     .tz(selectedTimezone)
//                     .format('h:mm A')} - ${moment(slot?.addTimeEnd)
//                     .tz(selectedTimezone)
//                     .format('h:mm A')}`,
//                   slot: slot?.slotType,
//                   status: slot?.status,
//                   avatar:
//                     slot?.User?.find((user: any) => user?.role === 'TEACHER')
//                       ?.File?.url || null,
//                   teacher: `${teacher?.firstName} ${teacher?.lastName}`,
//                   student:
//                     student && `${student?.firstName} ${student?.lastName}`,
//                   guardian: student?.guardian,
//                   timezone: slot?.timezone,
//                   slotStartTime: moment(slot?.addTimeStart)
//                     .tz(selectedTimezone)
//                     .format(),
//                   slotEndTime: moment(slot?.addTimeEnd)
//                     .tz(selectedTimezone)
//                     .format(),
//                   courses: slot?.Course,
//                   notes: slot?.notes,
//                 };
//               }
//               return null;
//             })
//             ?.filter((s: any) => s !== null);
//         }
//       }
//       return slotsArray;
//     })
//     .flat()
//     .filter(isUniqueSlot);

//   // create free slots only when slotType includes either FREE or contains nothing
//   if (
//     (slotTypes?.includes('FREE') || !slotTypes || slotTypes?.length === 0) &&
//     (statuses?.includes('FREE') || !statuses || statuses?.length === 0) &&
//     (!students || students?.length === 0)
//   ) {
//     const freeSlotsAllTeachers = teachers?.reduce((acc: any, teacher: any) => {
//       const availableTime = convertTimeToMinsInPatches(
//         teacher?.Teacher?.availableTimeStart,
//         teacher?.Teacher?.availableTimeEnd,
//         selectedTimezone,
//       )?.filter((time: any) => time.startTime !== time.endTime);

//       // Generate free slots for each teacher
//       const freeSlots = generateFreeSlots({
//         availableTime,
//         endDate,
//         startDate,
//         tz: selectedTimezone,
//         firstName: teacher?.Teacher?.firstName,
//         lastName: teacher?.Teacher?.lastName,
//         teacherId: teacher?.id,
//         multipleTimeRows,
//         avatar: teacher?.File?.url || null,
//         selectedTimezone,
//       });

//       // Add the slots to the accumulator object under the teacher's ID
//       acc[teacher?.id] = freeSlots;
//       return acc;
//     }, {});

//     const result = removeOverlappingSlots({
//       bookedSlots: slots,
//       freeSlots: freeSlotsAllTeachers,
//       ...(slotTypes ? { slotTypes } : {}),
//       ...(statuses ? { statuses } : {}),
//       stats,
//       filterTotalStats,
//       setFilterTotalStats,
//       multipleTimeRows,
//       selectedTimezone,
//     });

//     setStats(result.statsResult);
//     return result.combinedSlots;
//   }

//   // stat handling if there are no free slots
//   setStats(
//     populateStats({
//       stats,
//       combinedSlots: slots,
//       filterTotalStats,
//       setFilterTotalStats,
//     }),
//   );

//   // eslint-disable-next-line no-confusing-arrow
//   let result = slots.sort((a: any, b: any) =>
//     dayjs(a.addDate).isAfter(dayjs(b.addDate)) ? 1 : -1,
//   );

//   result = filterSlots({
//     slots: result,
//     ...slotTypes,
//     ...statuses,
//   });

//   return result;
// };

export default () => {
  self.addEventListener('message', (e: any) => {
    if (!e) {
      return [];
    }
    const {
      parentSlots: pSlot,
      summaryDateRange,
      selectedTimezone: timeZone,
      slotTypes: types,
      statuses: status,
      responseTeachers,
      stats: stat,
      filterTotalStats: filter,
      mtrToServer,
      teachers: tech,
      students: stu,
    } = e.data;

    const slotsFormation = ({
      parentSlots,
      startDate,
      endDate,
      teachers,
      slotTypes,
      statuses,
      stats,
      setStats,
      setFilterTotalStats,
      filterTotalStats,
      multipleTimeRows,
      selectedTimezone,
      students,
    }: {
      parentSlots: any;
      startDate: string;
      endDate: string;
      slotTypes: string[] | null;
      statuses: string[] | null;
      teachers: any;
      stats: any;
      setStats?: any;
      filterTotalStats: FilterTotalStats[];
      setFilterTotalStats?: (filterStats: FilterTotalStats[]) => void;
      multipleTimeRows: any;
      selectedTimezone: string;
      students: any;
    }) => {
      // console.log('parentSlots====>>>', parentSlots);
      // console.log('startDate, endDate====>>>', startDate, endDate);
      const slots = parentSlots
        ?.map((slot: any) => {
          let slotsArray: any = [];
          if (slot?.repeat !== 'no-repeat') {
            // Create an RRuleSet
            const rruleSet = new RRuleSet();
            let freq;
            if (slot?.repeat === 'Weekly') {
              freq = RRule.WEEKLY;
            } else if (slot?.repeat === 'Yearly') {
              freq = RRule.YEARLY;
            } else if (slot?.repeat === 'Monthly') {
              freq = RRule.MONTHLY;
            } else if (slot?.repeat === 'Daily') {
              freq = RRule.DAILY;
            }

            // Add a rule to repeat
            rruleSet.rrule(
              new RRule({
                freq,
                dtstart: new Date(slot?.addTimeStart),
                byweekday:
                  freq === RRule.DAILY
                    ? weekdaysArray({
                        slotFullTime: slot.addTimeStart,
                        slotTimezone: slot.timezone,
                        userTimezone: selectedTimezone,
                      })
                    : undefined,
                until: new Date(slot?.rRuleEnd || endDate),
              }),
            );

            if (slot?.Children?.length !== 0) {
              const excludeDates = slot?.Children?.map(
                (child: any) => child?.addTimeStart,
              );

              excludeDates?.forEach((date: string) => {
                rruleSet?.exdate(new Date(date));
              });
            }

            // Calculate occurrences
            const occurrences = rruleSet
              .all()
              .map((date) => {
                if (
                  moment(date).tz(selectedTimezone).utc().format() >= startDate
                ) {
                  return moment(date).tz(selectedTimezone).format();
                }

                return null;
              })
              .filter((o: string | null) => o !== null);

            const commonTeachers = slot?.User?.filter(
              (user: any) => user.role === 'TEACHER',
            );

            slotsArray = commonTeachers
              ?.flatMap((teacher: any) => {
                const isTeacherPresent = isTeacherIdInArray(
                  teacher.id,
                  teachers,
                );
                if (isTeacherPresent) {
                  return occurrences
                    .map((occurrence: any) => {
                      const student = slot?.User?.find(
                        (user: any) => user.role === 'STUDENT',
                      );
                      let shouldAddSlot = true;
                      const slotStartTimeInSelectedTz = occurrence;

                      // find difference between addTimeStart and addTimeEnd of utc
                      const diffInMinutes = moment(slot?.addTimeEnd)
                        .utc()
                        .diff(slot?.addTimeStart, 'minutes');

                      const slotEndTimeInSelectedTz = moment(occurrence)
                        .tz(selectedTimezone)
                        .add(diffInMinutes, 'minutes')
                        .format();

                      const timeInTimeFormat = `${moment(
                        slotStartTimeInSelectedTz,
                      )
                        .tz(selectedTimezone)
                        .format('h:mm A')} - ${moment(slotEndTimeInSelectedTz)
                        .tz(selectedTimezone)
                        .format('h:mm A')}`;

                      // UTC CONVERSION START
                      const slotStartTimeInUtc = moment(
                        slotStartTimeInSelectedTz,
                      )
                        .tz(selectedTimezone)
                        .utc()
                        .format();
                      const slotEndTimeInUtc = moment(slotEndTimeInSelectedTz)
                        .tz(selectedTimezone)
                        .utc()
                        .format();
                      // UTC CONVERSION END

                      if (
                        multipleTimeRows.length !== 0 &&
                        checkTimeArray(multipleTimeRows)
                      ) {
                        shouldAddSlot = isSlotWithinTimeRanges({
                          slotStart: slotStartTimeInSelectedTz,
                          slotEnd: slotEndTimeInSelectedTz,
                          multipleTimeRows,
                          day: moment(occurrence)
                            .tz(selectedTimezone)
                            .format('dddd'),
                          selectedTimezone,
                        });
                      }

                      return shouldAddSlot &&
                        occurrence >=
                          moment(startDate).tz(selectedTimezone).format()
                        ? {
                            addDate: moment(occurrence)
                              .tz(selectedTimezone)
                              .format('DD-MMM-YYYY'),
                            teacherId: teacher?.id,
                            users: slot?.User,
                            parentSlotId: slot.id,
                            day: moment(`${occurrence}`)
                              .tz(selectedTimezone)
                              .format('dddd'),
                            time: timeInTimeFormat,
                            slot: slot?.slotType,
                            status: slot?.status,
                            avatar:
                              slot?.User?.find(
                                (user: any) => user?.role === 'TEACHER',
                              )?.File?.url || null,
                            teacher: `${teacher?.firstName} ${teacher?.lastName}`,
                            student:
                              student &&
                              `${student?.firstName} ${student?.lastName}`,
                            guardian: student?.guardian,
                            timezone: slot?.timezone,
                            slotStartTime: slotStartTimeInUtc,
                            slotEndTime: slotEndTimeInUtc,
                            courses: slot?.Course,
                            notes: slot?.notes,
                          }
                        : null;
                    })
                    .filter((s: any) => s !== null);
                }
                return null;
              })
              .filter((s: any) => s !== null);
          } else {
            const commonTeachers = slot?.User?.filter(
              (user: any) => user.role === 'TEACHER',
            );
            const student = slot?.User?.find(
              (user: any) => user?.role === 'STUDENT',
            );

            let shouldAddSlot = true;

            if (multipleTimeRows.length !== 0) {
              shouldAddSlot = isSlotWithinTimeRanges({
                slotStart: moment(slot?.addTimeStart)
                  .tz(selectedTimezone)
                  .format(),
                slotEnd: moment(slot?.addTimeEnd).tz(selectedTimezone).format(),
                multipleTimeRows,
                day: moment(slot?.addTimeStart)
                  .tz(selectedTimezone)
                  .format('dddd'),
                selectedTimezone,
              });
            }
            if (shouldAddSlot) {
              slotsArray = commonTeachers
                ?.map((teacher: any) => {
                  const isTeacherPresent = isTeacherIdInArray(
                    teacher.id,
                    teachers,
                  );
                  if (isTeacherPresent) {
                    return {
                      addDate: moment(slot?.addTimeStart)
                        .tz(selectedTimezone)
                        .format('DD-MMM-YYYY'),
                      teacherId: teacher?.id,
                      parentSlotId: slot.id,
                      users: slot?.User,
                      day: moment(`${slot?.addTimeStart}`)
                        .tz(selectedTimezone)
                        .format('dddd'),
                      time: `${moment(slot?.addTimeStart)
                        .tz(selectedTimezone)
                        .format('h:mm A')} - ${moment(slot?.addTimeEnd)
                        .tz(selectedTimezone)
                        .format('h:mm A')}`,
                      slot: slot?.slotType,
                      status: slot?.status,
                      avatar:
                        slot?.User?.find(
                          (user: any) => user?.role === 'TEACHER',
                        )?.File?.url || null,
                      teacher: `${teacher?.firstName} ${teacher?.lastName}`,
                      student:
                        student && `${student?.firstName} ${student?.lastName}`,
                      guardian: student?.guardian,
                      timezone: slot?.timezone,
                      slotStartTime: moment(slot?.addTimeStart)
                        .tz(selectedTimezone)
                        .format(),
                      slotEndTime: moment(slot?.addTimeEnd)
                        .tz(selectedTimezone)
                        .format(),
                      courses: slot?.Course,
                      notes: slot?.notes,
                    };
                  }
                  return null;
                })
                ?.filter((s: any) => s !== null);
            }
          }
          return slotsArray;
        })
        .flat()
        .filter(isUniqueSlot);

      // console.log('slots===>>>', slots);

      // create free slots only when slotType includes either FREE or contains nothing
      if (
        (slotTypes?.includes('FREE') ||
          !slotTypes ||
          slotTypes?.length === 0) &&
        (statuses?.includes('FREE') || !statuses || statuses?.length === 0) &&
        (!students || students?.length === 0)
      ) {
        const freeSlotsAllTeachers = teachers?.reduce(
          (acc: any, teacher: any) => {
            const availableTime = convertTimeToMinsInPatches(
              teacher?.Teacher?.availableTimeStart,
              teacher?.Teacher?.availableTimeEnd,
              selectedTimezone,
            )?.filter((time: any) => time.startTime !== time.endTime);

            // Generate free slots for each teacher
            const freeSlots = generateFreeSlots({
              availableTime,
              endDate,
              startDate,
              tz: selectedTimezone,
              firstName: teacher?.Teacher?.firstName,
              lastName: teacher?.Teacher?.lastName,
              teacherId: teacher?.id,
              multipleTimeRows,
              avatar: teacher?.File?.url || null,
              selectedTimezone,
            });

            // Add the slots to the accumulator object under the teacher's ID
            acc[teacher?.id] = freeSlots;
            return acc;
          },
          {},
        );

        const result = removeOverlappingSlots({
          bookedSlots: slots,
          freeSlots: freeSlotsAllTeachers,
          ...(slotTypes ? { slotTypes } : {}),
          ...(statuses ? { statuses } : {}),
          stats,
          filterTotalStats,
          setFilterTotalStats,
          multipleTimeRows,
          selectedTimezone,
        });

        setStats(result.statsResult);
        return result.combinedSlots;
      }

      // stat handling if there are no free slots
      setStats(
        populateStats({
          stats,
          combinedSlots: slots,
          filterTotalStats,
          setFilterTotalStats,
        }),
      );

      // eslint-disable-next-line no-confusing-arrow
      let result = slots.sort((a: any, b: any) =>
        dayjs(a.addDate).isAfter(dayjs(b.addDate)) ? 1 : -1,
      );

      result = filterSlots({
        slots: result,
        ...slotTypes,
        ...statuses,
      });

      return result;
    };

    const slotsFormatted = slotsFormation({
      parentSlots: pSlot,
      startDate: normalStartDateToUtc({
        date: moment(summaryDateRange[0].format()).format('YYYY-MM-DD'),
        selectedTimezone: timeZone,
      }),
      endDate: normalEndDateToUtc({
        date: moment(summaryDateRange[1].format()).format('YYYY-MM-DD'),
        selectedTimezone: timeZone,
      }),
      slotTypes: types,
      statuses: status,
      ...(tech ? { teachers: tech } : { teachers: responseTeachers }),
      stats: stat,

      filterTotalStats: filter,
      multipleTimeRows: mtrToServer,
      selectedTimezone: timeZone,
      students: stu,
    });
    postMessage(slotsFormatted);
  });
};
