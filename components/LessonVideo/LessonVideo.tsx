import React from 'react';
import LessonVideoPage from './LessonVideopage/LessonVideoPage';
import LessonPagesHeader from "../Lesson/LessonPagesHeader/LessonPagesHeader";

function LessonVideo() {
  return (
    <div className="w-full h-full overflow-hidden">
      <LessonPagesHeader pageTitle="Lesson video" />
      <div className="w-full h-[calc(100vh-210px)] overflow-y-hidden bg-[#FFFFFF] relative mt-[3px] rounded-bl-[10px]">
        <div className="w-full h-full p-4 overflow-y-auto">
          <LessonVideoPage />
        </div>
      </div>
    </div>
  );
}

export default LessonVideo;
