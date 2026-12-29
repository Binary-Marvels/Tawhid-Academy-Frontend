import { Image } from 'antd';
import React, { useEffect } from 'react';
import SharedTreeSelector from '../../SharedTreeSelecter/SharedTreeSelecter';
import { TotalCountsUsersAvailable } from '../../AddEventInterface';

function CustomUsers({
  form,
  rowIndex,
  teacherId,
  handleSearch,
  availableUserIsLoading,
  allCounts,
  updateRowField,
  customRepetitionStartDate,
  customRepetitionEndDate,
  customRepetitionDate,
  customRepetitionValue,
  treeData,
slotTypeValue,
}: {
  treeData: any
  form: any
  rowIndex: number;
  teacherId: number | undefined;
  customRepetitionStartDate: any;
  customRepetitionEndDate: any;
  customRepetitionDate: any
  customRepetitionValue: any
  handleSearch: (value: string) => void;
  availableUserIsLoading: boolean;
  allCounts: TotalCountsUsersAvailable;
  updateRowField: (index: number, field: any, value: any) => void;
slotTypeValue:any
}) {
  useEffect(() => {
    form.setFieldValue(`users-${rowIndex}`, []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customRepetitionStartDate,
    customRepetitionEndDate,
    customRepetitionDate,
    customRepetitionValue]);

    // console.log("slotTypeValue", slotTypeValue);

  return (
    <div
      className="flex justify-center items-center w-full px-[20px] py-[10px]"
      style={{ borderBottom: '2px solid  #F5F6F7' }}
    >
      <div className="flex justify-center items-center w-[30px] h-[30px]">
        <Image
          src="/assets/icons/usersM.svg"
          alt="img"
          preview={false}
          width={30}
          height={30}
        />
      </div>
      <SharedTreeSelector
        name={`users-${rowIndex}`}
        placeholder="Add Users"
        treeData={treeData}
        // maxTagCount={1}
        multiple
        disabled={false}
        teacherId={teacherId}
        handleSearch={handleSearch}
        loading={availableUserIsLoading}
        counts={allCounts}
        updateRowField={updateRowField}
        rowIndex={rowIndex}
        slotTypeValue={slotTypeValue}
      />
    </div>
  );
}

export default CustomUsers;
