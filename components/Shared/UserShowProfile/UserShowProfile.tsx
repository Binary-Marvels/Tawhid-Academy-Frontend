/* eslint-disable no-nested-ternary */
import { Tag } from 'antd';
import React from 'react';

function UserShowProfile({ user }: { user: any }) {
  // console.log("user", user);

  let userData;
  if (user?.role === 'STUDENT') {
    userData = user?.Student?.CourseEnrollment?.map((course: any) => course.Teacher);
  } else if (user?.role === 'TEACHER') {
    userData = user?.Teacher?.StudentBySlots;
  } else if (user?.role === 'SCHEDULER') {
    userData = user?.Scheduler?.Teacher;
  } else if (user?.role === 'MAIN_SCHEDULER') {
    userData = user?.MainScheduler?.Scheduler;
  }

  return (
    <div className="flex justify-center items-center w-full flex-col ">
      <div className=" flex justify-center items-center w-full  text-[18px] font-[500] !text-text_color mb-[15px] ">
        <div className="w-full px-[12px] tablet:text-center">
          {`Assigned ${
            user?.role === 'STUDENT' || user?.role === 'SCHEDULER'
              ? 'Teacher'
              : user?.role === 'TEACHER'
              ? 'Student'
              : user?.role === 'MAIN_SCHEDULER'
              ? 'Scheduler'
              : ''
          }`}
        </div>
      </div>
      <div className="flex  justify-start items-center w-full flex-wrap px-[12px]   gap-[5px]  overflow-scroll h-full max-h-[150px]">
        {userData
          && userData.map((item: any) => (
            <div key={item?.id} className="flex justify-center items-center">
              <Tag
                className="flex justify-center  items-center h-[25px] text-[12px]  font-[500]"
                color="#F1AB16"
              >
                {`${item?.firstName} ${item?.lastName}`}
              </Tag>
            </div>
          ))}
      </div>
    </div>
  );
}

export default UserShowProfile;
