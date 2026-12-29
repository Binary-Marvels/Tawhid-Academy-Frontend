import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);
dayjs.extend(timezone);

const getTimezoneAbbreviation = (zone: string) => {
  try {
    const abbreviation = dayjs.tz(dayjs(), zone).format('z');
    // Remove any offset part (e.g., 'GMT+1' to 'GMT')
    const cleanAbbreviation = abbreviation.replace(/([A-Z]+)[+-]\d+/, '$1');
    return cleanAbbreviation;
  } catch (error) {
    return null;
  }
};

export default getTimezoneAbbreviation;
