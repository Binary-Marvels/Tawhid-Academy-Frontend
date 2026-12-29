import { Col, Row } from 'antd';
import React from 'react';
import Head from 'next/head';
import ClassesCompleteGraph from '../../components/Shared/ClassesCompleteGraph/ClassesCompleteGraph';
import Layout from '../../components/Shared/Layout/Layout';
import UserByRoleGraph from '../../components/Graphs/UserByRoleGraph/UserByRoleGraph';
import Statuses from '../../components/Graphs/Statuses/Statuses';
import EmailLogsGraphs from '../../components/Graphs/EmailLogs/EmailLogsGraph';
import CountriesChart from '../../components/Graphs/CountriesChart/CountriesChart';
import AllStatus from '../../components/Graphs/AllStatus/AllStatus';
import ActiveUserGraph from '../../components/Graphs/ActiveUserGraph/ActiveUserGraph';
import LmsFooter from '../../components/Shared/LmsFooter/LmsFooter';
import TopPerformingCoursesGraph from '../../components/Graphs/TopPerformingCoursesGraph/TopPerformingCoursesGraph';
import TopRankedTeacherGraph from '../../components/Graphs/TopRankedTeacherGraph/TopRankedTeacherGraph';
// import TopRankedStudentGraph from '../../components
// /Graphs/TopRankedStudentGraph/TopRankedStudentGraph';
import StudentDashboard from '../../components/StudentDashboard/StudentDashboard';

