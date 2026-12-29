import { Form, TreeSelect } from 'antd';
import React from 'react';
import { timeZoneOption } from '../../../../../utils/calenderDropdownOptions.utils';

function UpdateTreeSelector({
  initialValue,
  onChange,
  disabled,
}: {
  initialValue: string;
  // eslint-disable-next-line react/require-default-props
  onChange?: (value: string) => void;
  disabled:any
}) {
  return (
    <div className="w-full h-full">
      <Form.Item
        name="timezone"
        label="Time Zone "
        className="w-full h-full input "
        initialValue={initialValue}
        rules={[{ required: true, message: `Select your Time Zone` }]}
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
          disabled={disabled}
          treeExpandAction="click"
          className="!shadow-none !outline-none"
          treeData={timeZoneOption}
          onChange={onChange}
        />
      </Form.Item>
    </div>
  );
}

export default UpdateTreeSelector;
