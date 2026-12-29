import React from 'react';
import { Col, Row } from 'antd';
import { useQuery } from 'react-query';
import AllClassesCards from '../TeacherProfile/AllClassesCards/AllClassesCards';
import useStudentStore from '../../store/studentStore';
import RateTeacherCard from './Cards/RateTeacherCard';
import RateExperienceCard from './Cards/RateExperienceCard';
import ReferFriendCard from './Cards/ReferFriendCard';
import StudentProgressTable from './Tables/StudentProgressTable';
import ActivitiesCompletedTable from './Tables/ActivitiesCompletedTable';
import AttendanceReportTable from './Tables/AttendanceReportTable';
import { getUserByID } from '../../services/viewProfile';
import { getLoginUser } from '../../utils/loginUser';

function StatsTab() {
  const startDate = useStudentStore((state: any) => state.studentStatStartDate);
  const endDate = useStudentStore((state: any) => state.studentStatEndDate);
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);

  const { loginUserRole, loginUserData } = getLoginUser();
  const studentId = loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId;

  const { data: studentUser } = useQuery(
    ['get-user-by-id', studentId],
    () => getUserByID({ userId: studentId }),
    { enabled: !!studentId },
  );
  const referrerName = studentUser?.user?.Student?.guardianName ?? '';

  return (
    <div className="flex flex-col gap-[15px] w-full">
      <div className="flex flex-col w-full gap-[15px]">
        <div className="w-full flex flex-wrap maxTabletlg:flex-col gap-[10px]">
          <AllClassesCards
            userRole="STUDENT"
            selectedTeacherId={null}
            selectedTeacher={null}
            selectedTeacherName="Your Classes"
            selectedStartDate={startDate}
            selectedEndDate={endDate}
          />
        </div>
      </div>

      <Row gutter={[12, 12]} align="stretch">
        <Col xxl={8} xl={24} lg={24} md={24} sm={24} xs={24}>
          {/* Student Progress TABLE */}
          <StudentProgressTable />
        </Col>
        <Col xxl={8} xl={24} lg={24} md={24} sm={24} xs={24}>
          {/* Activities Completed TABLE */}
          <ActivitiesCompletedTable />
        </Col>
        <Col xxl={8} xl={24} lg={24} md={24} sm={24} xs={24}>
          {/* Attendance Report TABLE */}
          <AttendanceReportTable />
        </Col>
      </Row>

      <Row gutter={[12, 12]}>
        <Col xxl={8} xl={8} lg={24} md={24} sm={24} xs={24}>
          {/* Write a Review CARD */}
          <RateTeacherCard />
        </Col>
        <Col xxl={8} xl={8} lg={24} md={24} sm={24} xs={24}>
          {/* Refer a Friend CARD */}
          <ReferFriendCard userId={studentId} referrerName={referrerName} />
        </Col>
        <Col xxl={8} xl={8} lg={24} md={24} sm={24} xs={24}>
          {/* Feedback CARD */}
          <RateExperienceCard />
        </Col>
      </Row>
    </div>
  );
}

export default StatsTab;
