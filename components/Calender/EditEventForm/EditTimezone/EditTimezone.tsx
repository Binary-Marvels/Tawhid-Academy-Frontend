import { Form, Image, TreeSelect } from 'antd';
import React from 'react';
import { useStore } from '../../../../store/store';
import { timeZoneOptionModel } from '../../../../utils/calenderDropdownOptions.utils';
import { EventType } from '../../CalenderEditEventModal/CalenderEditEvent.interface';

function EditTimezone({ editableEvent }: { editableEvent: EventType, }) {
  const setTimezone = useStore((state:any) => state.setTimezone);

  const onChange = (timezone: string) => {
    setTimezone(timezone);
  };

  // FOR SHOWING COUNTRY NAME START
  const normalizeValue = (value: any) => value.split('-')[0];

const getCountryFromTitle = (title: string) => {
  const match = title.match(/- \(([^)]+)\)/);
  return match ? match[0] : null;
};

const getTitleByTimeZone = (timeZone: any, options: any) => {
  // eslint-disable-next-line no-restricted-syntax
  for (const option of options) {
    if (option.children && option.children.length > 0) {
      const title: any = getTitleByTimeZone(timeZone, option.children);
      if (title) {
        return title;
      }
    } else if (normalizeValue(option.value) === timeZone) {
        return getCountryFromTitle(option.title);
      }
  }
  return null;
};

const timeZone = editableEvent?.extendedProps?.timezone;

const title = getTitleByTimeZone(timeZone, timeZoneOptionModel);
  // FOR SHOWING COUNTRY NAME END

  return (
    <div
      className="flex justify-center items-center py-[10px] px-[20px] w-full"
      style={{ borderBottom: ' 2px solid  #F5F6F7' }}
    >
      <div className="flex justify-center items-center w-[30px] h-[30px]">
        <Image
          src="/assets/icons/timeZone.svg"
          alt="img"
          preview={false}
          width={30}
          height={30}
        />
      </div>
      <Form.Item
        name="timeZone"
        className="w-full maxWidthSelecter customSelecter !mb-[0px] "
        initialValue={`${editableEvent?.extendedProps?.timezone} ${title}`}
      >
        <TreeSelect
          disabled
          showSearch
          onChange={onChange}
          dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
          placeholder="Time Zone"
          className="!shadow-none !outline-none"
          allowClear
          treeDefaultExpandAll={false}
          treeData={timeZoneOptionModel}
          treeExpandAction="click"
        />
      </Form.Item>
    </div>

  );
}

export default EditTimezone;
