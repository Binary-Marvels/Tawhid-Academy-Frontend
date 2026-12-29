/* eslint-disable react/require-default-props */
import { Empty, Select } from 'antd';
import React from 'react';
import useDemoCourseOptions from '../useDemoCourseOptions';

interface DemoCourseMultiSelectProps {
  value?: number[];
  onChange?: (value: number[]) => void;
  // Demo courses already linked, so their names show before the list has loaded
  selectedOptions?: { label: string; value: number }[];
  disabled?: boolean;
}

function DemoCourseMultiSelect({
  value, onChange, selectedOptions, disabled,
}: DemoCourseMultiSelectProps) {
  const { options, isLoading, setSearch } = useDemoCourseOptions(value ?? [], selectedOptions);

  return (
    <Select
      mode="multiple"
      showSearch
      allowClear
      // the server does the searching
      filterOption={false}
      onSearch={setSearch}
      // show the full list again the next time it opens
      onOpenChange={(open) => !open && setSearch('')}
      placeholder={disabled ? 'Not available: a lesson is selected' : 'Select Demo Course(s)'}
      className="multi-select-auto-height"
      style={{ width: '100%', opacity: disabled ? 0.5 : 1 }}
      loading={isLoading}
      disabled={disabled}
      options={options}
      value={value}
      onChange={(ids) => {
        // picking one clears the typed text, so clear the search with it
        setSearch('');
        onChange?.(ids);
      }}
      notFoundContent={
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Demo Courses" />
      }
    />
  );
}

export default DemoCourseMultiSelect;
