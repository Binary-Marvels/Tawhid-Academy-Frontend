/* eslint-disable newline-per-chained-call */
/* eslint-disable implicit-arrow-linebreak */
import dayjs from 'dayjs';
import moment from 'moment-timezone';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

const timeStringToNumber = ({ time }: { time: string }) => {
  // Use parse method with the input format specified
  const value = dayjs(time, 'HH:mm');

  // Check if the value is valid before getting the hour
  if (value.isValid()) {
    return value.hour();
  }
  return NaN;
};

const chooseRoles = (slotTypeValue: string) => {
  let roles: string[];

  if (slotTypeValue === 'REGULAR') {
    roles = ['TEACHER'];
  } else if (slotTypeValue === 'DEMO') {
    roles = ['TEACHER'];
  } else if (slotTypeValue === 'COVER_UP') {
    roles = ['TEACHER'];
  } else if (slotTypeValue === 'TRAINING') {
    roles = ['TEACHER'];
  } else if (slotTypeValue === 'INTERVIEW') {
    roles = ['TEACHER', 'HR'];
  } else if (slotTypeValue === 'MEETING') {
    roles = ['ADMIN', 'TEACHER', 'HR', 'AGENT', 'SCHEDULER', 'MAIN_SCHEDULER', 'LMS_MANAGER'];
  } else if (slotTypeValue === 'BREAK') {
    roles = ['ADMIN', 'TEACHER', 'HR', 'AGENT', 'SCHEDULER', 'MAIN_SCHEDULER'];
  } else if (slotTypeValue === 'RAMADAN_BREAK') {
    roles = ['ADMIN', 'TEACHER', 'HR', 'AGENT', 'SCHEDULER', 'MAIN_SCHEDULER'];
  } else if (slotTypeValue === 'LEAVE') {
    roles = ['ADMIN', 'TEACHER', 'HR', 'AGENT', 'SCHEDULER', 'MAIN_SCHEDULER'];
  } else {
    roles = [];
  }
  return roles;
};

const dataFromFormation = ({
  dataFrom,
  view,
}: {
  dataFrom: string;
  view: string;
}) => {
  if (view === 'DAILY') {
    return dayjs(dataFrom, 'MMMM D, YYYY').format('DD-MMM-YYYY');
  }
  if (view === 'MONTHLY') {
    return dayjs(dataFrom, 'MMMM YYYY').startOf('month').format('DD-MMM-YYYY');
  }
  if (view === 'YEARLY') {
    const firstPartOfYearly = dataFrom.split(' – ')[0];
    return dayjs(firstPartOfYearly, 'MMMM YYYY')
      .startOf('year')
      .format('DD-MMM-YYYY');
  }
  if (view === 'WEEKLY') {
    const firstPartOfWeekly = dataFrom.split(' – ')[0];
    const matchResult = dataFrom.match(/, (\d{4})$/);

    if (matchResult && matchResult[1]) {
      const yearOfWeekly = matchResult[1];
      return dayjs(
        `${firstPartOfWeekly}, ${yearOfWeekly}`,
        'MMM D, YYYY',
      ).format('DD-MMM-YYYY');
    }
    throw new Error('Year not found in dataFrom string');
  }

  return 0;
};

const slotsFromTo = ({
  dataFrom,
  view,
  userTimezone,
}: {
  dataFrom: string;
  view: string;
  userTimezone: string | undefined;
}) => {
  const dataFromValue = dataFrom || dayjs().format('DD-MMM-YYYY');
  const date = dataFromFormation({ dataFrom: dataFromValue, view });
  const orgDate = moment(date);

  let startDate: any = '';
  let endDate: any = '';
  if (view === 'MONTHLY' && userTimezone) {
    const tempDate = moment()
      .tz(userTimezone)
      .startOf('day')
      .set('date', orgDate.get('date'))
      .set('month', orgDate.get('month'))
      .set('year', orgDate.get('year'));

    startDate = moment(tempDate.format())
      .tz(userTimezone)
      .startOf('month')
      .utc()
      .format();

    // Add 1 day to move from Sunday to Monday
    endDate = moment(tempDate.format())
      .tz(userTimezone)
      .endOf('month')
      .utc()
      .format();
  } else if (view === 'WEEKLY' && userTimezone) {
    const tempDate = moment
      .tz(
        {
          year: orgDate.get('year'),
          month: orgDate.get('month'),
          date: orgDate.get('date'),
        },
        userTimezone,
      )
      .startOf('day');
    // const tempDate = moment()
    //   .tz(userTimezone)
    //   .startOf('day')
    //   .set('date', orgDate.get('date'))
    //   .set('month', orgDate.get('month'))
    //   .set('year', orgDate.get('year'));

    startDate = moment(tempDate.format())
      .tz(userTimezone)
      .startOf('week')
      .utc()
      .format();

    // Add 1 day to move from Sunday to Monday
    endDate = moment(tempDate.format())
      .tz(userTimezone)
      .endOf('week')
      .utc()
      .format(); // Adjust the end of the week accordingly
  } else if (view === 'DAILY' && userTimezone) {
    const tempDate = moment()
      .tz(userTimezone)
      .startOf('day')
      .set('date', orgDate.get('date'))
      .set('month', orgDate.get('month'))
      .set('year', orgDate.get('year'));

    startDate = moment(tempDate.format())
      .tz(userTimezone)
      .startOf('day')
      .utc()
      .format();

    endDate = moment(tempDate.format())
      .tz(userTimezone)
      .endOf('day')
      .utc()
      .format();
  }

  return { startDate, endDate };
};

