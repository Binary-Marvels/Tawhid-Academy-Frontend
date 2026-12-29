/* eslint-disable no-restricted-syntax */
/* eslint-disable max-len */
import React from 'react';
import {
 Badge, Col, Image, Menu, Row,
} from 'antd';
import { useRouter } from 'next/router';
import { BellOutlined } from '@ant-design/icons';

const isMenuItemActive = (itemRoute: string) => {
  if (!itemRoute) return false;

  const currentUrl = new URL(window?.location?.href);
  const currentPath = currentUrl?.pathname;
  const currentTab = currentUrl?.searchParams?.get('tab');

  const itemUrl = new URL(itemRoute, window?.location?.origin);
  const itemPath = itemUrl?.pathname;
  const itemTab = itemUrl?.searchParams?.get('tab');

  const isPathMatch = currentPath?.startsWith(itemPath);
  const isTabMatch = itemTab ? itemTab === currentTab : true;

  return isPathMatch && isTabMatch;
};

function RenderSmallLayoutMenuItem(item: any, path: any, onClick?: () => void) {
  const router = useRouter();
  const { activeRoute, route } = item;
  const possiblePaths = activeRoute?.length > 0 ? activeRoute : [route];
  const isActive = possiblePaths?.some((possibleRoute: string) => path?.startsWith(possibleRoute?.split('?')[0]));

  return (
    <Menu.Item
      key={item?.name}
      title={item?.name}
      onClick={onClick}
      className={
        isActive
          ? `w-full h-full !my-2 rounded-[10px] !bg-primary_color !text-white hover:!bg-primary_color hover:!text-white cursor-not-allowed sidebar_btn`
          : `w-full h-full !my-2 rounded-[10px] hover:!bg-primary_color_lite cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn`
      }
    >
      <a
        href={item?.route}
        onClick={(e) => {
          if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
            e.preventDefault();
            onClick?.();
            router.push(item?.route);
          }
        }}
        className="flex justify-center w-full h-full items-center cursor-pointer"
        style={{ textDecoration: 'none', color: 'inherit' }}
      >
        <Row>
          <Col xxl={3} xl={3} lg={3} md={3} sm={3} xs={3}>
            <Image
              src={isActive ? item?.activeIcon : item?.icon}
              alt={item?.name}
              preview={false}
              height={30}
              width={30}
            />
          </Col>
        </Row>
      </a>
    </Menu.Item>
  );
}

export const getOpenKeyFromPath = (routePath: string, routesArray: any[]) => {
  for (const par of routesArray ?? []) {
    if (par?.children?.some((child: any) => routePath?.startsWith(child?.route?.split('?')[0]))) {
      return par.name;
    }
    // ✅ Also check childrenTwo and return "Library" as the key
    if (
      par?.childrenTwo?.some((child: any) => routePath?.startsWith(child?.route?.split('?')[0]))
    ) {
      return 'Library';
    }
    if (
      par?.childrenThree?.some((child: any) => routePath?.startsWith(child?.route?.split('?')[0]))
    ) {
      return 'Supplications';
    }
  }
  return undefined;
};

