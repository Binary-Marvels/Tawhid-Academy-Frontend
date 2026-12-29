import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import EditAssessmentForm from './EditAssessmentForm';
import DemoCourseSelect from './DemoCourseSelect';

function EditAssessment() {
  const router = useRouter();
  const { i: assessmentId, di: demoCourseId, t: demoCourseTitle }: any = router.query;
  const [course, setCourse] = useState<any>(null);

  useEffect(() => {
    if (demoCourseId && demoCourseTitle) {
      setCourse({
        value: Number(demoCourseId),
        label: demoCourseTitle,
      });
    }
  }, [demoCourseId, demoCourseTitle]);

  return (
    <div className="bg-white h-full w-full p-5 rounded-[10px] flex flex-col">
      <div className="pb-7 flex justify-between items-center w-full mobile:flex-col mobile:items-start mobile:gap-y-2">
        <h2 className="text-[22px] leading-[25px] font-medium">Edit Assessment Form</h2>
        <DemoCourseSelect course={course} setCourse={setCourse} />
      </div>
      <div className="flex-1 overflow-y-auto pr-2">
        <EditAssessmentForm courseId={course?.value} assessmentId={Number(assessmentId)} />
      </div>
    </div>
  );
}

export default EditAssessment;
