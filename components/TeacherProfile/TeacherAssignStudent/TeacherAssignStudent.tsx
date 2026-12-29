import Link from 'next/link';
import React from 'react';

// Utility function to generate a color based on a unique key (e.g., ID)
const getFixedColor = (key: string | number) => {
  const colors = [
    'bg-[#A60303]',
    'bg-[#0755ba]',
    'bg-[#cc7429]',
    'bg-[#29cc39]',
    'bg-[#005C53]',
    'bg-[#590202]',
    'bg-[#D6D58E]',
    'bg-[#0FC2C0]',
    'bg-[#FF0000]',
    'bg-[#A6BC09]',
    'bg-[#D363FF]',
    'bg-[#45214A]',
    'bg-[#506266]',
    'bg-[#F28705]',
    'bg-[#260101]',
  ];
  const index = typeof key === 'number' ? key % colors.length : key.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
  return colors[index];
};

function TeacherAssignStudent({ students, userRole }: { students: any; userRole: string }) {
  return (
    <div className="flex justify-center items-center flex-col w-full gap-y-[10px]">
      <div className="flex justify-start items-center w-full text-[18px] text-text_color font-medium">
        Assigned Students:
      </div>
      {students?.length > 0 ? (
        <div className="flex justify-start items-center flex-wrap w-full">
          {students.map((item: any) => (
            <div key={item?.id || item?.User?.id} className="p-1">
              {userRole === 'ADMIN' ? (
                <Link
                  href={`/view-profile?userId=${item?.User?.id}&userName=${item?.User?.username}&userRole=${item?.User?.role}`}
                >
                  <div className="cursor-pointer flex flex-row justify-between items-center gap-x-2 border-solid border-2 border-[#f0f3f5] hover:border-primary_color p-1 pr-5 rounded-[30px] shadow-lg hover:bg-[#ebf2fa]">
                    <div
                      className={`flex justify-center items-center h-[30px] w-[30px] p-3 text-white rounded-full ${getFixedColor(item?.id || item?.User?.id)}`}
                    >
                      {item?.firstName?.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="flex justify-center items-center">
                      {`${item?.firstName} ${item?.lastName}`}
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="flex flex-row justify-between items-center gap-x-2 border-solid border-2 border-[#F5F6F7] p-1 pr-5 rounded-[30px] shadow-lg">
                  <div
                    className={`flex justify-center items-center h-[30px] w-[30px] p-3 text-white rounded-full ${getFixedColor(item?.id || item?.User?.id)}`}
                  >
                    {item?.firstName?.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex justify-center items-center">
                    {`${item?.firstName} ${item?.lastName}`}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex justify-start items-center pt-[15px] w-full text-[16px] text-text_color">
          No Students
        </div>
      )}
    </div>
  );
}

export default TeacherAssignStudent;
