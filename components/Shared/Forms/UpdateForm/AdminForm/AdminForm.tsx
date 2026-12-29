import React, { useState } from 'react';
import { Form, Input, TimePicker } from 'antd';
import dayjs from 'dayjs';
import InputField from '../../InputField/InputField';
import UpdateTreeSelector from '../UpdateTreeSelector/UpdateTreeSelector';
import { convertTimezoneNew } from '../../../../../utils/timezone.utils';
import normalizePhoneNumber from '../../../../../utils/phonenumber';

function AdminForm({
  initialValues,
  disabled,
  form,
}: {
  // eslint-disable-next-line react/require-default-props
  form?: any;
  initialValues: any;
  disabled: boolean;
}) {
  const [startTime, setStartTime] = useState<any | null>(null);

  const handleStartTimeChange = (time: any | null) => {
    setStartTime(time);
  };

  const timeStringStart = initialValues?.shiftTimeStart
    && convertTimezoneNew(initialValues?.shiftTimeStart, initialValues?.timezone?.split('-')[0]);

  const timeStringEnd = initialValues?.shiftTimeEnd
    && convertTimezoneNew(initialValues?.shiftTimeEnd, initialValues?.timezone?.split('-')[0]);

  const onChange = (value: string) => {
    if (value) {
      form.setFieldValue('availableTime', []);
    }
  };

  // Custom validation rule
  const validateEndTime = (_: any, value: any | null) => {
    const time1 = dayjs(value).format('HH:mm A');
    const time2 = dayjs(startTime).format('HH:mm A');
    if (startTime && value && time1 === time2) {
      return Promise.reject(new Error('End time must be different from start time'));
    }
    return Promise.resolve();
  };

  return (
    <div className="flex  justify-center items-center w-full flex-col">
      <div className="flex justify-center items-center w-full flex-col">
        <div className="flex justify-center items-center w-full gap-x-[10px] h-[68px] mobile:h-[136px] input mobile:flex-col">
          <InputField
            type="text"
            placeholder="First Name"
            name="firstName"
            label="First Name"
            initialValue={initialValues?.firstName}
            disabled={disabled}
            require
            errorMessage="Enter your First Name!"
          />

          <InputField
            type="text"
            initialValue={initialValues?.lastName}
            disabled={disabled}
            placeholder="Last Name"
            name="lastName"
            require
            label="Last Name"
            errorMessage="Enter your Last Name!"
          />
        </div>

        <div className="w-full h-[68px]">
          <UpdateTreeSelector
            disabled={disabled}
            initialValue={initialValues?.timezone}
            onChange={onChange}
          />
        </div>
        <div className="flex items-center h-[68px] mobile:h-[136px] w-full mobile:flex-col gap-x-[10px] ">
          <Form.Item
            label="Shift Start"
            name="shiftTimeStart"
            initialValue={timeStringStart ? dayjs(timeStringStart, 'HH:mm') : null}
            key={initialValues?.shiftTimeStart}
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
            key={initialValues?.shiftTimeEnd}
            initialValue={timeStringEnd ? dayjs(timeStringEnd, 'HH:mm') : null}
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
            initialValue={initialValues?.phone}
            getValueFromEvent={(e) => normalizePhoneNumber(e)}
            name="phone"
            className="w-full input h-full"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder="Phone"
              className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
            />
          </Form.Item>

          <Form.Item
            label="Alternate Phone"
            name="alternatePhone"
            initialValue={initialValues?.alternatePhone}
            getValueFromEvent={(e) => normalizePhoneNumber(e)}
            className="w-full input h-full"
          >
            <Input
              placeholder="Alternate Phone"
              className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
            />
          </Form.Item>
        </div>
        <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col   ">
          <InputField
            type="text"
            placeholder="Zoom Link"
            initialValue={initialValues?.zoomId}
            name="zoomId"
            disabled={disabled}
            require={false}
            label="Zoom Link"
            errorMessage="Zoom Link"
          />

          <InputField
            type="number"
            initialValue={initialValues?.age}
            placeholder="Enter Age"
            name="age"
            require={false}
            disabled={disabled}
            label="Age"
            errorMessage="Enter your Age"
          />
        </div>
      </div>
    </div>
  );
}

export default AdminForm;
