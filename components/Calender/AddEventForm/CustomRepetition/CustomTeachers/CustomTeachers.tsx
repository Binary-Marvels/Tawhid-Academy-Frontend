import { DownOutlined, LoadingOutlined } from '@ant-design/icons';
import { Form, Image, Select } from 'antd';
import React, { useEffect } from 'react';
import { useStore } from '../../../../../store/store';

function CustomTeachers({
  availableUserIsLoading,
  row,
  handleSearch,
  rowIndex,
  updateRowField,
  form,
  treeData,
  preSelectedTeacher,
}: {
  treeData: any;
  form: any;
  availableUserIsLoading: boolean;
  row: any;
  rowIndex: any;
  handleSearch: (value: string) => void;
  updateRowField: (index: number, field: any, value: any) => void;
  preSelectedTeacher?: boolean;
}) {
  const selectedUserCalendar = useStore((state:any) => state.selectedUserCalendar);

  const onChange = (value: any) => {
    if (updateRowField && rowIndex != null && value != null) {
      updateRowField(rowIndex, 'users', value);
    }
  };

  useEffect(() => {
    if (preSelectedTeacher) {
      form.setFieldsValue({ [`users-${rowIndex}`]: selectedUserCalendar?.id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Find a uniqueOption of childrens
  // eslint-disable-next-line no-nested-ternary
  const uniqueOptions = preSelectedTeacher
    ? [
        {
          label: ` ${selectedUserCalendar?.firstName} ${selectedUserCalendar?.lastName} (${selectedUserCalendar?.username})`,
          value: selectedUserCalendar?.id,
        },
      ]
    : treeData
    ? [
        ...new Set(
          treeData && treeData[0]?.children?.map((child: any) => child?.value),
        ),
      ].map((value) => ({
        label:
          treeData
          && treeData[0]?.children?.find((child: any) => child?.value === value)
            ?.title,
        value,
      }))
    : [];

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
            disabled={preSelectedTeacher}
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
              ) // Change the color here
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

CustomTeachers.defaultProps = {
  preSelectedTeacher: false,
};

export default CustomTeachers;