// ✅ Add this above renderMenuItem
const renderMenuChild = (
  child: any,
  isActive: boolean,
  router: any,
  setUrlChangeKey: any,
  setUserRole: any,
  uncheckedCount: number,
  unAttemptedCount: number,
  referFriendCount: number,
) => (
  <Menu.Item
    key={child?.name}
    className={
      isActive
        ? `w-full h-full !my-2 rounded-[10px] !bg-primary_color hover:!bg-primary_color !text-white hover:!text-white cursor-not-allowed sidebar_btn`
        : `w-full h-full !my-2 rounded-[10px] hover:!bg-primary_color_lite cursor-pointer !text-text_color hover:!text-text_color sidebar_btn`
    }
  >
    <a
      href={child?.route}
      onClick={(e) => {
        if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
          e.preventDefault();
          const childUrl = new URL(child.route, window.location.origin);
          const newTab = childUrl.searchParams.get('tab');
          const currentPath = window.location.pathname;
          if (currentPath.startsWith('/user') && newTab) {
            // const urlParams = new URLSearchParams(window.location.search);
            const urlParams = new URLSearchParams();
            urlParams.set('tab', newTab);
            // eslint-disable-next-line no-restricted-globals
            history.pushState({}, '', `${currentPath}?${urlParams.toString()}`);
            setUrlChangeKey((prev: any) => prev + 1);
            setUserRole(new URLSearchParams(window.location.search).get('tab'));
          } else {
            router.push(child.route, undefined, { shallow: true });
          }
        }
      }}
      className="flex items-center justify-start w-full h-full gap-x-3 cursor-pointer"
      style={{ textDecoration: 'none', color: 'inherit' }}
    >
      <div className="flex items-center justify-center w-[30px] h-[30px] mr-[20px]">
        <Image
          src={isActive ? child?.activeIcon : child?.icon}
          alt={child?.name}
          preview={false}
          width={child?.iconSize ?? 30}
        />
      </div>
      <span
        className={`flex items-center w-full ${isActive ? 'text-[#ffffff]' : 'text-[#5C5E64]'}`}
      >
        <span
          className={`text-[14px] font-[500] flex-1 truncate ${(child?.name === 'Un-attempted Assessments' && unAttemptedCount) || (child?.name === 'Check Quiz' && uncheckedCount) || (child?.name === 'Refer Friend' && referFriendCount) ? 'max-w-[110px]' : 'min-w-0'}`}
        >
          {child?.name}
        </span>
        {child?.name === 'Check Quiz' && uncheckedCount > 0 && (
          <Badge count={uncheckedCount} size="small" overflowCount={99} offset={[6, -2]}>
            <BellOutlined
              className="bell-ring"
              style={{ fontSize: '18px', marginLeft: '8px', color: isActive ? '#ffffff' : 'red' }}
            />
          </Badge>
        )}
        {['Un-attempted Assessments', 'Un-attempted Assessment'].includes(child?.name?.trim())
          && unAttemptedCount > 0 && (
            <Badge count={unAttemptedCount} size="small" overflowCount={99} offset={[6, -2]}>
              <BellOutlined
                className="bell-ring"
                style={{
                  fontSize: '18px',
                  marginLeft: '8px',
                  color: isActive ? '#ffffff' : 'red',
                }}
              />
            </Badge>
          )}
        {child?.name === 'Refer Friend' && referFriendCount > 0 && (
          <Badge count={referFriendCount} size="small" overflowCount={99} offset={[6, -2]}>
            <BellOutlined
              className="bell-ring"
              style={{ fontSize: '18px', marginLeft: '8px', color: isActive ? '#ffffff' : 'red' }}
            />
          </Badge>
        )}
      </span>
    </a>
  </Menu.Item>
);

