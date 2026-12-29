import {
 Form, Image, Select, TreeSelect,
} from 'antd';
import React, { useEffect } from 'react';
import { DownOutlined } from '@ant-design/icons';
import { EventType } from '../../CalenderEditEventModal/CalenderEditEvent.interface';

function EditUserSlot({
  editableEvent,
  handleSearch,
  slotTypeValue,
  form,
  typeStatus,
  teacher,
  calendar,
}: {
  editableEvent?: EventType;
  handleSearch: (value: string) => void;
  slotTypeValue: string;
  form: any;
  typeStatus?: boolean;
  teacher?: any;
  calendar?: boolean;
}) {
  useEffect(() => {
    if (!calendar && editableEvent?.extendedProps?.users?.length !== 0) {
      if (typeStatus && !teacher) {
        const users = editableEvent?.extendedProps?.users
          ?.map((child: any) => {
            if (
              slotTypeValue === 'REGULAR'
              || slotTypeValue === 'DEMO'
              || slotTypeValue === 'COVER_UP'
              || slotTypeValue === 'LEAVE'
            ) {
              if (child.role === 'TEACHER') {
                return {
                  label: ` ${child?.firstName} ${child?.lastName} (${child?.name})`,
                  value: child.id,
                };
              }
              return null;
            }

            return {
              label: ` ${child?.firstName} ${child?.lastName} (${child?.name})`,
              value: child.id,
            };
          })
          .filter((u: any) => u !== null);
        if (users && users?.length !== 0) {
          form.setFieldsValue({
            users: users[0]?.value,
          });
        }
      } else if (teacher) {
        form.setFieldsValue({
          users: teacher.id,
        });
      } else {
        form.setFieldsValue({
          users: editableEvent?.extendedProps?.users
            ?.map((child: any) => {
              if (
                slotTypeValue === 'REGULAR'
                || slotTypeValue === 'DEMO'
                || slotTypeValue === 'COVER_UP'
                || slotTypeValue === 'LEAVE'
              ) {
                if (child.role === 'TEACHER') {
                  return {
                    label: ` ${child?.firstName} ${child?.lastName} (${child?.name})`,
                    value: child.id,
                  };
                }
                return null;
              }

              return {
                label: ` ${child?.firstName} ${child?.lastName} (${child?.name})`,
                value: child.id,
              };
            })
            .filter((u: any) => u !== null),
        });
      }
    } else if (calendar && teacher) {
      form.setFieldsValue({
        users: teacher.id,
      });
    }
  }, [editableEvent?.extendedProps?.users, slotTypeValue, form, teacher, typeStatus, calendar]);

  const uniqueOptions: any = teacher
    ? [
        {
          label: ` ${teacher?.firstName} ${teacher?.lastName} (${teacher?.username})`,
          value: teacher.id,
        },
      ]
    : editableEvent?.extendedProps?.users
        ?.map((child: any) => {
          if (
            slotTypeValue === 'REGULAR'
            || slotTypeValue === 'DEMO'
            || slotTypeValue === 'COVER_UP'
            || slotTypeValue === 'LEAVE'
          ) {
            if (child.role === 'TEACHER') {
              return {
                label: ` ${child?.firstName} ${child?.lastName} (${child?.name})`,
                value: child.id,
              };
            }
            return null;
          }

          return {
            label: ` ${child?.firstName} ${child?.lastName} (${child?.name})`,
            value: child.id,
          };
        })
        .filter((u: any) => u !== null);

  return typeStatus ? (
    <div
      className="flex justify-center items-center w-full px-[20px] py-[10px]"
      style={{ borderBottom: '2px solid  #F5F6F7' }}
    >
      <div className="flex justify-center items-center w-[30px] h-[30px]">
        <Image src="/assets/icons/usersM.svg" alt="img" preview={false} width={30} height={30} />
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
            disabled
            allowClear
            onSearch={(e) => handleSearch(e)}
            showSearch
            filterOption={false}
            suffixIcon={<DownOutlined />}
            notFoundContent="No Teacher Found!"
            className="!shadow-none !outline-none !min-h-[40px]"
            options={uniqueOptions}
            // loading={availableUserIsLoading}
          />
        </Form.Item>
      </div>
    </div>
  ) : (
    <div
      className="flex justify-center items-center w-full px-[20px] py-[10px]"
      style={{ borderBottom: '2px solid  #F5F6F7' }}
    >
      <div className="flex justify-center items-center w-[30px] h-[30px]">
        <Image src="/assets/icons/usersM.svg" alt="img" preview={false} width={30} height={30} />
      </div>
      <Form.Item name="users" className="w-full customSelecter !mb-[0px]" id="selectsContainer">
        <TreeSelect
          placeholder="Add Users"
          multiple
          onSearch={(res) => handleSearch(res)}
          // maxTagCount={maxTagCount}
          filterTreeNode={false}
          treeExpandAction="click"
          className="userTreeSelector !shadow-none !outline-none"
          style={{
            width: '100%',
            minHeight: '40px',
            padding: '0px',
          }}
          dropdownStyle={{ maxHeight: 800, overflow: 'auto' }}
          allowClear
          showSearch
          disabled
        />
      </Form.Item>
    </div>
  );
}

EditUserSlot.defaultProps = {
  typeStatus: false,
  teacher: false,
  editableEvent: false,
  calendar: false,
};

export default EditUserSlot;
