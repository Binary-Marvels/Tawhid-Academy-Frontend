import React, { useState } from 'react';
import { Form, Input, TimePicker } from 'antd';
import dayjs from 'dayjs';
import InputField from '../../InputField/InputField';
import normalizePhoneNumber from '../../../../../utils/phonenumber';
import TimeZoneTreesSelector from '../TimeZoneTreeSelector/TimeZoneTreeSelector';

function CreateAdminForm() {
  const [startTime, setStartTime] = useState<any | null>(null);

  const handleStartTimeChange = (time: any | null) => {
    setStartTime(time);
  };

  // Custom validation rule
  const validateEndTime = (_: any, value: any | null) => {
    const time1 = dayjs(value).format('HH:mm A');
    const time2 = dayjs(startTime).format('HH:mm A');
    if (startTime && value && time1 === time2) {
      return Promise.reject(
        new Error('End time must be different from start time'),
      );
    }
    return Promise.resolve();
  };

  return (
    <div className="flex  justify-center items-center w-full flex-col">
      <div className="flex justify-center items-center w-full flex-col">
        <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col  ">
          <InputField
            type="text"
            placeholder="First Name"
            name="firstName"
            label="First Name"
            require
            errorMessage="Enter your First Name!"
          />

          <InputField
            type="text"
            placeholder="Last Name"
            name="lastName"
            require
            label="Last Name"
            errorMessage="Enter your Last Name!"
          />
        </div>

        <div className="w-[100%] h-[68px]">
          <TimeZoneTreesSelector />
        </div>
        <div className="flex items-center w-[100%] mobile:flex-col h-[68px] mobile:h-[136px] gap-x-[10px] ">
          <Form.Item
            label="Shift Start"
            name="shiftTimeStart"
            rules={[
              {
                required: true,
                message: 'Please select start time!',
              },
            ]}
            className="w-full input h-full"
          >
            <TimePicker
              minuteStep={30}
              showNow={false}
              placeholder="Shift Start"
              use12Hours
              onChange={handleStartTimeChange}
              format="h:mm a"
              className="h-[30px]"
              style={{ borderRadius: '30px', width: '100%' }}
            />
          </Form.Item>
          <Form.Item
            label="Shift End"
            name="shiftTimeEnd"
            rules={[
              {
                required: true,
                message: 'Please select end time!',
              },
              { validator: validateEndTime },
            ]}
            className="w-full input h-full"
          >
            <TimePicker
              minuteStep={30}
              showNow={false}
              placeholder="Shift End"
              use12Hours
              format="h:mm a"
              className="h-[30px]"
              style={{ borderRadius: '30px', width: '100%' }}
            />
          </Form.Item>
        </div>

        <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col  ">
          <Form.Item
            label="Phone"
            getValueFromEvent={(e) => normalizePhoneNumber(e)}
            name="phone"
            className="w-full input h-full"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input placeholder="+0000 0000 0000" className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]" />
          </Form.Item>

          <Form.Item
            label="Alternate Phone"
            name="alternatePhone"
            getValueFromEvent={(e) => normalizePhoneNumber(e)}
            className="w-full input h-full"
          >
            <Input placeholder="+000 0000 0000" className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]" />
          </Form.Item>
        </div>
        <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col  ">
          <InputField
            type="text"
            placeholder="Zoom Link"
            name="zoomId"
            require={false}
            label="Zoom Link"
            errorMessage="Zoom Link"
          />

          <InputField
            type="number"
            placeholder="Enter Age"
            name="age"
            require={false}
            label="Age"
            errorMessage="Enter your Age"
          />
        </div>
      </div>
    </div>
  );
}

export default CreateAdminForm;