export const renderMenuItem = (
  item: any,
  path: any,
  getMe: any,
  router: any,
  setUrlChangeKey: any,
  setUserRole: any,
  uncheckedCount: number,
  unAttemptedCount: number,
  referFriendCount: number,
) => {
  if (
    (item?.children && item?.children?.length > 0)
    || (item?.childrenTwo && item?.childrenTwo?.length > 0)
  ) {
    return (
      <React.Fragment key={item?.name}>
        <Menu.SubMenu
          key={item?.name}
          popupClassName="sidebar-popup"
          popupOffset={[0, 0]}
          className="submenu"
          title={(
            <Col
              xxl={15}
              xl={15}
              lg={15}
              md={15}
              sm={15}
              xs={15}
              className="transition-all duration-300 overflow-hidden"
            >
              <span className="w-full h-full pl-3 text-[14px] text-[#5C5E64] !font-[500]">
                {item?.name}
              </span>
            </Col>
          )}
        >
          {item?.allowedRoles?.includes(getMe?.User?.role) && (
            <Menu.ItemGroup>
              {item?.children?.map((child: any) => {
                const isActive = isMenuItemActive(child?.route);
                if (!child?.allowedRoles?.includes(getMe?.User?.role)) return null;
                return renderMenuChild(
                  child,
                  isActive,
                  router,
                  setUrlChangeKey,
                  setUserRole,
                  uncheckedCount,
                  unAttemptedCount,
                  referFriendCount,
                );
              })}
            </Menu.ItemGroup>
          )}
        </Menu.SubMenu>

        {/* ✅ Render childrenTwo as a separate "Library" SubMenu */}
        {item?.childrenTwo?.length > 0 && (
          <Menu.SubMenu
            key="Library"
            popupClassName="sidebar-popup"
            popupOffset={[0, 0]}
            className="submenu"
            title={(
              <Col
                xxl={15}
                xl={15}
                lg={15}
                md={15}
                sm={15}
                xs={15}
                className="transition-all duration-300 overflow-hidden"
              >
                <span className="w-full h-full pl-3 text-[14px] text-[#5C5E64] !font-[500]">
                  Library
                </span>
              </Col>
            )}
          >
            {item?.allowedRoles?.includes(getMe?.User?.role) && (
              <Menu.ItemGroup>
                {item?.childrenTwo?.map((child: any) => {
                  const isActive = isMenuItemActive(child?.route);
                  if (!child?.allowedRoles?.includes(getMe?.User?.role)) return null;
                  return renderMenuChild(
                    child,
                    isActive,
                    router,
                    setUrlChangeKey,
                    setUserRole,
                    uncheckedCount,
                    unAttemptedCount,
                    referFriendCount,
                  );
                })}
              </Menu.ItemGroup>
            )}
          </Menu.SubMenu>
        )}

        {item?.childrenThree?.some((child: any) => child?.allowedRoles?.includes(getMe?.User?.role)) && (
          <Menu.SubMenu
            key="Supplications"
            popupClassName="sidebar-popup"
            popupOffset={[0, 0]}
            className="submenu"
            title={(
              <Col
                xxl={15}
                xl={15}
                lg={15}
                md={15}
                sm={15}
                xs={15}
                className="transition-all duration-300 overflow-hidden"
              >
                <span className="w-full h-full pl-3 text-[14px] text-[#5C5E64] !font-[500]">
                  Supplications
                </span>
              </Col>
            )}
          >
            {item?.allowedRoles?.includes(getMe?.User?.role) && (
              <Menu.ItemGroup>
                {item?.childrenThree?.map((child: any) => {
                  const isActive = isMenuItemActive(child?.route);
                  if (!child?.allowedRoles?.includes(getMe?.User?.role)) return null;
                  return renderMenuChild(
                    child,
                    isActive,
                    router,
                    setUrlChangeKey,
                    setUserRole,
                    uncheckedCount,
                    unAttemptedCount,
                    referFriendCount,
                  );
                })}
              </Menu.ItemGroup>
            )}
          </Menu.SubMenu>
        )}
      </React.Fragment>
    );
  }

  const isActive = path?.startsWith(item?.route?.split('?')[0]);
  return (
    <Menu.Item
      key={item?.name}
      title={item?.name}
      className={
        isActive
          ? `w-full h-full !my-2 rounded-[10px] !bg-primary_color hover:!bg-primary_color !text-white hover:!text-white cursor-not-allowed sidebar_btn`
          : `w-full h-full !my-2 rounded-[10px] hover:!bg-primary_color_lite cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn`
      }
    >
      <a
        href={item?.route}
        onClick={(e) => {
          if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
            e.preventDefault();
            const childUrl = new URL(item.route, window.location.origin);
            const newTab = childUrl.searchParams.get('tab');
            const currentPath = window.location.pathname;

            if (currentPath.startsWith('/user') && newTab) {
              const urlParams = new URLSearchParams(window.location.search);
              urlParams.set('tab', newTab);
              const newUrl = `${currentPath}?${urlParams.toString()}`;
              // eslint-disable-next-line no-restricted-globals
              history.pushState({}, '', newUrl);
              setUrlChangeKey((prev: any) => prev + 1);
              const updatedTab = new URLSearchParams(window.location.search).get('tab');
              setUserRole(updatedTab);
            } else {
              router.push(item.route, undefined, { shallow: true });
            }
          }
        }}
        className="flex justify-center w-full h-full items-center cursor-pointer"
        style={{ textDecoration: 'none', color: 'inherit' }}
      >
        <Row className="w-full">
          <Col xxl={3} xl={3} lg={3} md={3} sm={3} xs={3} className="w-full">
            <div className="w-[15px] h-[15px] flex items-center justify-center">
              <Image
                src={isActive ? item?.activeIcon : item?.icon}
                alt={item?.name}
                preview={false}
                width={20}
                height={20}
                style={{ objectFit: 'contain' }}
              />
            </div>
          </Col>
          <Col
            xxl={15}
            xl={15}
            lg={15}
            md={15}
            sm={15}
            xs={15}
            className="transition-all duration-300 overflow-hidden"
          >
            <span className="w-full h-full pl-4 text-[13px] font-bold">{item?.name}</span>
          </Col>
        </Row>
      </a>
    </Menu.Item>
  );
};

