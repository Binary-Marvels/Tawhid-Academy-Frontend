import React from "react";
import CourseCard from "./Cards/CourseCard";
import { assignedCourses } from "../../utils/assignedCoursesData";

export default function AssignedCourses() {
  return (
    <section className="p-4 max-w-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-900">Assigned Courses</h3>
        <span className="text-sm cursor-pointer">View all</span>
      </div>

      <div className="flex gap-4 overflow-x-auto">
        {assignedCourses?.map((course) => (
          <div key={course?.id} className="min-w-[380px]">
            <CourseCard
              imageSrc={course?.imageSrc}
              courseTitle={course?.courseTitle}
              progress={course?.progress}
              completedDate={course?.completedDate}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
