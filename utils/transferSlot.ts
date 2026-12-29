import moment from 'moment-timezone';

const mergeDateWithTimezone = ({
  addDate,
  time,
  timezone,
}: {
  addDate: string;
  time: string;
  timezone: string;
}) => {
  const addtimeDate = moment(addDate).tz(timezone);
  const startdateDate = moment(time).tz(timezone);
  const resultDate = addtimeDate
    .year(addtimeDate.year())
    .month(addtimeDate.month())
    .date(addtimeDate.date())
    .hour(startdateDate.hour())
    .minute(startdateDate.minute())
    .second(startdateDate.second())
    .millisecond(startdateDate.millisecond());

  return resultDate.toISOString();
};
function dummay() {}

export { dummay, mergeDateWithTimezone };
