import { Form, Select } from 'antd';
import React from 'react';
import { RepeatOption } from '../../../../utils/calenderDropdownOptions.utils';

function SharedSelector({
  options,
  onChange,
  name,
  require,
  placeholder,
  defaultValue,
  disabled,
  setSearchString,
}: {
  disabled: boolean;
  defaultValue?: string | undefined;
  name: string;
  require: boolean;
  options: RepeatOption[];
  placeholder: string;
  onChange?: (value: string) => void;
  setSearchString?: any;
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
          onSearch={(value: any) => {
            setSearchString(value);
          }}
          filterOption={(
input: any,
 option: any,
) => option?.label?.toLowerCase()?.indexOf(input?.toLowerCase()) >= 0}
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

// Add defaultProps to satisfy ESLint rule
SharedSelector.defaultProps = {
  onChange: () => {},
  setSearchString: () => {},
  defaultValue: undefined,
};

export default SharedSelector;
