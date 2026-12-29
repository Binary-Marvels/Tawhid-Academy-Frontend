import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AddAssessmentForm from './AddAssessmentForm';
import DemoCourseSelect from './DemoCourseSelect';

function AddAssessment() {
  const router = useRouter();
  const { i, t }: any = router.query;
  const [course, setCourse] = useState<any>(null);

  useEffect(() => {
    if (i && t) {
      setCourse({
        value: Number(i),
        label: t,
      });
    }
  }, [i, t]);

  return (
    <div className="bg-white h-full w-full p-5 rounded-[10px] flex flex-col">
      <div className="pb-7 flex justify-between items-center w-full mobile:flex-col mobile:items-start mobile:gap-y-2">
        <h2 className="text-[22px] leading-[25px] font-medium">Create Assessment Form</h2>
        <DemoCourseSelect course={course} setCourse={setCourse} />
      </div>
      <div className="flex-1 overflow-y-auto pr-2">
        <AddAssessmentForm courseId={course?.value ? course?.value : course} />
      </div>
    </div>
  );
}

export default AddAssessment;
