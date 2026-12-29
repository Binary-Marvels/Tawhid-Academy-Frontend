/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

// const getSummary = async ({
//   startDate,
//   endDate,
//   teachers,
//   slotTypes,
//   statuses,
//   multipleTimeRows,
//   students,
//   skipTeachers,
//   takeTeachers,
//   selectedTimezone,
//   isWorkingHours,
//   ignoreArchivedUsers,
// }: {
//   startDate: string;
//   endDate: string;
//   teachers?: string[];
//   students?: any[];
//   slotTypes?: string[];
//   statuses?: string[];
//   multipleTimeRows?: any;
//   skipTeachers: number;
//   takeTeachers: number;
//   selectedTimezone: string;
//   isWorkingHours: boolean;
//   ignoreArchivedUsers?: boolean;
// }) =>
//   await axios
//     .get(`/summary`, {
//       params: {
//         startDate,
//         endDate,
//         teachers,
//         students,
//         slotTypes,
//         statuses,
//         multipleTimeRows,
//         skipTeachers,
//         takeTeachers,
//         ignoreArchivedUsers,
//         selectedTimezone,
//         isWorkingHours,
//       },
//     })
//     .then((res: any) => res.data);

const getSummary = async ({
  startDate,
  endDate,
  teachers,
  students,
  agents,
  slotTypes,
  statuses,
  multipleTimeRows,
  skipTeachers,
  takeTeachers,
  selectedTimezone,
  isWorkingHours,
  ignoreArchivedUsers,
  skipSlotOperation,
}: {
  startDate: string;
  endDate: string;
  teachers?: string[];
  students?: any[];
  agents?: any[];
  slotTypes?: string[];
  statuses?: string[];
  multipleTimeRows?: any;
  skipTeachers: number;
  takeTeachers: number;
  selectedTimezone: string;
  isWorkingHours: boolean;
  ignoreArchivedUsers?: boolean;
  skipSlotOperation?: number;
}) => {
  try {
    const skip = skipSlotOperation !== undefined ? skipSlotOperation : skipTeachers;
    const response = await axios.get(`/summary`, {
      params: {
        startDate,
        endDate,
        teachers,
        students,
        agents,
        slotTypes,
        statuses,
        multipleTimeRows,
        skipTeachers: skip,
        takeTeachers,
        ignoreArchivedUsers,
        selectedTimezone,
        isWorkingHours,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching summary:', error);
    throw error; // rethrow the error for further handling
  }
};

const dummy = () => {};

export { getSummary, dummy };
