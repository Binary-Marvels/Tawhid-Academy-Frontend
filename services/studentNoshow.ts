import { axios } from '../utils/axios';

const getStudentNoShowSlots = ({
  userId,
  startDate,
  endDate,
  skip,
  take,
  isConverted,
  status,
  isWorkingHours,
  selectedTimezone,
}: {
  userId?: number | null | undefined;
  startDate: any;
  endDate: any;
  skip: number;
  take: number;
  isWorkingHours: boolean;
  selectedTimezone: any;
  isConverted: boolean;
  status: 'STUDENT_NO_SHOW' | 'TEACHER_NO_SHOW' | 'COMPLETE' | 'DEMO' | 'DEMO_CONVERTED';
}) => axios
    .get(`/slot/student-no-show/${userId}`, {
      params: {
        startDate,
        endDate,
        take,
        skip,
        isWorkingHours,
        isConverted,
        status,
        selectedTimezone,
      },
    })
    .then((response: any) => response.data);

const exampleFunction = () => null;

export { getStudentNoShowSlots, exampleFunction };
