/* eslint-disable max-len */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-nested-ternary */
import {
 Menu, Image, Divider, Checkbox,
} from 'antd';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { useQuery } from 'react-query';
import { useStore } from '../../../../store/store';
import { layoutRoutes, smallLayoutRoutes } from '../../../../utils/layoutRoutes';
import { baseurl } from '../../../../utils/axios';
import NotificationCounter from '../LayoutHeader/NotificationCounter';
import {
  convertSmallLayoutToItems,
  getOpenKeyFromPath,
  renderMenuItem,
} from '../../../../utils/layoutMenuItems';
import { LayoutSidebarProps } from '../LayoutInterface.interface';
import Setting from '../Setting/Setting';
import CreateUser from '../CreateUser/CreateUser';
import AddSlot from '../AddSlot/AddSlot';
import Logout from '../Logout/Logout';
import CustomTimezone from '../CustomTimezone/CustomTimezone';
import Timezone from '../Timezone/Timezone';
import AddNew from '../AddNew/AddNew';
import { getCheckQuizRequests } from '../../../../services/quiz';
import { getInprogressAssessments } from '../../../../services/demoCourse';
import { getReferrals } from '../../../../services/referFriend';

function LayoutSidebar({
  data,
  isDrawer = false,
  toggleNotifications,
  loggedInUserRole,
  setIsSidebarOpen,
  isSidebarOpen,
}: LayoutSidebarProps) {
  const router = useRouter();
  const path = router?.pathname?.split('?')[0];
  const [routes, setRoutes] = useState([]);
  const [smallLayoutRoute, setLayoutRoute] = useState([]);
  const [activeTimezone, setActiveTimezone] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [urlChangeKey, setUrlChangeKey] = useState(0);
  const [autoClose, setAutoClose] = useState<boolean>(
    () => localStorage.getItem('sidebarAutoClose') !== 'false',
  );
  const setUserRole = useStore((state: any) => state.setUserRole);

  const selectedTimezone = useStore((state: any) => state?.selectedTimezone);
  const [activeSmallKey, setActiveSmallKey] = useState<string | null>(() => {
    const match = smallLayoutRoutes({ selectedTimezone })?.find((item: any) => item?.activeRoute?.some((route: string) => path?.startsWith(route?.split('?')[0])));
    return match?.name ?? null;
  });

  // Fetch user data from localStorage
  const getData: any = localStorage.getItem('toheeda-academy');
  const getMe = JSON.parse(getData);

  const roleMap: Record<string, string> = {
    STUDENT: 'Student',
    AGENT: 'Agent',
    TEACHER: 'Teacher',
    HR: 'Hr',
    SCHEDULER: 'Scheduler',
    MAIN_SCHEDULER: 'MainScheduler',
    ADMIN: 'Admin',
    LMS_MANAGER: 'LmsManager',
  };

  const userRole = roleMap[data?.role] ?? null;
  const userData = userRole && data?.role ? (data as any)[userRole] : undefined;
  const userId = data?.id;

  // eslint-disable-next-line max-len
  const filterRoutes = (routesArray: any[], role: string) => routesArray?.reduce((acc: any[], route: any) => {
      const newRoute = { ...route };

      if (newRoute?.children) {
        newRoute.children = filterRoutes(newRoute.children, role);
      }

      // ✅ Filter childrenTwo by role too
      if (newRoute?.childrenTwo) {
        newRoute.childrenTwo = newRoute.childrenTwo.filter((child: any) => child?.allowedRoles?.includes(role));
      }

      if (
        newRoute?.allowedRoles?.includes(role)
        || (newRoute?.children && newRoute?.children?.length > 0)
        || (newRoute?.childrenTwo && newRoute?.childrenTwo?.length > 0) // ✅ keep if childrenTwo has valid items
      ) {
        acc.push(newRoute);
      }
      return acc;
    }, []);

  const layoutRoutesList = layoutRoutes({ selectedTimezone });
  const currentOpenKey = getOpenKeyFromPath(path, layoutRoutesList);

  const filteredRoutesToShow = useMemo(() => {
    if (!routes?.length || !activeSmallKey) return [];
    return routes.filter((item: any) => item?.name === activeSmallKey);
  }, [routes, activeSmallKey]);

  const [openKeys, setOpenKeys] = useState<string[]>(() => {
    const keys = [];

    if (currentOpenKey) {
      keys.push(currentOpenKey);
    }

    if (!keys.includes('Supplications')) {
      keys.push('Supplications');
    }

    return keys;
  });

  useEffect(() => {
    if (!getMe?.User?.role) return;

    const layoutFunctions = [
      {
        getRoutes: layoutRoutes,
        setRouteState: setRoutes,
      },
      {
        getRoutes: smallLayoutRoutes,
        setRouteState: setLayoutRoute,
      },
    ];

    layoutFunctions?.forEach(({ getRoutes, setRouteState }) => {
      const filteredRoutes: any = filterRoutes(getRoutes({ selectedTimezone }), getMe?.User?.role);
      setRouteState(filteredRoutes);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getMe?.User?.role, selectedTimezone]);

  const onOpenChange = (keys: string[]) => {
    setOpenKeys(keys);
  };

  useEffect(() => {
    const keys = [];

    if (currentOpenKey) {
      keys.push(currentOpenKey);
    }

    if (currentOpenKey !== 'Supplications') {
      keys.push('Supplications');
    }

    setOpenKeys(keys);
  }, [currentOpenKey, activeSmallKey]);

  useEffect(() => {
    setActiveTab(path);
  }, [router, path]);

  const getUncheckedQuizCount = async () => {
    const res = await getCheckQuizRequests({
      skip: 0,
      take: 1,
    });

    return res?.count || 0;
  };

  const getUnAttemptedAssessmentCount = async () => {
    const res = await getInprogressAssessments({
      skip: 0,
      take: 1,
      slotStatus: 'COMPLETE',
    });

    return res?.count || 0;
  };

  const getReferFriendCount = async () => {
    const res = await getReferrals({
      skip: 0,
      take: 1,
      viewed: false,
    });

    return res?.count || 0;
  };

  const useRealtimeUncheckedQuizCount = (userIdSocket: number) => {
    const { data: dataSocket = 0, refetch } = useQuery(
      ['uncheckedQuizCount', userIdSocket],
      getUncheckedQuizCount,
      {
        enabled: !!userIdSocket && getMe?.User?.role !== 'STUDENT',
      },
    );

    useEffect(() => {
      if (!userIdSocket) return undefined; // ✅ make return consistent

      const socket = io(`${baseurl()}/notifications`, {
        transports: ['websocket'],
      });

      socket.on('connect', () => {
        socket.emit('subscribeToNotifications', userIdSocket);
      });

      socket.on(`notifications-${userIdSocket}`, () => {
        refetch();
      });

      return () => socket.disconnect();
    }, [userIdSocket, refetch]);

    return dataSocket;
  };

  const useRealtimeUnAttemptedAssessmentCount = (userIdSocket: number) => {
    const { data: dataSocket = 0, refetch } = useQuery(
      ['unAttemptedAssessmentCount', userIdSocket],
      getUnAttemptedAssessmentCount,
      {
        enabled: !!userIdSocket && getMe?.User?.role !== 'STUDENT',
      },
    );

    useEffect(() => {
      if (!userIdSocket) return undefined; // ✅ make return consistent

      const socket = io(`${baseurl()}/notifications`, {
        transports: ['websocket'],
      });

      socket.on('connect', () => {
        socket.emit('subscribeToNotifications', userIdSocket);
      });

      socket.on(`notifications-${userIdSocket}`, () => {
        refetch();
      });

      return () => socket.disconnect();
    }, [userIdSocket, refetch]);

    return dataSocket;
  };

  const useRealtimeReferFriendCount = (userIdSocket: number) => {
    const { data: dataSocket = 0, refetch } = useQuery(
      ['referFriendCount', userIdSocket],
      getReferFriendCount,
      {
        enabled: !!userIdSocket,
      },
    );

    useEffect(() => {
      if (!userIdSocket) return undefined; // ✅ make return consistent

      const socket = io(`${baseurl()}/notifications`, {
        transports: ['websocket'],
      });

      socket.on('connect', () => {
        socket.emit('subscribeToNotifications', userIdSocket);
      });

      socket.on(`notifications-${userIdSocket}`, () => {
        refetch();
      });

      return () => socket.disconnect();
    }, [userIdSocket, refetch]);

    return dataSocket;
  };

  const uncheckedCount = useRealtimeUncheckedQuizCount(getMe?.User?.id);
  const unAttemptedCount = useRealtimeUnAttemptedAssessmentCount(getMe?.User?.id);
  const referFriendCount = useRealtimeReferFriendCount(getMe?.User?.id);

  return (
    <div
      className={`${
        isDrawer ? 'border border-solid border-[#E5E5EA]' : 'border-2 border-solid border-[#E5E5EA]'
      } w-full min-h-[calc(100vh-55px)] flex sidebar overflow-hidden`}
    >
      {/* First Sidebar */}
      <div
        className="w-[92px] h-[calc(100vh-55px)] flex flex-col justify-between border-r border-[#e5e5ea] overflow-y-auto scrollbar-hide"
        style={{ borderRight: '1px solid #e5e5ea' }}
      >
        {/* Scrollable top content */}
        <div className="flex-1">
          <Menu
            mode="inline"
            theme="light"
            selectedKeys={[path]}
            className="bg-transparent w-full px-[11px]"
            items={convertSmallLayoutToItems(
              smallLayoutRoute,
              getMe,
              path,
              setActiveSmallKey,
              router,
            )}
          />
          {!isDrawer && (
            <div
              className="absolute left-[82px] top-[152px] flex items-start cursor-pointer z-50"
              onClick={() => setIsSidebarOpen((prev: any) => !prev)}
            >
              <Image
                src="/assets/icons/sidebar_open_close.svg"
                alt="open_close"
                preview={false}
                className="!z-50 w-[20px] h-[20px]"
              />
            </div>
          )}
        </div>
        {/* Fixed Bottom */}
        <div className="px-[15px] py-3 space-y-2">
          <Timezone
            setActiveTimezone={setActiveTimezone}
            activeTimezone={activeTimezone}
            setIsSidebarOpen={setIsSidebarOpen}
          />
          <Setting loggedInUserRole={loggedInUserRole} path={path} userId={userId} isMobile />
          {getMe?.User?.role !== 'LMS_MANAGER' && getMe?.User?.role !== 'STUDENT' && (
            <NotificationCounter toggleNotifications={toggleNotifications} isMobile />
          )}
          {getMe?.User?.role !== 'STUDENT'
            && getMe?.User?.role !== 'TEACHER'
            && getMe?.User?.role !== 'LMS_MANAGER' && (
              <>
                <CreateUser loggedInUserRole={loggedInUserRole} path={path} isMobile />
                <AddSlot loggedInUserRole={loggedInUserRole} isMobile />
              </>
            )}
          <Logout isMobile />
        </div>
      </div>

      {/* Second Sidebar */}
      <div
        className={`transition-all duration-300 ease-in-out h-[calc(100vh-55px)] flex flex-col justify-between overflow-y-auto bg-white ${
          isSidebarOpen || isDrawer
            ? 'w-[256px] opacity-100 translate-x-0'
            : 'w-0 opacity-0 -translate-x-10'
        }`}
        style={{ minWidth: isSidebarOpen || isDrawer ? '256px' : '0px' }}
      >
        {/* Header */}
        <div
          className={`w-full h-[72px] bg-[#f5f6f8] flex justify-start items-center px-4 shrink-0 ${
            getMe?.User?.role === 'TEACHER' ? 'cursor-pointer' : 'cursor-default'
          }`}
          style={{ border: '1px solid #e6e7ec' }}
          onClick={() => {
            if (getMe?.User?.role === 'TEACHER') {
              router.push(`/view-profile/teacher-profile?userId=${getMe?.User?.id}`);
            }
          }}
        >
          <div className="flex items-center gap-x-3 ">
            <div>
              {data?.File?.url ? (
                <div className="rounded-full w-[40px] h-[40px]">
                  <Image
                    loading="lazy"
                    src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.File?.url}`}
                    alt="post"
                    width="100%"
                    preview={false}
                    height="100%"
                    className="rounded-full object-cover"
                  />
                </div>
              ) : data ? (
                <div className="rounded-full w-[40px] h-[40px] bg-white !text-white marker:h-[50px] text-[24px] font-semibold flex justify-center items-center cursor-pointer px-[10px]">
                  <Image
                    src="/assets/images/headerLogo.svg"
                    preview={false}
                    className="object-contain"
                    alt="logo"
                  />
                </div>
              ) : null}
            </div>
            <div>
              <div className="!text-text_color font-bold text-[16px]">
                {userData ? `${userData?.firstName} ${userData?.lastName}` : data?.username}
              </div>
              <div className="!text-[#83899F] font-normal text-[14px]">
                <div className="!text-[#83899F] font-normal text-[14px] !relative">
                  {data?.role
                    ? `${data?.role
                        ?.split('_')
                        ?.map(
                          // eslint-disable-next-line max-len
                          (word: string) => word?.charAt(0)?.toUpperCase() + word?.slice(1)?.toLowerCase(),
                        )
                        ?.join(' ')} Dashboard`
                    : ''}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 px-[10px] sidebarSubMenu">
          <div>
            {routes.length > 0 && (
              <Menu
                key={urlChangeKey}
                mode="inline"
                theme="light"
                openKeys={openKeys}
                onOpenChange={onOpenChange}
                selectedKeys={[path]}
                className="bg-transparent !h-full w-full"
              >
                {filteredRoutesToShow?.map((item: any) => {
                  if (item?.allowedRoles?.includes(getMe?.User?.role)) {
                    return renderMenuItem(
                      item,
                      activeTab,
                      getMe,
                      router,
                      setUrlChangeKey,
                      setUserRole,
                      uncheckedCount,
                      unAttemptedCount,
                      referFriendCount,
                    );
                  }
                  return null;
                })}

                {filteredRoutesToShow?.length > 0 && (
                  <div className="px-4">
                    <Divider style={{ margin: '10px 0' }} />
                  </div>
                )}
              </Menu>
            )}

            <div>
              {/* Add New */}
              {getMe?.User?.role !== 'STUDENT'
                && getMe?.User?.role !== 'TEACHER'
                && getMe?.User?.role !== 'SCHEDULER' && (
                  <div>
                    {getMe?.User?.role !== 'LMS_MANAGER'
                      && (currentOpenKey === 'Users' || path === '/create-account') && (
                        <>
                          <div className="flex justify-start items-center p-[10px] pl-10">
                            <div className="text-[#5C5E64] font-medium text-sm">Add New</div>
                          </div>
                          <AddNew
                            path={path}
                            title="Add New User"
                            url="/create-account"
                            prefix="/assets/icons/userNew2.svg"
                            prefixActive="/assets/icons/userNew2White.svg"
                            suffix="/assets/icons/plusGreen.svg"
                            suffixActive="/assets/icons/plusWhite.svg"
                          />
                          <div className="px-4">
                            <Divider style={{ margin: '10px 0' }} />
                          </div>
                        </>
                      )}

                    {currentOpenKey === 'LMS' && getMe?.User?.role !== 'AGENT' && (
                      <>
                        <div className="flex justify-start items-center p-[10px] pl-10">
                          <div className="text-[#5C5E64] font-medium text-sm">Add New</div>
                        </div>
                        <AddNew
                          path={path}
                          title="Add Subject"
                          url="/subjects/add-subject"
                          prefix="/assets/icons/subject.svg"
                          prefixActive="/assets/icons/subjectWhite.svg"
                          suffix="/assets/icons/plusGreen.svg"
                          suffixActive="/assets/icons/plusWhite.svg"
                        />
                        <AddNew
                          path={path}
                          title="Add Course"
                          url="/courses/add-course"
                          prefix="/assets/icons/lms.svg"
                          prefixActive="/assets/icons/lmsWhite.svg"
                          suffix="/assets/icons/plusLightGreen.svg"
                          suffixActive="/assets/icons/plusWhite.svg"
                        />
                        <AddNew
                          path={path}
                          title="Add Unit"
                          url="/units/add-unit"
                          prefix="/assets/icons/unit.svg"
                          prefixActive="/assets/icons/unitWhite.svg"
                          suffix="/assets/icons/plusOrange.svg"
                          suffixActive="/assets/icons/plusWhite.svg"
                        />
                        <AddNew
                          path={path}
                          title="Add Lesson"
                          url="/lessons/add-lesson"
                          prefix="/assets/icons/lesson.svg"
                          prefixActive="/assets/icons/lessonWhite.svg"
                          suffix="/assets/icons/plusFrozen.svg"
                          suffixActive="/assets/icons/plusWhite.svg"
                        />
                        <AddNew
                          path={path}
                          title="Add Quiz"
                          url="/quizzes/add-quiz"
                          prefix="/assets/icons/quiz.svg"
                          prefixActive="/assets/icons/quizWhite.svg"
                          suffix="/assets/icons/plusMagenta.svg"
                          suffixActive="/assets/icons/plusWhite.svg"
                        />
                        <AddNew
                          path={path}
                          title="Add Demo Course"
                          url="/demo-courses/add-demo-course"
                          prefix="/assets/icons/demoCourse.svg"
                          prefixActive="/assets/icons/demoCourseActive.svg"
                          suffix="/assets/icons/plusFrozen.svg"
                          suffixActive="/assets/icons/plusWhite.svg"
                        />
                        <AddNew
                          path={path}
                          title="Add Assessment"
                          url="/demo-courses/add-assessment"
                          prefix="/assets/icons/assessment.svg"
                          prefixActive="/assets/icons/assessmentActive.svg"
                          suffix="/assets/icons/plusLightGreen.svg"
                          suffixActive="/assets/icons/plusWhite.svg"
                        />
                        <AddNew
                          path={path}
                          title="Add Rating Questions"
                          url="/rating-questions/add-questions"
                          prefix="/assets/icons/quiz.svg"
                          prefixActive="/assets/icons/quizWhite.svg"
                          suffix="/assets/icons/plusMagenta.svg"
                          suffixActive="/assets/icons/plusWhite.svg"
                        />
                        {(getMe?.User?.role === 'ADMIN' || getMe?.User?.role === 'LMS_MANAGER') && (
                          <>
                            <AddNew
                              path={path}
                              title="Add Kalma"
                              url="/kalmas/add-kalma"
                              prefix="/assets/icons/kalma.svg"
                              prefixActive="/assets/icons/active-kalma-icon.svg"
                              suffix="/assets/icons/plusGreen.svg"
                              suffixActive="/assets/icons/plusWhite.svg"
                              prefixSize={26}
                            />
                            <AddNew
                              path={path}
                              title="Add Dua"
                              url="/duas/add-dua"
                              prefix="/assets/icons/dua.svg"
                              prefixActive="/assets/icons/active-dua-icon.svg"
                              suffix="/assets/icons/plusLightGreen.svg"
                              suffixActive="/assets/icons/plusWhite.svg"
                              prefixSize={26}
                            />
                          </>
                        )}
                        <Divider className="my-2" />
                      </>
                    )}

                    {currentOpenKey === 'Supplications'
                      && (getMe?.User?.role === 'ADMIN' || getMe?.User?.role === 'LMS_MANAGER') && (
                        <>
                          <div className="flex justify-start items-center p-[10px] pl-10">
                            <div className="text-[#5C5E64] font-medium text-sm">Add New</div>
                          </div>
                          <AddNew
                            path={path}
                            title="Add Kalma"
                            url="/kalmas/add-kalma"
                            prefix="/assets/icons/kalma.svg"
                            prefixActive="/assets/icons/active-kalma-icon.svg"
                            suffix="/assets/icons/plusGreen.svg"
                            suffixActive="/assets/icons/plusWhite.svg"
                            prefixSize={26}
                          />
                          <AddNew
                            path={path}
                            title="Add Dua"
                            url="/duas/add-dua"
                            prefix="/assets/icons/dua.svg"
                            prefixActive="/assets/icons/active-dua-icon.svg"
                            suffix="/assets/icons/plusLightGreen.svg"
                            suffixActive="/assets/icons/plusWhite.svg"
                            prefixSize={26}
                          />
                          <Divider className="my-2" />
                        </>
                      )}
                  </div>
                )}
              {activeTimezone && <CustomTimezone isDrawer={isDrawer} />}
            </div>
          </div>
        </div>

        {/* Auto close toggle */}
        {!isDrawer && (
          <div className="shrink-0 px-6 py-4" style={{ borderTop: '1px solid #e6e7ec ' }}>
            <Checkbox
              checked={autoClose}
              onChange={(e) => {
                setAutoClose(e.target.checked);
                localStorage.setItem('sidebarAutoClose', String(e.target.checked));
              }}
              className="text-[#5C5E64] font-medium text-sm"
            >
              Auto close sidebar
            </Checkbox>
          </div>
        )}

        {/* Fixed Bottom Section */}
        {/* <div className="shrink-0 space-y-2 py-3">
          <div className="flex justify-start items-center p-[10px] pl-6">
            <div className="text-[#5C5E64] font-medium text-sm">Preferences</div>
          </div>
          <Setting
            loggedInUserRole={loggedInUserRole}
            path={path}
            userId={userId}
            isMobile={false}
          />
          {getMe?.User?.role !== 'LMS_MANAGER' && (
            <NotificationCounter toggleNotifications={toggleNotifications} isMobile={false} />
          )}
          {getMe?.User?.role !== 'STUDENT'
            && getMe?.User?.role !== 'TEACHER'
            && getMe?.User?.role !== 'LMS_MANAGER' && (
              <>
                <CreateUser loggedInUserRole={loggedInUserRole} path={path} isMobile={false} />
                <AddSlot loggedInUserRole={loggedInUserRole} isMobile={false} />
              </>
            )}
          <Logout isMobile={false} />
        </div> */}
      </div>
    </div>
  );
}

export default LayoutSidebar;
