/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable max-len */
/* eslint-disable @next/next/no-html-link-for-pages */
import {
  Col, Row, Menu, Image,
} from 'antd';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { lessonLayoutRoutes } from '../../../../../utils/layoutRoutes';
import useLessonStore from '../../../../../store/lesson.store';

// const flexProperties = 'flex items-center justify-center ';
interface LessonLayoutSidebarProps {
  desktopToggle?: any;
  isDrawer?: boolean;
}

function LessonLayoutSidebar({
  desktopToggle,
  isDrawer = false,
}: LessonLayoutSidebarProps) {
  const router = useRouter();
  const { id } = router.query;
  const path = router?.pathname?.split('?')[0];
  const [routes, setRoutes] = useState([]);

  const getData: any = localStorage.getItem('toheeda-academy');
  const getMe = JSON.parse(getData);

  const lessonData = useLessonStore((s: any) => s.lessonData);
  const isLoading = useLessonStore((s: any) => s.isLoading);

  // const filterRoutes = (routesArray: any, role: string) => routesArray.reduce((acc: any, route: any) => {
  //   // Create a shallow copy of the current route.
  //   const newRoute = { ...route };

  //   // If the route has children, recursively filter them.
  //   if (newRoute?.children) {
  //     newRoute.children = filterRoutes(newRoute?.children, role);
  //   }

  //   acc.push(newRoute);
  //   return acc;
  // }, []);

  const filterRoutes = (routesArray: any, role: string) => routesArray.reduce((acc: any, route: any) => {
    if (!lessonData?.data?.LessonVideo?.url && route.name === "Lesson Video") {
      return acc;
    }

    const newRoute = { ...route };

    if (newRoute?.children) {
      newRoute.children = filterRoutes(newRoute?.children, role);
    }

    acc.push(newRoute);
    return acc;
  }, []);

  useEffect(() => {
    if (getMe?.User?.role) {
      const filteredRoutes = filterRoutes(
        lessonLayoutRoutes(),
        getMe?.User?.role,
      );
      setRoutes(filteredRoutes);
    }
    return () => {
      setRoutes([]); // Reset routes when the effect is cleaned up
    };
  }, [isLoading, lessonData]);

  const renderMenuItem = (item: any) => (
    <Menu.Item
      key={item?.name}
      title={item?.name}
      className={
        path?.startsWith(item?.route?.split('?')[0])
          ? `w-full h-full !my-2 rounded-[10px] !bg-primary_color hover:!bg-primary_color !text-white hover:!text-white sidebar_btn`
          : `w-full h-full !my-2 rounded-[10px] hover:!bg-[#F1AB162d] cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn`
      }
    >
      <a
        href={`${item.route}?id=${id}`}
        className="flex justify-center w-full h-full items-center"
      >
        <Row className="w-full">
          <Col
            xxl={!desktopToggle ? 3 : 24}
            xl={!desktopToggle ? 3 : 24}
            lg={!desktopToggle ? 3 : 24}
            md={!desktopToggle ? 3 : 24}
            sm={!desktopToggle ? 3 : 24}
            xs={!desktopToggle ? 3 : 24}
            className={`w-full transition-[padding] duration-300 ${desktopToggle && 'pl-[10px]'
              }`}
          >
            <Image
              src={
                path?.startsWith(item?.route?.split('?')[0])
                  ? item?.activeIcon
                  : item?.icon
              }
              alt={item.name}
              preview={false}
              height={20}
              width={20}
            />
          </Col>
          <Col
            xxl={!desktopToggle ? 15 : 0}
            xl={!desktopToggle ? 15 : 0}
            lg={!desktopToggle ? 15 : 0}
            md={!desktopToggle ? 15 : 0}
            sm={!desktopToggle ? 15 : 0}
            xs={!desktopToggle ? 15 : 0}
            className="transition-all duration-300 overflow-hidden"
          >
            <span className="w-full h-full pl-4 text-[13px] font-bold">
              {item?.name}
            </span>
          </Col>
        </Row>
      </a>
    </Menu.Item>
  );

  return (
    <Row
      className={`${isDrawer ? 'h-[calc(100vh-132px)]' : 'h-[calc(100vh-125px)]'
        } border-2 border-solid border-[#EDEFF2] w-full flex items-center justify-center rounded-[15px]  sidebar`}
    >
      <Col
        className="h-[100%] flex justify-start w-full"
        xs={24}
        sm={24}
        md={24}
        lg={24}
        xl={24}
        xxl={24}
      >
        <div className="flex flex-col justify-between w-full h-full text-[18px] overflow-y-auto overflow-x-hidden rounded-[20px]  !text-text_color mx-0">
          <div className="flex justify-center items-center w-full flex-col gap-y-[10px] p-[10px] ">
            <Menu
              mode="inline"
              theme="light"
              selectedKeys={[router.pathname]}
              inlineCollapsed={desktopToggle}
              className="bg-transparent"
            >
              {routes?.map((item) => renderMenuItem(item))}
            </Menu>
          </div>
          {!desktopToggle && (
            <div className="flex justify-center items-center w-full p-[10px] rounded-[10px]">
              <Image
                src="/assets/images/layoutSideBar.png"
                alt="image"
                preview={false}
                className="rounded-[10px]"
              />
            </div>
          )}
        </div>
      </Col>
    </Row>
  );
}

LessonLayoutSidebar.defaultProps = {
  desktopToggle: false,
  isDrawer: false,
};

export default LessonLayoutSidebar;
