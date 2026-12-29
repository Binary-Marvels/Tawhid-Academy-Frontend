import React from 'react';
import AttemptedAssessmentList from '../DemoCourses/Assessments/AttemptedAssessmentList';

interface ReportsTabProps {
  studentId: any;
}

function ReportsTab({ studentId }: ReportsTabProps) {
  return (
    <div className="w-full h-full">
      <AttemptedAssessmentList
        studentId={studentId as number}
        teacherId={0}
        agentId={0}
        courseId={0}
        startDate={undefined}
        endDate={undefined}
      />
    </div>
  );
}

export default ReportsTab;
