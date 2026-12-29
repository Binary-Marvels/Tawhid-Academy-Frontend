import React from 'react';
import { Form, Input } from 'antd';
import type { Rule } from 'antd/lib/form';

interface InputFieldProps {
  placeholder: string;
  disabled?: boolean;
  type: string;
  name: string;
  label: string;
  errorMessage: string;
  require?: boolean;
  initialValue?: string;
}

function InputField({
  placeholder,
  type,
  name,
  label,
  errorMessage,
  require = false,
  initialValue = '',
  disabled = false,
}: InputFieldProps) {
  const rules: Rule[] = [];

  if (require) {
    rules.push({ required: true, message: errorMessage });
  }

  if (type === 'email') {
    rules.push({ type: 'email', message: 'Please enter a valid email address!' });
  }

  return (
    <div className="flex justify-center items-center w-full h-full">
      <Form.Item
        label={label}
        name={name}
        rules={rules} // ✅ No undefined values
        initialValue={initialValue}
        className="w-full input h-full"
      >
        <Input
          autoComplete="new-password"
          disabled={disabled}
          type={type}
          defaultValue={initialValue} // ✅ Use defaultValue instead of value
          placeholder={placeholder}
          className="max-h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
        />
      </Form.Item>
    </div>
  );
}

InputField.defaultProps = {
  initialValue: '',
};

InputField.defaultProps = {
  disabled: false,
  require: false,
};
export default InputField;
