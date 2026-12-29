import React from 'react';
import CoursesTable from './CourseTable';
// import ReferralCard from "./Cards/ReferralCard";
// import WeeklyAchievementCard from "./Cards/WeeklyAchievementCard";

function ProgressTab() {
  return (
    <div className="flex flex-col gap-[10px] w-full">
      <CoursesTable />

      {/* <div className="w-full flex flex-row tabletlg:flex-col gap-[10px]">
        <div className="flex-1 tabletlg:w-full">
          <ReferralCard />
        </div>
        <div className="flex-1 tabletlg:w-full">
          <WeeklyAchievementCard />
        </div>
      </div> */}
    </div>
  );
}

export default ProgressTab;
