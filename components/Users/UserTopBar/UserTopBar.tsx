/* eslint-disable no-restricted-globals */
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import {
 Button, Col, Image, Input, Row, Select, Switch, Tooltip,
} from 'antd';
import React from 'react';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import useWindowSize from '../../../hooks/windowDimensions';
import { TabsUserSelect } from './UserTablesFiltertabs';

import { getUserMe } from '../../../services/viewProfile';

type UserTopBarProps = {
  setUserRole: (role: string) => void;
  handleSearchInput: (value: string) => void;
   onArchiveUserCheck: any;
};
function UserTopBar({
  setUserRole,
  handleSearchInput,
   onArchiveUserCheck,
}: UserTopBarProps) {
  const router = useRouter();
  const urlParams = new URLSearchParams(window?.location?.search);
  const ActiveUserTab = urlParams?.get('tab');
  const { width } = useWindowSize();
  const { data } = useQuery(['getMe'], () => getUserMe());

  const handleChange = (value: string) => {
    setUserRole(value);
    urlParams.set('tab', value);
    const newUrl = `${window?.location?.pathname}?${urlParams?.toString()}`;
    history?.pushState({}, '', newUrl);
  };

  // const onChange = (value: string) => {
  //   if (setSkip) {
  //     setSkip(0);
  //   }
  //   setUserRole(value);
  //   urlParams.set('tab', value);
  //   const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
  //   history.pushState({}, '', newUrl);
  // };

  // const filteredUserTabs = userTabs?.filter((option) => {
  //   if (data?.role === 'ADMIN') {
  //     return option.key || option.key === '';
  //     // eslint-disable-next-line no-else-return
  //   } else if (data?.role === 'MAIN_SCHEDULER') {
  //     return (
  //       option.key === 'SCHEDULER'
  //       || option.key === 'TEACHER'
  //       || option.key === 'STUDENT'
  //       || option.key === ''
  //     );
  //   } else if (data?.role === 'SCHEDULER') {
  //     return (
  //       option.key === 'STUDENT'
  //       || option.key === 'TEACHER'
  //       || option.key === ''
  //     );
  //   } else if (data?.role === 'HR') {
  //     return (
  //       option.key === 'STUDENT'
  //       || option.key === 'TEACHER'
  //       || option.key === 'SCHEDULER'
  //       || option.key === 'AGENT'
  //       || option.key === 'HR'
  //       || option.key === ''
  //     );
  //   } else if (data?.role === 'AGENT') {
  //     return (
  //       option.key === 'STUDENT'
  //       || option.key === 'TEACHER'
  //       || option.key === ''
  //     );
  //   } else if (data?.role === 'STUDENT') {
  //     return option.key === 'TEACHER';
  //   } else if (data?.role === 'TEACHER') {
  //     return option.key === 'STUDENT';
  //   } else {
  //     return null;
  //   }
  // });

  const selectfilteredUserTabs = TabsUserSelect?.filter((option) => {
    if (data?.role === 'ADMIN') {
      return option.value || option.value === '';
      // eslint-disable-next-line no-else-return
    } else if (data?.role === 'MAIN_SCHEDULER') {
      return (
        option.value === 'SCHEDULER'
        || option.value === 'TEACHER'
        || option.value === 'STUDENT'
        || option.value === ''
      );
    } else if (data?.role === 'SCHEDULER') {
      return option.value === 'STUDENT' || option.value === 'TEACHER' || option.value === '';
    } else if (data?.role === 'HR') {
      return (
        option.value === 'STUDENT'
        || option.value === 'TEACHER'
        || option.value === 'SCHEDULER'
        || option.value === 'AGENT'
        || option.value === 'HR'
        || option.value === ''
      );
    } else if (data?.role === 'AGENT') {
      return option.value === 'STUDENT' || option.value === 'TEACHER' || option.value === '';
    } else if (data?.role === 'STUDENT') {
      return option.value === 'TEACHER';
    } else if (data?.role === 'TEACHER') {
      return option.value === 'STUDENT';
    } else {
      return null;
    }
  });

  const handleChangeInput = (value: React.ChangeEvent<HTMLInputElement>) => {
    handleSearchInput(value?.target?.value);
  };

  return (
    <div
      style={{ borderTopRightRadius: '21px', borderTopLeftRadius: '21px' }}
      className="flex justify-between item-start w-full py-[20px] px-[10px] bg-white flex-col mobilelg:flex-col gap-y-[20px]"
    >
      <Row>
        <div className="flex justify-between items-center w-full h-[60px] border-b border-[#C3CAD9]">
          <Col xs={10} sm={10} md={6} lg={6} xl={5} xxl={4}>
            <div className="flex flex-row">
              <div className="flex justify-start items-center gap-x-[10px]  ">
                <div className="flex justify-center items-center">
                  <Image
                    src="/assets/icons/table_users.svg"
                    alt="img"
                    width={50}
                    height={50}
                    preview={false}
                  />
                </div>
                <div className="flex justify-center items-center text-[16px] !text-text_color font-[700] leading-[30px] ">
                  {data?.role === 'TEACHER' ? 'Students' : 'Users'}
                </div>
              </div>
              {(data?.role === 'ADMIN'
                || data?.role === 'SCHEDULER'
                || data?.role === 'MAIN_SCHEDULER'
                || data?.role === 'HR') && (
                <div className="flex pl-10 desktop:pl-6 items-center w-full">
                  <Tooltip title="Ignore archived users">
                    <Switch defaultChecked onChange={onArchiveUserCheck} />
                  </Tooltip>
                </div>
              )}
            </div>
          </Col>
          {/* <Col
            xs={0}
            sm={0}
            md={10}
            lg={10}
            xl={13}
            xxl={14}
            className="flex justify-center items-center w-full"
          >
            <div className="flex justify-center w-full userPageTopBar
mobilelg:max-w-[0px] items-center  mt-[15px] h-full">
              {width >= 1150 && (
                <Tabs
                  onChange={onChange}
                  activeKey={
                    typeof ActiveUserTab === 'string'
                      ? ActiveUserTab
                      : undefined
                  }
                  items={filteredUserTabs}
                  style={{
                    width: '100%',
                  }}
                />
              )}
              {width < 1150 && width > 800 && (
                <div className="flex justify-center items-center w-full max-w-[300px]">
                  <Select
                    onChange={handleChange}
                    defaultValue="All Users"
                    value={ActiveUserTab || undefined}
                    style={{ width: '100%', height: '35px' }}
                    options={selectfilteredUserTabs}
                  />
                </div>
              )}
              {width > 1570 && (
                <div className="flex justify-center items-center w-[250px] max-w-[250px]">
                  <Input
                    onChange={handleChangeInput}
                    prefix={<SearchOutlined />}
                    className="h-[35px] rounded-[50px]"
                    autoComplete="new-password"
                  />
                </div>
              )}
            </div>
          </Col> */}
          <Col
            xs={10}
            sm={10}
            md={6}
            lg={6}
            xl={5}
            xxl={4}
            className="flex justify-end items-center w-[180px]"
          >
            {data?.role !== 'STUDENT'
              && data?.role !== 'TEACHER'
              && data?.role !== 'SCHEDULER'
              && data?.role !== 'LMS_MANAGER' && (
                <div className="flex justify-end items-center w-full pr-[20px]">
                  <Button
                    onClick={() => router.push('/create-account')}
                    className="flex justify-center items-center text-[18px] font-[500] !text-white hover:!text-white bg-primary_color rounded-[21px] cursor-pointer w-[180px] py-[20px] px-[30px] gap-x-[10px] mobile:max-w-[150px] border-hidden mobile:px-[12px] mobile:gap-x-[5px] mobile:text-[16px] mobile:py-[18px] hover:!bg-primary_color"
                  >
                    <PlusOutlined className="font-[700] !text-white" />
                    <div>Add New User</div>
                  </Button>
                </div>
              )}
          </Col>
        </div>
      </Row>
      <div className="flex w-full relative tabletlg:flex-col tabletlg:gap-y-[20px] ">
        {/* <div className="flex pl-2 items-center w-full">
          <Tooltip title="Ignore archived users">
            <Switch defaultChecked onChange={onArchiveUserCheck} />
          </Tooltip>
        </div> */}
        <div className="flex w-full gap-x-[30px] justify-center">
          {width <= 800 && (
            <div className="flex justify-center items-center w-full max-w-[300px]">
              <Select
                onChange={handleChange}
                value={ActiveUserTab || undefined}
                defaultValue="All Users"
                style={{ width: '100%', height: '35px' }}
                options={selectfilteredUserTabs}
              />
            </div>
          )}
          <div className="flex justify-center items-center w-full max-w-[300px]">
            <Input
              onChange={handleChangeInput}
              prefix={<SearchOutlined />}
              className="h-[35px] rounded-[50px]"
              autoComplete="new-password"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserTopBar;
