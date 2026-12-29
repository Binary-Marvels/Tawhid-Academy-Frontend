import { Form, TreeSelect } from 'antd';
import React from 'react';
import { timeZoneOption } from '../../../../../utils/calenderDropdownOptions.utils';

function TimeZoneTreeSelector() {
  return (
    <div className="w-full h-full">
      <Form.Item
        name="timezone"
        label="Time Zone "
        className="w-full h-full  input !mb-[0px]"
        rules={[{ required: true, message: `Please Select your Time Zone` }]}
      >
        <TreeSelect
          style={{
            width: '100%',
            height: '30px',
          }}
          dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
          placeholder="Add time Zone"
          allowClear
          showSearch
          treeExpandAction="click"
          className="!shadow-none !outline-none"
          treeData={timeZoneOption}
        />
      </Form.Item>
    </div>
  );
}

export default TimeZoneTreeSelector;
