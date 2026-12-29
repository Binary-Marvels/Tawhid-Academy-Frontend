import React from 'react';
import { Input } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

function SearchBox({
  placeholder,
  className,
  value,
  onChange,
}: {
  placeholder: string;
  className?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      suffix={<SearchOutlined style={{ color: '#868686' }} />}
      className={className || "w-full tabletminSm:!w-[210px]"}
      style={{
        height: 30,
        borderRadius: 4.5,
        border: '1px solid #8E8E93',
      }}
    />
  );
}

export default SearchBox;

SearchBox.defaultProps = {
  className: undefined,
};
