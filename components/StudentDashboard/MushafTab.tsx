import React from 'react';
import { Empty, Spin } from 'antd';
import useStudentStore from '../../store/studentStore';
import { getLoginUser } from '../../utils/loginUser';
import useStudentMushafEnrollment from '../../hooks/useStudentMushafEnrollment';
import MushafStudentProgress from '../Mushaf/StudentProgress/MushafStudentProgress';
import BookmarksTab from '../Mushaf/StudentProgress/BookmarksTab';
import QuranComFonts from '../Mushaf/QuranComFonts';

// Student dashboard > Mushaf: the student's quran reading progress (as in the session's
// Student Progress tab) and their bookmarked verses
function MushafTabContent() {
  // a student sees their own progress, staff the student picked on the dashboard
  const { loginUserRole, loginUserData } = getLoginUser();
  const isStudent = loginUserRole === 'STUDENT';
  const pickedUserId = useStudentStore((state: any) => state.selectedStudentId);
  const selectedUserId = isStudent ? loginUserData?.id : pickedUserId;
  const {
    studentId, progress, isLoading, isNotEnrolled, errorMessage,
  } = useStudentMushafEnrollment(selectedUserId);

  if (!selectedUserId) {
    return <Empty description="Select a student to see their Mushaf progress" />;
  }
  if (isLoading) {
    return (
      <div className="w-full flex justify-center py-[40px]">
        <Spin />
      </div>
    );
  }
  if (!progress || !studentId) {
    return (
      <Empty
        description={isNotEnrolled
          ? 'This student is not enrolled in a Mushaf course'
          : errorMessage || 'Could not load the Mushaf progress'}
      />
    );
  }

  return (
    <div className="w-full flex flex-col gap-[24px]">
      <MushafStudentProgress studentId={studentId} />
      {progress.enrollmentId && (
        <div className="w-full flex flex-col gap-[12px]">
          <h2 className="m-0 text-[18px] leading-[22px] font-semibold text-[#202224]">
            Bookmarks
          </h2>
          {/* students can play their bookmarks; only staff remove them */}
          <BookmarksTab enrollmentId={progress.enrollmentId} canRemove={!isStudent} />
        </div>
      )}
    </div>
  );
}

// in quran.com's fonts, like the rest of the Mushaf
function MushafTab() {
  return (
    <QuranComFonts className="w-full">
      <MushafTabContent />
    </QuranComFonts>
  );
}

export default MushafTab;
