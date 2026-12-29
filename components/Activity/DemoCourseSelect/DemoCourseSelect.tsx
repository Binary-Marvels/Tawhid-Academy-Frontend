import { Empty, Select } from 'antd';
import React from 'react';
import useDemoCourseOptions from '../useDemoCourseOptions';

function DemoCourseSelect({
  demoCourseId,
  setDemoCourseId,
}: {
  demoCourseId: number | undefined;
  setDemoCourseId: (demoCourseId: number | undefined) => void;
}) {
  const { options, isLoading, setSearch } = useDemoCourseOptions(
    demoCourseId ? [demoCourseId] : [],
  );

  return (
    <Select
      showSearch
      placeholder="Select Demo Course"
      // the server does the searching
      filterOption={false}
      onSearch={setSearch}
      // show the full list again the next time it opens
      onOpenChange={(open) => !open && setSearch('')}
      loading={isLoading}
      value={demoCourseId}
      options={options}
      onChange={(val) => setDemoCourseId(val as number | undefined)}
      allowClear
      className="customSelect w-full h-[40px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
      popupClassName="!min-w-[220px] !left-1/2 !-translate-x-1/2"
      getPopupContainer={(trigger) => trigger.parentElement}
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Demo Courses" />}
    />
  );
}

export default DemoCourseSelect;