export const convertSmallLayoutToItems = (
  routesArray: any[],
  getMe: any,
  path: string,
  setActiveSmallKey: (key: string) => void,
  router: any,
) => routesArray
    ?.filter((item: any) => item?.allowedRoles?.includes(getMe?.User?.role))
    ?.map((item: any) => {
      const { activeRoute, route } = item;
      const possiblePaths = activeRoute?.length > 0 ? activeRoute : [route];
      const isActive = possiblePaths?.some((possibleRoute: string) => path?.startsWith(possibleRoute?.split('?')[0]));

      return {
        key: item?.name,
        label: (
          <a
            href={item?.route}
            onClick={(e) => {
              if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                setActiveSmallKey(item?.name);
                router.push(item?.route);
              }
            }}
            className="flex justify-center w-full h-full items-center cursor-pointer"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div className="flex justify-center items-center">
              <Image
                src={isActive ? item?.activeIcon : item?.icon}
                alt={item?.name}
                preview={false}
                width={30}
              />
            </div>
          </a>
        ),
        className: isActive
          ? `w-full h-full !my-2 rounded-[10px] !bg-primary_color hover:!bg-primary_color !text-white hover:!text-white cursor-not-allowed sidebar_btn`
          : `w-full h-full !my-2 rounded-[10px] hover:!bg-primary_color_lite cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn`,
      };
    });

export const convertMainLayoutToItems = (routesArray: any[], getMe: any, path: string) => routesArray
    ?.filter((item: any) => item?.allowedRoles?.includes(getMe?.User?.role))
    ?.map((item: any) => {
      if (item?.children && item?.children?.length > 0) {
        return {
          key: item?.name,
          label: (
            <span className="w-full h-full pl-3 text-[14px] text-[#5C5E64] !font-[500]">
              {item?.name}
            </span>
          ),
          children: item?.children
            ?.filter((child: any) => child?.allowedRoles?.includes(getMe?.User?.role))
            ?.map((child: any) => {
              const isActive = path?.startsWith(child?.route?.split('?')[0]);
              return {
                key: child?.name,
                label: (
                  <a
                    href={child?.route}
                    className="flex justify-center w-full h-full items-center"
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="flex justify-center mr-3 items-center w-[30px] h-[30px]">
                      <Image
                        src={isActive ? child?.activeIcon : child?.icon}
                        alt={child?.name}
                        preview={false}
                        width={child?.iconSize ?? 30}
                      />
                    </div>
                    <span
                      className={`w-full h-full pl-3 text-[14px] !font-[500] ${
                        isActive ? 'text-[#ffffff]' : 'text-[#5C5E64]'
                      }`}
                    >
                      {child.name}
                    </span>
                  </a>
                ),
                className: isActive
                  ? `w-full h-full !my-2 rounded-[10px] !bg-primary_color hover:!bg-primary_color !text-white hover:!text-white cursor-not-allowed sidebar_btn`
                  : `w-full h-full !my-2 rounded-[10px] hover:!bg-primary_color_lite cursor-pointer  !text-text_color hover:!text-text_color sidebar_btn`,
              };
            }),
          className: 'submenu',
        };
      }

      const isActive = path?.startsWith(item?.route?.split('?')[0]);
      return {
        key: item?.name,
        label: (
          <a
            href={item?.route}
            className="flex justify-center w-full h-full items-center"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div className="flex justify-center items-center w-[30px] h-[30px] mr-3">
              <Image
                src={isActive ? item?.activeIcon : item?.icon}
                alt={item.name}
                preview={false}
                height={30}
                width={30}
              />
            </div>
            <span className="w-full h-full pl-4 text-[13px] font-bold">{item?.name}</span>
          </a>
        ),
        className: isActive
          ? `w-full h-full !my-2 rounded-[10px] !bg-primary_color hover:!bg-primary_color !text-white hover:!text-white cursor-not-allowed sidebar_btn`
          : `w-full h-full !my-2 rounded-[10px] hover:!bg-primary_color_lite cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn`,
      };
    });

export const filterRoutes = (routesArray: any[], role: string) => routesArray?.reduce((acc: any[], route: any) => {
    const newRoute = { ...route };
    if (newRoute?.children) {
      newRoute.children = filterRoutes(newRoute?.children, role);
    }
    if (
      newRoute?.allowedRoles?.includes(role)
      || (newRoute?.children && newRoute?.children?.length > 0)
    ) {
      acc?.push(newRoute);
    }
    return acc;
  }, []);

export const getActiveSmallKey = (path: string, smallLayoutRoutes: any[]) => {
  const match = smallLayoutRoutes?.find((item: any) => item?.activeRoute?.some((route: string) => path?.startsWith(route?.split('?')[0])));
  return match?.name ?? null;
};

export default RenderSmallLayoutMenuItem;
