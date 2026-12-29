import {
 Button, DatePicker, Image, Tabs,
} from 'antd';
import React, { useState } from 'react';
import { TabsProps } from 'antd/lib';
import { useRouter } from 'next/router';
import TeacherSelect from '../../Shared/TeacherSelect/TeacherSelect';
import StudentSelect from './StudentSelect';
import DemoCourseSelect from './DemoCourseSelect';
import UnAttemptedAssessmentList from './UnAttemptedAssessmentList';
import { useStore } from '../../../store/store';
import AgentSelect from './AgentSelect';

const { RangePicker } = DatePicker;

function UnAttemptedAssessments() {
  const role = useStore((state: any) => state.userRole);
  const [studentId, setStudentId] = useState<any>();
  const [selectedTeacherId, setSelectedTeacherId] = useState<any>(null);
  const [selectedTeacherName, setSelectedTeacherName] = useState<any>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<any>(null);
  const [selectedAgentName, setSelectedAgentName] = useState<any>(null);
  const [courseId, setCourseId] = useState<any>();
  const [startDate, setStartDate] = useState<any>();
  const [endDate, setEndDate] = useState<any>();

  const router = useRouter();

  const dateChange = (dates: any) => {
    if (dates) {
      const [start, end] = dates;
      setStartDate(start);
      setEndDate(end);
    } else {
      setStartDate(null);
      setEndDate(null);
    }
  };

  const items: TabsProps['items'] = [
    {
      key: '1',
      label: 'Un-attempted Assessment',
      children: (
        <UnAttemptedAssessmentList
          startDate={startDate}
          endDate={endDate}
          studentId={studentId}
          teacherId={selectedTeacherId}
          agentId={selectedAgentId}
          courseId={courseId}
        />
      ),
    },
  ];

  return (
    <div className="bg-white h-full w-full p-5 rounded-[10px] flex flex-col overflow-hidden">
      <div className="pb-7 flex justify-between items-center w-full maxTabletlg:flex-col maxTabletlg:items-start maxTabletlg:gap-y-3">
        <div className="flex items-center w-full max-w-[120px]">
          <Button
            onClick={() => router.back()}
            className="flex items-center gap-1 cursor-pointer !bg-transparent !border-none !shadow-none p-0"
          >
            <Image
              alt="Go back"
              preview={false}
              src="assets/icons/arrowLeft.svg"
              height={20}
              width={20}
            />
            <span>Back</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 maxTabletlg:w-full maxTabletlg:justify-start">
          {role !== 'TEACHER' && (
            <div className="w-[160px] maxTabletlg:flex-1">
              <TeacherSelect
                autoSelectFirst={false}
                teacherId={selectedTeacherId}
                setTeacherId={setSelectedTeacherId}
                teacherName={selectedTeacherName}
                setTeacherName={setSelectedTeacherName}
              />
            </div>
          )}
          {role !== 'TEACHER' && (
            <div className="w-[160px] maxTabletlg:flex-1">
              <AgentSelect
                agentId={selectedAgentId}
                setAgentId={setSelectedAgentId}
                agentName={selectedAgentName}
                setAgentName={setSelectedAgentName}
              />
            </div>
          )}
          <div className="w-[160px] maxTabletlg:flex-1">
            <StudentSelect studentId={studentId} setStudentId={setStudentId} />
          </div>
          <div className="w-[160px] maxTabletlg:flex-1 tablet:min-w-full">
            <DemoCourseSelect course={courseId} setCourse={setCourseId} />
          </div>
          <div className="w-[160px] maxTabletlg:flex-1 tablet:min-w-full">
            <RangePicker
              format="DD-MMM-YYYY"
              onChange={(dates) => dateChange(dates)}
              placeholder={['Start Date', 'End Date']}
              className="customSelect !w-full p-[10px] h-[30px] bg-white rounded-[10px] border-solid border-[1px] border-[#8E8E93]"
            />
          </div>
        </div>
      </div>
      <div className="flex-1 min-h-0 overflow-auto">
        <Tabs defaultActiveKey="1" items={items} className="tabs_lms flex-1 flex flex-col" />
      </div>
    </div>
  );
}

export default UnAttemptedAssessments;
