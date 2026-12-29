import React, { useState } from 'react';
import { Form, Input, TimePicker } from 'antd';
import dayjs from 'dayjs';
import InputField from '../../InputField/InputField';
import UpdateTreeSelector from '../../UpdateForm/UpdateTreeSelector/UpdateTreeSelector';
import { User } from '../../../../EditProfile/EditProfile.interface';
import { convertTimezoneNew } from '../../../../../utils/timezone.utils';
import normalizePhoneNumber from '../../../../../utils/phonenumber';

function AdminForm({
  initialValues,
  disabled,
  form,
}: {
  // eslint-disable-next-line react/require-default-props
  form?: any;
  initialValues: User;
  disabled: boolean;
}) {
  const [startTime, setStartTime] = useState<any | null>(null);

  const handleStartTimeChange = (time: any | null) => {
    setStartTime(time);
  };

  const timeStringStart = initialValues?.Admin?.shiftTimeStart
    && convertTimezoneNew(
      initialValues?.Admin?.shiftTimeStart,
      initialValues?.Admin?.timezone?.split('-')[0],
    );

  const timeStringEnd = initialValues?.Admin?.shiftTimeEnd
    && convertTimezoneNew(
      initialValues?.Admin?.shiftTimeEnd,
      initialValues?.Admin?.timezone?.split('-')[0],
    );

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
      return Promise.reject(
        new Error('End time must be different from start time'),
      );
    }
    return Promise.resolve();
  };

  return (
    <div className="flex  justify-center items-center w-full flex-col">
      {initialValues?.Admin && (
        <div className="flex justify-center items-center w-full flex-col">
          <div className="flex justify-center items-center w-full gap-x-[10px] input mobile:flex-col  ">
            <InputField
              type="text"
              placeholder="First Name"
              name="firstName"
              label="First Name"
              initialValue={initialValues?.Admin?.firstName}
              disabled={disabled}
              require
              errorMessage="Enter your First Name!"
            />

            <InputField
              type="text"
              initialValue={initialValues?.Admin?.lastName}
              disabled={disabled}
              placeholder="Last Name"
              name="lastName"
              require
              label="Last Name"
              errorMessage="Enter your Last Name!"
            />
          </div>

          <div className=" w-[100%]">
            <UpdateTreeSelector
              initialValue={initialValues?.Admin?.timezone}
              onChange={onChange}
              disabled={disabled}
            />
          </div>
          <div className="flex items-center w-[100%] mobile:flex-col gap-x-[10px] ">
            <Form.Item
              label="Shift Time Start"
              name="shiftTimeStart"
              initialValue={dayjs(timeStringStart, 'HH:mm')}
              key={initialValues?.Admin?.shiftTimeStart}
              rules={[
                {
                  required: true,
                  message: 'Please select start time!',
                },
              ]}
              className="w-full input"
            >
              <TimePicker
                minuteStep={30}
                showNow={false}
                placeholder="Shift Time Start"
                use12Hours
                onChange={handleStartTimeChange}
                format="h:mm a"
                className="h-[50px]"
                style={{ borderRadius: '30px', width: '100%' }}
              />
            </Form.Item>
            <Form.Item
              label="Shift Time End"
              name="shiftTimeEnd"
              key={initialValues?.Admin?.shiftTimeEnd}
              initialValue={dayjs(timeStringEnd, 'HH:mm')}
              rules={[
                {
                  required: true,
                  message: 'Please select end time!',
                },
                { validator: validateEndTime },
              ]}
              className="w-full input"
            >
              <TimePicker
                minuteStep={30}
                showNow={false}
                placeholder="Shift Time End"
                use12Hours
                format="h:mm a"
                className="h-[50px]"
                style={{ borderRadius: '30px', width: '100%' }}
              />
            </Form.Item>
          </div>

          <div className="flex justify-center items-center w-full gap-x-[10px] input mobile:flex-col  ">
            {/* <InputField
              type="number"
              initialValue={initialValues?.Admin?.phone}
              disabled={disabled}
              placeholder="0000 0000 0000"
              name="phone"
              label="Phone"
              require
              errorMessage="Phone Number!"
            /> */}
            <Form.Item
              label="Phone"
              // placeholder="0000 0000 0000"
              initialValue={initialValues?.Admin?.phone}
              getValueFromEvent={(e) => normalizePhoneNumber(e)}
              name="phone"
              className="w-full input"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input className="h-[50px] pl-[15px] text-[20px] font-[500] !text-[black] rounded-[30px]" />
            </Form.Item>

            {/* <InputField
              type="number"
              initialValue={initialValues?.Admin?.alternatePhone}
              placeholder="0000 0000 0000"
              name="alternatePhone"
              disabled={disabled}
              label="Alternate Phone"
              require={false}
              errorMessage="Alternate Phone Number"
            /> */}
            <Form.Item
              label="Alternate Phone"
              // placeholder="+000 0000 0000"
              name="alternatePhone"
              initialValue={initialValues?.Admin?.alternatePhone}
              getValueFromEvent={(e) => normalizePhoneNumber(e)}
              className="w-full input"
            >
              <Input className="h-[50px] pl-[15px] text-[20px] font-[500] !text-[black] rounded-[30px]" />
            </Form.Item>
          </div>
          <div className="flex justify-center items-center w-full gap-x-[10px] input mobile:flex-col   ">
            <InputField
              type="text"
              placeholder="Zoom Link"
              initialValue={initialValues?.Admin?.zoomId}
              name="zoomId"
              disabled={disabled}
              require={false}
              label="Zoom Link"
              errorMessage="Zoom Link"
            />

            <InputField
              type="number"
              initialValue={initialValues?.Admin?.age}
              placeholder="Enter Age"
              name="age"
              require={false}
              disabled={disabled}
              label="Age"
              errorMessage="Enter your Age"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminForm;
