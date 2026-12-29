/* eslint-disable function-paren-newline */
/* eslint-disable implicit-arrow-linebreak */
import dayjs from 'dayjs';

export const getDaysInMonth = () => {
  // Get the current date
  const date = dayjs();
  // Find out the number of days in the current month
  const daysInMonth = date.daysInMonth();
  // Create an array [1, 2, ..., daysInMonth]
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  return daysArray;
};

export const getWeekDaysStartingFromNextDay = () => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();
  const currentDayIndex = today.getDay(); // 0 (Sun) to 6 (Sat)
  const nextDayIndex = (currentDayIndex + 1) % 7; // Start from the next day
  return days.slice(nextDayIndex).concat(days.slice(0, nextDayIndex));
};

export const getMonthDaysStartingFromNextDay = () => {
  const today = new Date();
  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0,
  ).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => (i + 1).toString());
  return days; // e.g., ["1","2",...,"30","31"]
};
// dummy comment here

// export const getMonthDaysStartingFromNextDay = () => {
//   const today = new Date();
//   const currentDay = today.getDate();
//   const daysInMonth = new Date(
//     today.getFullYear(),
//     today.getMonth() + 1,
//     0,
//   ).getDate();
//   const days = Array.from({ length: daysInMonth }, (_, i) =>
//     (i + 1).toString(),
//   );
//   const nextDayIndex = currentDay % daysInMonth; // Start from the next day
//   return days.slice(nextDayIndex).concat(days.slice(0, nextDayIndex));
// };

// export const getMonthsStartingFromNextMonth = () => {
//   const months = [
//     'Jan',
//     'Feb',
//     'Mar',
//     'Apr',
//     'May',
//     'June',
//     'July',
//     'Aug',
//     'Sep',
//     'Oct',
//     'Nov',
//     'Dec',
//   ];
//   const today = new Date();
//   const currentMonthIndex = today.getMonth(); // 0 (Jan) to 11 (Dec)
//   const nextMonthIndex = (currentMonthIndex + 1) % 12; // Start from the next month
//   return months.slice(nextMonthIndex).concat(months.slice(0, nextMonthIndex));
// };
export const getMonthsStartingFromNextMonth = () => [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
export const getMonthDaysPadded = () => {
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, i) => String(i + 1).padStart(2, '0'));
};
