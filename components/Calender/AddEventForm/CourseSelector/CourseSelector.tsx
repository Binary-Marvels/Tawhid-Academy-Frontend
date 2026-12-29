/* eslint-disable react/require-default-props */
/* eslint-disable max-len */
import { Form, Select } from 'antd';
import React from 'react';

function CourseSelector({
  options,
  onChange,
  name,
  require,
  placeholder,
  defaultValue,
  disabled,
}: {
  disabled: boolean;
  defaultValue: any;
  name: string;
  require: boolean;
  options: any[];
  placeholder: string;
  onChange: (value: any) => void;
}) {
  return (
    <div className="flex justify-between items-center w-full">
      <Form.Item
        name={name}
        initialValue={defaultValue && defaultValue}
        className="w-full customSelecter !mb-[0px]"
        rules={[
          {
            required: require,
            message: `Please enter your ${name}!`,
          },
        ]}
      >
        <Select
          disabled={disabled}
          allowClear
          showSearch
          labelInValue
          placeholder={placeholder}
          className="!shadow-none !outline-none"
          style={{ width: '100%', height: '40px', padding: '0px' }}
          dropdownStyle={{ maxHeight: '356px', overflowY: 'auto' }}
          options={options}
          onChange={onChange}
        />
      </Form.Item>
    </div>
  );
}

export default CourseSelector;
