import { DownOutlined, LoadingOutlined } from '@ant-design/icons';
import {
 Button, Form, Image, Select,
} from 'antd';
import React from 'react';
import { useStore } from '../../../../store/store';

function EventCustomTeachers({
  availableUserIsLoading,
  row,
  handleSearch,
  rowIndex,
  updateRowField,
  treeData,
  setUserNotAvailableLayout,
  allCounts,
}: {
  treeData: any;
  availableUserIsLoading: boolean;
  row: any;
  allCounts: any;
  rowIndex: any;
  handleSearch: (value: string) => void;
  setUserNotAvailableLayout: any;
  updateRowField: (index: number, field: any, value: any) => void;
}) {
  const setOffset = useStore((state: any) => state.setOffset);

  const onChange = (value: any) => {
    if (value === undefined) {
      // Clear action triggered
      setUserNotAvailableLayout(null);
    }
    setUserNotAvailableLayout({ id: value });
    if (updateRowField && rowIndex != null && value != null) {
      updateRowField(rowIndex, 'users', value);
    }
  };

  const uniqueOptions = treeData
    ? [...new Set(treeData && treeData[0]?.children?.map((child: any) => child?.value))].map(
        (value) => ({
          label:
            treeData && treeData[0]?.children?.find((child: any) => child?.value === value)?.title,
          value,
        }),
      )
    : [];

  const handleLoadMore = (event: any, nodeValue: string, nextFrom: number) => {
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

  const roleCounts = treeData
  && allCounts?.find((c: any) => c.role.toLowerCase() === treeData[0]?.value);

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
    <div
      className="flex justify-center items-center w-full px-[20px] py-[10px]"
      style={{ borderBottom: '2px solid  #F5F6F7' }}
    >
      <div className="flex justify-center items-center w-[30px] h-[30px]">
        <Image src="/assets/icons/usersM.svg" alt="img" preview={false} width={30} height={30} />
      </div>
      <div className="w-full">
        <Form.Item
          key={row}
          name={`users-${rowIndex}`}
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
            onChange={onChange}
            onSearch={(e) => handleSearch(e)}
            notFoundContent="No Teacher Found!"
            filterOption={false}
            showSearch
            suffixIcon={
              availableUserIsLoading ? (
                <LoadingOutlined style={{ color: 'blue' }} />
              ) : (
                <DownOutlined />
              )
            }
            className="!shadow-none !outline-none !min-h-[40px]"
            options={uniqueOptions}
            loading={availableUserIsLoading}
          />
        </Form.Item>
      </div>
    </div>
  );
}

export default EventCustomTeachers;
