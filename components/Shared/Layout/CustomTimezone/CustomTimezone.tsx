import { CheckCircleFilled } from '@ant-design/icons';
import { Divider, Menu } from 'antd';
import React from 'react';
import { useQuery } from 'react-query';
import clsx from 'clsx';
import { timeZoneOption } from '../../../../utils/calenderDropdownOptions.utils';
import { useStore } from '../../../../store/store';
import { getUserMe } from '../../../../services/viewProfile';
import { userTimezone } from '../../../../utils/timezone.utils';

const { SubMenu } = Menu;

function CustomTimezone({ isDrawer = false }: { isDrawer: boolean }) {
  const setSelectedTimezone = useStore((state: any) => state?.setSelectedTimezone);
  const selectedTimezone = useStore((state: any) => state?.selectedTimezone);
  const setSkipTeachers = useStore((state: any) => state?.setSkipTeachers);
  const setMultipleTimeRows = useStore((state: any) => state?.setMultipleTimeRows);
  const setCurrentSummaryPage = useStore((state) => state?.setCurrentSummaryPage);
  const calendarRef = useStore((state: any) => state?.calendarRef);

  useQuery(['getMeInLayout'], () => getUserMe(), {
    onSuccess(res: any) {
      // the profile's timezone, or the browser's when the profile has none
      setSelectedTimezone(userTimezone(res));
    },
    staleTime: Infinity,
  });

  const handleTimeZoneChange = (value: string) => {
    const trimmedValue = value?.split('-')[0];
    setSkipTeachers(0);
    setCurrentSummaryPage(1);
    setSelectedTimezone(trimmedValue);
    setMultipleTimeRows([
      {
        day: undefined,
        time: [undefined],
      },
    ]);
    if (calendarRef) {
      calendarRef?.current?.calendar?.currentData?.calendarApi?.today();
    }
  };

  const renderMenuItems = (data: any[]) => data?.map((item: any) => {
      if (item?.children && item?.children?.length > 0) {
        return (
          <SubMenu
            key={item?.value}
            className="submenu"
            popupClassName="sidebar-popup"
            popupOffset={[0, 0]}
            title={(
              <div className="flex justify-between items-center w-full">
                <span className="text-[13px] font-[500]">{item?.title}</span>
              </div>
            )}
          >
            {renderMenuItems(item?.children)}
          </SubMenu>
        );
      }

      const isSelected = item?.value?.split('-')[0] === selectedTimezone;

      return (
        <Menu.Item key={item?.value} onClick={() => handleTimeZoneChange(item?.value)}>
          <div className="flex justify-between items-center w-full">
            <span
              className={clsx(
                isDrawer ? 'truncate block max-w-[210px]' : 'truncate block max-w-[160px]',
                isSelected
                  ? 'font-medium text-[14px] text-[#5C5E64]'
                  : 'font-normal text-[14px] text-[#667085]',
              )}
              title={item?.title}
            >
              {item?.title}
            </span>
            {isSelected && <CheckCircleFilled className="text-green-500 !text-[20px]" />}
          </div>
        </Menu.Item>
      );
    });

  return (
    <div className="flex justify-center items-center w-full flex-col gap-y-[10px] p-[10px]">
      <Menu
        mode="inline"
        theme="light"
        selectedKeys={[selectedTimezone]}
        className="bg-transparent"
      >
        <SubMenu
          key="standard-timezone"
          className="submenu"
          title={<div className="text-[14px] font-medium text-[#5C5E64]">Standard Time Zone</div>}
          popupClassName="sidebar-popup"
          popupOffset={[0, 0]}
        >
          {renderMenuItems(timeZoneOption)}
        </SubMenu>
      </Menu>
      <Divider style={{ margin: '10px 0' }} />
    </div>
  );
}

export default CustomTimezone;
