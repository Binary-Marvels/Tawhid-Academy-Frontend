/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Image } from 'antd';
import React from 'react';
import { useStore } from '../../../../store/store';
import { timeZoneOption } from '../../../../utils/calenderDropdownOptions.utils';

interface TimezoneProps {
  setActiveTimezone: React.Dispatch<React.SetStateAction<boolean>>;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  activeTimezone: boolean;
}

function Timezone({ setActiveTimezone, activeTimezone, setIsSidebarOpen }: TimezoneProps) {
  const selectedTimezone = useStore((state: any) => state?.selectedTimezone);

  const toggleTimezone = () => {
    setActiveTimezone((prev) => !prev);
    setIsSidebarOpen(true);
  };

  const getTimezoneAbbreviation = (timezoneValue: string | null) => {
    if (!timezoneValue) return null;

    const flatList: { value: string; title: string }[] = [];

    timeZoneOption?.forEach((item) => {
      if (item?.children) {
        flatList?.push(...item.children);
      } else {
        flatList?.push(item);
      }
    });

    const matched = flatList?.find((tz) => tz?.value?.startsWith(`${timezoneValue}-`));

    if (!matched) return null;

    // Extract abbreviation from title, e.g., "Pakistan Standard Time (PKT)"
    const abbreviationMatch = matched?.title?.match(/\(([^)]+)\)/);
    return abbreviationMatch ? abbreviationMatch[1] : null;
  };

  const timezoneAbbreviation = getTimezoneAbbreviation(selectedTimezone);

  return (
    <div
      className={`relative w-full rounded-[10px] cursor-pointer sidebar_btn !h-[50px] ${
        activeTimezone
          ? 'bg-primary_color'
          : 'hover:!bg-primary_color_lite bg-white !text-text_color hover:!text-text_color'
      }`}
      onClick={toggleTimezone}
    >
      <div className="flex justify-center w-full h-full items-center">
        <Image
          src={
            activeTimezone
              ? '/assets/icons/timezone_new_white.svg'
              : '/assets/icons/timezone_new.svg'
          }
          alt="timezone"
          preview={false}
          height={30}
          width={30}
          className="!relative"
        />
      </div>
      {timezoneAbbreviation && (
        <div
          className={`absolute w-[20px] h-[9px] rounded-sm p-[1px] top-[3px] right-[20px] text-[7px] flex items-center justify-center font-semibold ${
            activeTimezone ? 'bg-white text-primary_color' : 'bg-[#FF3B30] text-white'
          }`}
        >
          {timezoneAbbreviation}
        </div>
      )}
    </div>
  );
}

export default Timezone;
