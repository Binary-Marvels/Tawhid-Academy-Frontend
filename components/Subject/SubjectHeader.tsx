import {
 Button, Select, Image, Input,
} from 'antd';
import React, { forwardRef } from 'react';
import { useRouter } from 'next/router';
import { SubjectHeaderProps } from '../../interface/subject.interface';

const SubjectHeader = forwardRef<HTMLDivElement, SubjectHeaderProps>(
  ({
 title, selectOptions, buttonText, setSelectedType, searchSubject, setSearchSubject,
}, ref) => {
    const router = useRouter();
    const raw = localStorage.getItem('toheeda-academy') as any;
    const parsedDataUser = JSON.parse(raw);
    const userRole = parsedDataUser?.User?.role;

    return (
      <div
        ref={ref}
        className="h-auto w-full max-w-full flex flex-col bg-[#F7F8FA] items-center rounded-tl-[20px] rounded-tr-[20px] absolute z-[1] p-4 md:px-6 lg:px-8"
      >
        <div className="w-full flex items-center justify-between">
          <div className="flex gap-3 items-center">
            <div className="bg-white h-[40px] w-[40px] rounded-[5px] flex items-center justify-center p-1.5">
              <Image src="/assets/icons/lmsHeader.png" preview={false} />
            </div>
            <p className="text-primary_color font-roboto font-bold text-[15px] leading-[25px]">
              {title}
            </p>
          </div>

          <div className="w-full flex items-center justify-end gap-2">
            <div className="w-full gap-2 flex-wrap justify-end items-center maxTabletlg:hidden flex">
              <Input
                className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
                placeholder="Search Subject"
                value={searchSubject}
                onChange={(e) => setSearchSubject(e?.target?.value)}
                allowClear
              />
              <Select
                className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
                placeholder="Select Subject Type"
                options={selectOptions}
                onChange={(value) => setSelectedType(value)}
                allowClear
              />
            </div>

            {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && (
              <Button
                className="!bg-primary_color hover:!bg-primary_color !text-white py-2 px-4 rounded-[20px] border-transparent flex items-center h-[40px] min-w-[50px] sm:min-w-[90px] md:min-w-[133px] justify-center font-bold leading-[20px] text-[12px]"
                onClick={() => {
                  router.push('/subjects/add-subject');
                }}
              >
                {buttonText}
              </Button>
            )}
          </div>
        </div>

        <div className="w-full gap-2 flex-wrap items-center pt-4 maxTabletlg:flex hidden">
          <Input
            className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
            placeholder="Search Subject"
            value={searchSubject}
            onChange={(e) => setSearchSubject(e?.target?.value)}
            allowClear
          />
          <Select
            className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
            placeholder="Select Subject Type"
            options={selectOptions}
            onChange={(value) => setSelectedType(value)}
            allowClear
          />
        </div>
      </div>
    );
  },
);

SubjectHeader.displayName = 'SubjectHeader';

export default SubjectHeader;
