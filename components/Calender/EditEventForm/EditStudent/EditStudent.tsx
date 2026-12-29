import React from 'react';
import { TeamOutlined } from '@ant-design/icons';
import { Form, Select } from 'antd';
import { EventType } from '../../CalenderEditEventModal/CalenderEditEvent.interface';

function EditStudent({ editableEvent }: { editableEvent: EventType }) {
  const student = editableEvent?.extendedProps?.users
    ?.filter((user: any) => user.role === 'STUDENT')
    ?.map((std: any) => ({
      label: `${std?.firstName} - ${std?.lastName} (${std?.name})`,
      value: `${std?.id}`,
      key: std?.id,
    }));

  return (
    <div
      className="flex justify-center items-center w-full py-[10px] px-[20px]"
      style={{ borderBottom: ' 2px solid  #F5F6F7' }}
    >
      <div className="flex justify-center items-center w-[30px] h-[30px]">
        <TeamOutlined className="text-[20px] !text-[#6b7a99] font-bold" />
      </div>
      <div className="w-full">
        <div className="flex justify-between items-center w-full">
          <Form.Item
            name="student"
            className="w-full customSelecter !mb-[0px]"
            initialValue={student?.map((std: any) => std?.value)}
          >
            <Select
              placeholder="Add Students"
              className="!shadow-none !outline-none"
              style={{ width: '100%', height: '40px', padding: '0px' }}
              options={student}
              disabled
            />
          </Form.Item>
        </div>
      </div>
    </div>
  );
}

export default EditStudent;
