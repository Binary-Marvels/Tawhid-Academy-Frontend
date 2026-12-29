// PhoneNumberInput.tsx
import React from 'react';
import { Input, Select } from 'antd';
import { PhoneOutlined } from '@ant-design/icons';
import normalizePhoneNumber from '../../../utils/phonenumber';
import countryOptions from '../../../utils/countryOptions';

function PhoneNumberInput({
  value,
  onChange,
  countryCode,
  onCountryCodeChange,
}: {
  value?: string;
  onChange?: (value: string) => void;
  countryCode: string;
  onCountryCodeChange: (code: string) => void;
}) {
  return (
    <div
      className="flex items-center w-full h-[45px] rounded-[5px] px-[15px]"
      style={{
        border: '1px solid rgba(142, 142, 147, 0.2)',
        background: '#FFFFFF',
        boxSizing: 'border-box',
      }}
    >
      <PhoneOutlined style={{ color: 'rgba(0,0,0,0.5)', fontSize: 15 }} />
      <span
        className="h-[17px] mx-[10px]"
        style={{ borderLeft: '1px solid rgba(142, 142, 147, 0.2)' }}
      />
      <Select
        value={countryCode}
        onChange={onCountryCodeChange}
        variant="borderless"
        popupMatchSelectWidth={false}
        style={{ width: 68 }}
        options={countryOptions.map((c) => ({
          value: c.code,
          label: (
            <span
              className={`fi fi-${c.code}`}
              style={{
                width: 24, height: 18, flexShrink: 0, borderRadius: 2,
              }}
            />
          ),
        }))}
      />
      <span
        className="h-[17px] mx-[10px]"
        style={{ borderLeft: '1px solid rgba(142, 142, 147, 0.2)' }}
      />
      <Input
        variant="borderless"
        placeholder="(555) 123-4567"
        className="flex-1"
        style={{ padding: 0 }}
        value={value}
        onChange={(e) => onChange?.(normalizePhoneNumber(e))}
      />
    </div>
  );
}

PhoneNumberInput.defaultProps = {
  value: undefined,
  onChange: undefined,
};

export default PhoneNumberInput;