function Index() {
  const data = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(data);
  const getMe = parsedDataUser?.User;

  if (getMe?.role === 'STUDENT') {
    return (
      <Layout>
        <Head>
          <title>{`Dashboard - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
        </Head>
        <StudentDashboard />
      </Layout>
    );
  }

  return (
    <Layout>
      <Head>
        <title>{`Dashboard - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="leading-[18px] text-[24px] font-medium py-3 px-3 tablet:leading-[16px] tablet:text-[22px] mobile:leading-[14px] mobile:text-[20px]">Dashboard</div>
      <div className="flex justify-center items-center w-full">
        <Row className="flex justify-start items-start w-full h-full tabletlg:!h-[full] tabletlg:!justify-center tabletlg:!items-center">
          <Col
            xs={24}
            sm={24}
            md={24}
            lg={24}
            xl={24}
            xxl={24}
            className="flex justify-start items-start flex-col overflow-hidden w-full h-full"
          >
            {/* {user === 'ADMIN' && <ActiveUsersCards />} */}
            <Row gutter={[10, 10]} className="flex justify-center items-center w-full my-[10px]">
              {/* Teacher Salary Graph */}
              {/* {(getMe?.role === 'ADMIN'
                || getMe?.role === 'MAIN_SCHEDULER') && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={24}
                  xl={8}
                  xxl={8}
                  className="flex justify-center items-center w-full"
                >
                  <TeacherSalaryGraph />
                </Col>
              )} */}
              {/* User by Roles Graph */}
              {(getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER') && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={24}
                  xl={getMe?.role === 'MAIN_SCHEDULER' ? 12 : 16}
                  xxl={getMe?.role === 'MAIN_SCHEDULER' ? 12 : 16}
                  // xl={16}
                  // xxl={16}
                  className="flex justify-center items-center w-full"
                >
                  <UserByRoleGraph />
                </Col>
              )}
              {/* Our Top Performing Course Graph */}
              {getMe?.role === 'ADMIN' && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={24}
                  xl={8}
                  xxl={8}
                  className="flex justify-center items-center w-full "
                >
                  <TopPerformingCoursesGraph />
                </Col>
              )}
              {/* Students By Country Graph */}
              {(getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER') && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={24}
                  xl={getMe?.role === 'MAIN_SCHEDULER' ? 12 : 12}
                  xxl={getMe?.role === 'MAIN_SCHEDULER' ? 12 : 12}
                  className="flex justify-center items-center w-full"
                >
                  <CountriesChart />
                </Col>
              )}
              {/* Online / Offline Users Graph */}
              {/* {(getMe?.role === 'ADMIN'
                || getMe?.role === 'HR'
                || getMe?.role === 'MAIN_SCHEDULER'
                || getMe?.role === 'SCHEDULER') && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={24}
                  xl={(getMe?.role === 'HR' || getMe?.role === 'SCHEDULER') ? 24
 : getMe?.role === 'MAIN_SCHEDULER' ? 12 : 8}
                  xxl={(getMe?.role === 'HR' || getMe?.role === 'SCHEDULER') ? 24
 : getMe?.role === 'MAIN_SCHEDULER' ? 12 : 8}
                  className="flex justify-center items-center w-full"
                >
                  <OnlineOfflineUserGraph />
                </Col>
              )} */}
              {/* Upcoming Session Graph */}
              {/* {(getMe?.role === 'ADMIN'
                || getMe?.role === 'STUDENT'
                || getMe?.role === 'TEACHER') && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={12}
                  xl={12}
                  xxl={12}
                  className="flex justify-center items-center w-full "
                >
                  <UpcomingSessionGraph />
                </Col>
              )} */}
              {/* Email Logs Graph */}
              {getMe?.role === 'ADMIN' && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={24}
                  xl={12}
                  xxl={12}
                  className="flex justify-center items-center w-full"
                >
                  <EmailLogsGraphs />
                </Col>
              )}
              {/* Top Performing Teacher Graph */}
              {getMe?.role === 'ADMIN' && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={24}
                  xl={12}
                  xxl={12}
                  className="flex justify-center items-center w-full "
                >
                  <TopRankedTeacherGraph />
                </Col>
              )}
              {/* Top Performing Student Graph */}
              {/* {getMe?.role === 'ADMIN' && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={24}
                  xl={12}
                  xxl={12}
                  className="flex justify-center items-center w-full"
                >
                  <TopRankedStudentGraph />
                </Col>
              )} */}
              {/* Active / Inactive Users Graph */}
              {(getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER') && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={24}
                  xl={12}
                  xxl={12}
                  className="flex justify-center items-center w-full "
                >
                  <ActiveUserGraph />
                </Col>
              )}
              {/* Slot Status Graph */}
              <Col
                xs={24}
                sm={24}
                md={24}
                lg={24}
                xl={24}
                xxl={24}
                className="flex justify-center items-center w-full"
              >
                {/* <StatusGraph /> */}
                <AllStatus />
              </Col>
              {/* Complete Classes Graph */}
              <Col
                xs={24}
                sm={24}
                md={24}
                // lg={16}
                // xl={16}
                // xxl={16}
                lg={
                  getMe?.role === 'HR'
                  || getMe?.role === 'STUDENT'
                  || getMe?.role === 'TEACHER'
                  || getMe?.role === 'AGENT'
                  || getMe?.role === 'SCHEDULER'
                    ? 12
                    : 16
                }
                xl={
                  getMe?.role === 'HR'
                  || getMe?.role === 'STUDENT'
                  || getMe?.role === 'TEACHER'
                  || getMe?.role === 'AGENT'
                  || getMe?.role === 'SCHEDULER'
                    ? 12
                    : 16
                }
                xxl={
                  getMe?.role === 'HR'
                  || getMe?.role === 'STUDENT'
                  || getMe?.role === 'TEACHER'
                  || getMe?.role === 'AGENT'
                  || getMe?.role === 'SCHEDULER'
                    ? 12
                    : 16
                }
                className="flex justify-center items-center w-full "
              >
                <ClassesCompleteGraph />
              </Col>
              {/* Demo Graph */}
              {(getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER') && (
                <Col
                  xs={24}
                  sm={24}
                  md={24}
                  lg={8}
                  xl={8}
                  xxl={8}
                  className="flex justify-center items-center w-full"
                >
                  <Statuses />
                </Col>
              )}
            </Row>
          </Col>
          <Col xs={24} sm={24} md={24} lg={24} xl={24} xxl={24}>
            <div className="w-full h-full mt-[-65px] tabletlg:!mt-[-40px]">
              <LmsFooter />
            </div>
          </Col>
        </Row>
      </div>
    </Layout>
  );
}

export default Index;
