import React, { useRef } from 'react';
import TeacherSessionPage from './TeacherSessionPage';

function TeacherSession() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="w-full h-full overflow-hidden">
      <div className="w-full h-full overflow-y-hidden bg-[#FFFFFF] border relative mt-[3px] rounded-b-[10px]">
        <div ref={containerRef} className="w-full h-full p-[30px] mobile:p-[15px] overflow-y-auto">
          <TeacherSessionPage containerRef={containerRef} />
        </div>
      </div>
    </div>
  );
}

export default TeacherSession;
