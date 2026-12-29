/* eslint-disable react/require-default-props */
import {
 Button, Form, Image, Select,
} from 'antd';
import React, { useEffect } from 'react';
import { DownOutlined, LoadingOutlined } from '@ant-design/icons';
import { TotalCountsUsersAvailable } from '../../Calender/AddEventForm/AddEventInterface';
import { useStore } from '../../../store/store';
import EventSharedTreeSelecter from '../EventSharedTreeSelecter/EventSharedTreeSelecter';

function EventAddUsers({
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
  setSelectedTeacher,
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
  setSelectedTeacher: any;
}) {
  const treeData = useStore((state: any) => state.treeData);
  const timezone = useStore((state: any) => state.timezone);
  const setOffset = useStore((state: any) => state.setOffset);

  useEffect(() => {
    form.setFieldValue('users', []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotTypeValue, selectedStartDate, selectedEndDate, repetitionValue, selectedStudent]);

  const handleLoadMore = (event: any, nodeValue: string, nextFrom: number) => {
    // setIsLoading(true);
    event.stopPropagation();
    const foundItem: any = treeData.find((item: any) => item.value === nodeValue);
    if (foundItem?.children?.length > 0) {
      setOffset({
        role: nodeValue?.toLocaleUpperCase(),
        skip: nextFrom,
        take: 10,
      });
    }
  };

  const uniqueOptions = treeData
    ? [...new Set(treeData[0]?.children?.map((child: any) => child?.value))].map((value) => ({
        label: treeData[0]?.children?.find((child: any) => child?.value === value)?.title,
        value,
      }))
    : [];

  // eslint-disable-next-line max-len
  const roleCounts = treeData && allCounts?.find((c: any) => c.role.toLowerCase() === treeData[0]?.value);

  if (uniqueOptions.length > 0 && roleCounts?.nextFrom) {
    uniqueOptions.push({
      label: (
        <div className="flex justify-start items-start w-full">
          <Button
            type="link"
            onClick={(event) => handleLoadMore(event, treeData[0]?.value, roleCounts?.nextFrom)}
            className=" flex justify-start items-center w-full"
          >
            Load More
          </Button>
        </div>
      ),
      value: undefined,
    });
  }

  return (
    <div className="w-full">
      {((timezone?.length !== 0 && selectedStartDate && selectedEndDate) || typeStatus)
        && (slotTypeValue === 'REGULAR' || slotTypeValue === 'COVER_UP' || slotTypeValue === 'DEMO' ? (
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
                    onChange={(e) => setSelectedTeacher(e)}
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
            <EventSharedTreeSelecter
              name="users"
              placeholder="Add Users"
              treeData={treeData}
              disabled={false}
              maxTagCount={1}
              multiple={
                !(
                  slotTypeValue === 'LEAVE'
                  || slotTypeValue === 'BREAK'
                  || slotTypeValue === 'RAMADAN_BREAK'
                )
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

EventAddUsers.defaultProps = {
  teacherId: undefined,
  allCounts: undefined,
  typeStatus: false,
};

export default EventAddUsers;
