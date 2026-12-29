import React, { useEffect, useState } from 'react';
import { Col, Image, Row } from 'antd';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useQuery } from 'react-query';
import useWindowSize from '../../../../hooks/windowDimensions';
import { getUserMe } from '../../../../services/viewProfile';
import { useStore } from '../../../../store/store';
import { userTimezone } from '../../../../utils/timezone.utils';

const paths = [
  { id: 1, name: 'Dashboard', route: '/dashboard' },
  { id: 2, name: 'User', route: '/users?tab=ALL' },
  {
    id: 3,
    name: 'LMS',
    route: '/subjects',
    activeRoutes: ['/subjects', '/courses', '/units', '/lessons', '/quizzes', '/rating-questions', '/system-feedback'],
  },
  { id: 4, name: 'Reports', route: `/reports?key=salary` },
  { id: 5, name: 'Events', route: '/event' },
];

const TeacherAccessPath = [
  { id: 1, name: 'Dashboard', route: '/teacher-profile' },
  { id: 3, name: 'Students', route: '/users?tab=STUDENT' },
];
const agentAccessPath = [
  ...TeacherAccessPath,
  {
    id: 4,
    name: 'LMS',
    route: '/subjects',
    activeRoutes: ['/subjects', '/courses', '/units', '/lessons', '/quizzes', '/activities'],
  },
];
const studentAccessPath = [
  { id: 1, name: 'Dashboard', route: '/dashboard' },
  { id: 4, name: 'Teachers', route: '/users?tab=TEACHER' },

  { id: 2, name: 'Calander', route: '/calender' },
  {
    id: 3,
    name: 'LMS',
    route: '/subjects',
    activeRoutes: ['/subjects', '/courses', '/units', '/lessons', '/quizzes', '/rating-questions', '/system-feedback'],
  },

  // { id: 4, name: 'Reports', route: `/reports?key=salary` },
  { id: 5, name: 'Settings', route: `/view-profile` },
  // { id: 6, name: 'Events', route: '/event' },
];
const schedulerAccessPath = [
  { id: 1, name: 'Dashboard', route: '/dashboard' },
  // { id: 3, name: 'Students', route: '/users?tab=STUDENT' },
];

const lmsManagerAccessPath = [
  { id: 1, name: 'Dashboard', route: '/teacher-profile' },
  {
    id: 2,
    name: 'LMS',
    route: '/subjects',
    activeRoutes: ['/subjects', '/courses', '/units', '/lessons', '/quizzes', '/rating-questions', '/system-feedback'],
  },
  { id: 3, name: 'Users', route: '/users?tab=TEACHER' },
  { id: 4, name: 'Reports', route: `/reports?key=salary` },
  { id: 5, name: 'Settings', route: '/view-profile' },
];

interface LayoutHeaderProps {
  toggleSidebar: () => void;
}

function LayoutHeader({ toggleSidebar }: LayoutHeaderProps) {
  const { asPath } = useRouter();
  const { width } = useWindowSize();
  const [showHeader, setShowHeader] = useState<any>([]);
  const setSelectedTimezone = useStore((state: any) => state?.setSelectedTimezone);
  const selectedTimezone = useStore((state: any) => state?.selectedTimezone);

  const { data: userData } = useQuery(['getMe'], () => getUserMe(), {
    onSuccess(res: any) {
      if (selectedTimezone) return; // ❌ Don't overwrite if already set

      // the profile's timezone, or the browser's when the profile has none
      setSelectedTimezone(userTimezone(res)); // ✅ Set only if state was empty
    },
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (userData?.role === 'AGENT') {
      setShowHeader(agentAccessPath);
    } else if (userData?.role === 'TEACHER') {
      setShowHeader(TeacherAccessPath);
    } else if (userData?.role === 'STUDENT') {
      setShowHeader(studentAccessPath);
    } else if (userData?.role === 'LMS_MANAGER') {
      setShowHeader(lmsManagerAccessPath);
    } else if (userData?.role === 'MAIN_SCHEDULER'
      || userData?.role === 'SCHEDULER') {
      setShowHeader(schedulerAccessPath);
    } else {
      setShowHeader(paths);
    }
  }, [userData]);

  return (
    <div className="tabletlg:mb-3">
      <div className="flex justify-center items-center w-full fixed top-0 left-0 right-0">
        <div className="flex items-center w-full h-[55px] bg-[#ffffff] px-[7px] mobile:pt-2">
          <Row className="w-full flex justify-between items-center" gutter={[8, 8]}>
            <Col xxl={4} xl={4} lg={4} md={8} sm={8} xs={8}>
              <div className="flex items-center justify-start w-full gap-x-[10px]">
                <div>
                  {width <= 992 && (
                    <Image
                      alt=""
                      src="/assets/icons/collapse_btn.svg"
                      preview={false}
                      height={40}
                      width={40}
                      className="cursor-pointer"
                      onClick={toggleSidebar}
                    />
                  )}
                </div>
                <div className="flex justify-center items-center ml-4 tablet:ml-0 !h-[39px] !w-[165px]">
                  <Image
                    src="/assets/images/headerLogo.svg"
                    preview={false}
                    className="object-contain !h-[39px] !w-[165px]"
                    alt="logo"
                  />
                </div>
              </div>
            </Col>
            <Col
              xxl={16}
              xl={16}
              lg={16}
              md={0}
              sm={0}
              xs={0}
              className="flex justify-center items-center w-full tabletlg:hidden"
            >
              <div className="flex w-full max-w-[350px] ml-3 gap-[40px] justify-center items-center font-bold text-[13px] !text-text_color cursor-pointer">
                {showHeader?.map((val: any) => {
                  let href;
                  if (val?.route === '/view-profile') {
                    href = `/view-profile?userId=${userData?.id}&userRole=${userData?.role}`;
                  } else {
                    href = val?.route;
                  }

                  // eslint-disable-next-line max-len
  //                 const isActive = val?.activeRoutes?.some((r: string) => asPath?.startsWith(r));
  // asPath?.startsWith(val?.route);
  const isActive = val?.activeRoutes?.some((r: string) => asPath?.startsWith(r))
  || asPath?.startsWith(val?.route);
                  return (
                    <Link key={val?.id} href={href}>
                      <a
                        href={href}
                        className={
                          isActive
                            ? '!text-[#000000] !font-bold text-[14px] !cursor-not-allowed'
                            : '!text-[#576974] hover:!text-[#000000] !font-normal text-[14px]'
                        }
                      >
                        {val?.name}
                      </a>
                    </Link>
                  );
                })}
              </div>
            </Col>

            {/* This is col we use for search */}
            <Col
              xxl={4}
              xl={4}
              lg={4}
              md={10}
              sm={10}
              xs={10}
              className="flex justify-end items-center w-full"
            />
          </Row>
        </div>
      </div>
    </div>
  );
}

export default LayoutHeader;
