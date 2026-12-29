import { useQuery } from 'react-query';
import { getEnrllementByUserId } from '../services/viewProfile';
import { mushafStudentProgress } from '../services/mushaf';

// Whether a student (picked by user id on the student dashboard) is enrolled in the mushaf,
// with their mushaf progress. The mushaf apis take the Student id, so it is looked up first
// (same query as the dashboard's profile header, so it comes from the cache).
const useStudentMushafEnrollment = (userId?: number | null) => {
  const { data: enrollmentData, isLoading: isStudentLoading } = useQuery(
    ['get-enrollement-by-user-id', userId],
    () => getEnrllementByUserId({ userId: userId as any }),
    { enabled: !!userId, refetchOnWindowFocus: false },
  );
  const studentId: number | undefined = enrollmentData?.user?.Student?.id;

  // "Enrollment not found!" when the student has no mushaf course
  const {
    data: progress, isLoading: isProgressLoading, error,
  } = useQuery(
    ['student-mushaf-progress', studentId],
    () => mushafStudentProgress(studentId as number),
    { enabled: !!studentId, retry: false, refetchOnWindowFocus: false },
  );
  const errorMessage: string | undefined = (error as any)?.response?.data?.message;

  return {
    studentId,
    progress,
    isLoading: !!userId && (isStudentLoading || (!!studentId && isProgressLoading)),
    isEnrolled: !!progress,
    isNotEnrolled: /enrollment not found/i.test(errorMessage ?? ''),
    errorMessage,
  };
};

export default useStudentMushafEnrollment;
