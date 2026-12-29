import { Form, Image, Select } from 'antd';
import React, { useEffect } from 'react';
import { DownOutlined, LoadingOutlined } from '@ant-design/icons';
import SharedTreeSelector from '../SharedTreeSelecter/SharedTreeSelecter';
import { useStore } from '../../../../store/store';
import { TotalCountsUsersAvailable } from '../AddEventInterface';

function AddUsers({
  teacherId,
  availableUserIsLoading,
  handleSearch,
  selectedStartDate,
  selectedEndDate,
  allCounts,
  slotTypeValue,
  form,
  repetitionValue,
  selectedStudent,
  typeStatus,
  userData,
  coverupDemo,
}: {
  form: any;
  selectedStudent: number | null;
  repetitionValue: string;
  teacherId?: number;
  availableUserIsLoading: boolean;
  handleSearch: (value: string) => void;
  selectedStartDate: string | null;
  selectedEndDate: string | null;
  allCounts?: TotalCountsUsersAvailable;
  slotTypeValue: string | null;
  typeStatus?: boolean;
  userData?: any;
  coverupDemo?: any;
}) {
  const treeData = useStore((state: any) => state.treeData);
  const timezone = useStore((state: any) => state.timezone);

  useEffect(() => {
    form.setFieldValue('users', []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    slotTypeValue,
    selectedStartDate,
    selectedEndDate,
    repetitionValue,
    selectedStudent,
  ]);

  useEffect(() => {
    if (coverupDemo) {
      form.resetFields(['users']);
    }
  }, [userData, form, coverupDemo]);

  // Find a uniqueOption of childrens
  const uniqueOptions = treeData
    && [
      ...new Set(
        treeData && treeData[0]?.children?.map((child: any) => child?.value),
      ),
    ].map((value) => ({
      label:
        treeData
        && treeData[0]?.children?.find((child: any) => child?.value === value)
          ?.title,
      value,
    }));

  return (
    <div className="w-full">
      {((timezone?.length !== 0 && selectedStartDate && selectedEndDate)
        || typeStatus)
        && (slotTypeValue === 'REGULAR'
          || slotTypeValue === 'COVER_UP'
          || slotTypeValue === 'DEMO' ? (
          selectedStudent && (
            // eslint-disable-next-line react/jsx-indent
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
              <div className="w-full">
                <Form.Item
                  name="users"
                  className="w-full customSelecter !mb-[0px]"
                  rules={[{ required: true, message: `Add teacher!` }]}
                >
                  <Select
                    style={{
                      width: '100%',
                      padding: '0px',
                    }}
                    dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                    placeholder="Add teacher"
                    allowClear
                    onSearch={(e) => handleSearch(e)}
                    showSearch
                    filterOption={false}
                    suffixIcon={
                      availableUserIsLoading ? (
                        <LoadingOutlined style={{ color: 'blue' }} />
                      ) : (
                        <DownOutlined />
                      ) // Change the color here
                    }
                    notFoundContent="No Teacher Found!"
                    className="!shadow-none !outline-none !min-h-[40px]"
                    options={uniqueOptions}
                    loading={availableUserIsLoading}
                  />
                </Form.Item>
              </div>
            </div>
          )
        ) : (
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
              name="users"
              placeholder="Add Users"
              treeData={treeData}
              disabled={false}
              // maxTagCount={2}
              multiple={
                !(slotTypeValue === 'LEAVE' || slotTypeValue === 'BREAK')
              }
              teacherId={teacherId}
              handleSearch={handleSearch}
              loading={availableUserIsLoading}
              counts={allCounts}
              slotTypeValue={slotTypeValue}
            />
          </div>
        ))}
    </div>
  );
}

AddUsers.defaultProps = {
  teacherId: undefined,
  allCounts: undefined,
  typeStatus: false,
  coverupDemo: false,
  userData: undefined,
};

export default AddUsers;