const getTitleOfSelectedTimezone = (value: any, tzArray: any) =>
  tzArray.reduce((acc: any, tz: any) => {
    if (acc) {
      return acc;
    }

    const tzValue = tz.value.split('-')[0];

    if (tzValue === value) {
      return tz.title;
    }

    if (tz.children) {
      const titleFromChildren = getTitleOfSelectedTimezone(value, tz.children);
      return titleFromChildren || acc;
    }

    return acc;
  }, null);

const tzToUtcConvertorForCreateSlot = ({
  timeStr,
  timezone: slot_tz,
  orgDate,
}: {
  timeStr: string;
  timezone: string;
  orgDate: string;
}) => {
  const hours = +timeStr.split('T')[1].substring(0, 2);
  const minutes = +timeStr.split('T')[1].substring(5, 3);

  const temp = moment(orgDate)
    .tz(slot_tz)
    .add(hours, 'hours')
    .add(minutes, 'minutes')
    .format();

  return moment(temp).utc().format();
};

const tzToUtcConvertorForAvUser = ({
  timeStr,
  timezone: slot_tz,
  orgDate,
}: {
  timeStr: string | null;
  timezone: string;
  orgDate: string;
}) => {
  const hours = timeStr && +timeStr.split(' ')[1].substring(0, 2);
  const minutes = timeStr && +timeStr.split(' ')[1].substring(5, 3);

  const temp = moment(orgDate)
    .tz(slot_tz)
    .add(hours, 'hours')
    .add(minutes, 'minutes')
    .format();

  return moment(temp).utc().format();
};

const timeIntoMins = ({
  timeStr,
  timezone: tz,
  orgDate,
}: {
  timeStr: string | null;
  timezone: string;
  orgDate: string;
}) => {
  const dateInUtc = tzToUtcConvertorForAvUser({
    timeStr,
    timezone: tz,
    orgDate,
  });
  const mins = moment(dateInUtc).utc().get('minutes');
  const hours = moment(dateInUtc).utc().get('hours');

  return mins + hours * 60;
};

const tzToUtcConvertor = ({
  timeStr,
  timezone: slot_tz,
  orgDate,
}: {
  timeStr: string;
  timezone: string;
  orgDate: string;
}) => {
  const hours = +timeStr.split('T')[1].substring(0, 2);
  const minutes = +timeStr.split('T')[1].substring(5, 3);
  const date = +orgDate.split('T')[0].substring(8, 10);

  const temp = moment(orgDate)
    .tz(slot_tz)
    .startOf('day')
    .add(hours, 'hours')
    .add(minutes, 'minutes')
    .set('date', date)
    .format();

  return moment(temp).utc().format();
};

const normalStartDateToUtc = ({
  date,
  selectedTimezone,
}: {
  date: string;
  selectedTimezone: string;
}) => {
  const startOfDay = moment.tz(date, selectedTimezone).startOf('day');
  return startOfDay.utc().format();
};

const normalEndDateToUtc = ({
  date,
  selectedTimezone,
}: {
  date: string;
  selectedTimezone: string;
}) => {
  const endOfDay = moment.tz(date, selectedTimezone).endOf('day');
  return endOfDay.utc().format();
};

const timeConvertorToUtc = ({
  selectedTimezone,
  slotTimezone,
  time,
}: {
  selectedTimezone: string;
  slotTimezone: string;
  time: string;
}) => {
  const day = moment(time).tz(selectedTimezone).get('day');

  const addTimeStart = moment(time)
    .tz(selectedTimezone)
    .tz(slotTimezone)
    .set('day', day)
    .utc()
    .format();

  return addTimeStart;
};

const addDateToUtcPerTz: any = ({
  date,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  selectedTimezone,
  timezone: slot_tz,
  timeChange = false,
}: {
  date: string;
  selectedTimezone: string;
  timezone: string;
  timeChange?: boolean;
}) => {
  const tz = slot_tz?.split('-')[0];
  // if (timezone === selectedTimezone) {
  //   const orgDate = moment(date).tz(timezone).get('date');
  //   const orgMonth = moment(date).tz(timezone).get('month');
  //   const orgYear = moment(date).tz(timezone).get('year');

  //   return moment()
  //     .tz(timezone)
  //     .set('date', orgDate)
  //     .set('month', orgMonth)
  //     .set('year', orgYear)
  //     .startOf('day')
  //     .utc()
  //     .format();
  // }

  const orgDate = moment(date).get('date');
  const orgMonth = moment(date).get('month');
  const orgYear = moment(date).get('year');
  if (timeChange) {
    return moment(date).tz(tz).startOf('day').utc().format();
  }
  return moment()
    .tz(tz)
    .set('date', orgDate)
    .set('month', orgMonth)
    .set('year', orgYear)
    .startOf('day')
    .utc()
    .format();
};

export {
  timeStringToNumber,
  chooseRoles,
  timeIntoMins,
  slotsFromTo,
  getTitleOfSelectedTimezone,
  tzToUtcConvertorForAvUser,
  tzToUtcConvertor,
  tzToUtcConvertorForCreateSlot,
  timeConvertorToUtc,
  addDateToUtcPerTz,
  normalStartDateToUtc,
  normalEndDateToUtc,
};
