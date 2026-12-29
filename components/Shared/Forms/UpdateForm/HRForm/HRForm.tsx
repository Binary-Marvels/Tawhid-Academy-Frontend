/* eslint-disable no-nested-ternary */
import {
 Form, TimePicker, Input, Select, DatePicker,
 Divider,
} from 'antd';
import React, { useState } from 'react';
import dayjs from 'dayjs';
import { HRFormInterface } from './HRForm.interface';
import InputField from '../../InputField/InputField';
import skillsOptions from '../../SkillsOption/SkillsOption';
import UpdateTreeSelector from '../UpdateTreeSelector/UpdateTreeSelector';
import { convertTimezoneNew } from '../../../../../utils/timezone.utils';
// BY AFAQ
import useTagCount from '../../../../../hooks/useTagCount';
import normalizePhoneNumber from '../../../../../utils/phonenumber';
import useAuth from '../../../../../hooks/useAuth';

const { TextArea } = Input;

function HRForm({
  initialValues,
  disabled,
  form,
}: {
  // eslint-disable-next-line react/require-default-props
  form?: any;
  initialValues?: HRFormInterface;
  disabled: boolean;
}) {
  const [startTime, setStartTime] = useState<any | null>(null);
  const { user } = useAuth();
  const handleStartTimeChange = (time: any | null) => {
    setStartTime(time);
  };

  const hiringDate = dayjs(initialValues?.Hr?.hiringDate);

  const timeStringStart = initialValues?.Hr?.shiftTimeStart
    && convertTimezoneNew(
      initialValues?.Hr?.shiftTimeStart,
      initialValues?.Hr?.timezone?.split('-')[0],
    );

  const timeStringEnd = initialValues?.Hr?.shiftTimeEnd
    && convertTimezoneNew(
      initialValues?.Hr?.shiftTimeEnd,
      initialValues?.Hr?.timezone?.split('-')[0],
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

  // BY AFAQ
  const maxTagCount = useTagCount('selectsContainer');

  return (
    <div className="flex justify-center items-center flex-col w-full">
      {initialValues?.Hr && (
        <div className="flex justify-center items-center w-full flex-col">
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col">
            <InputField
              initialValue={initialValues?.Hr?.firstName}
              type="text"
              placeholder="First Name"
              name="firstName"
              label="First Name"
              require
              disabled={disabled}
              errorMessage="Enter your First Name!"
            />
            <InputField
              initialValue={initialValues?.Hr?.lastName}
              type="text"
              placeholder="Last Name"
              name="lastName"
              require
              label="Last Name"
              disabled={disabled}
              errorMessage="Enter your Last Name!"
            />
          </div>
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] mobile:flex-col input">
            <InputField
              initialValue={initialValues?.Hr?.fatherName}
              type="text"
              placeholder="Father Name"
              name="fatherName"
              label="Father Name"
              require={false}
              disabled={disabled}
              errorMessage="Enter your Father Name!"
            />
            <InputField
              initialValue={initialValues?.Hr?.age}
              type="number"
              placeholder="Enter Age"
              name="age"
              require={false}
              disabled={disabled}
              label="Age"
              errorMessage="Enter your Age"
            />
          </div>
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px]  mobile:flex-col input">
            {/* <InputField
              initialValue={initialValues?.Hr?.phone}
              type="number"
              placeholder="0000 0000 0000"
              name="phone"
              label="Phone"
              require
              disabled={disabled}
              errorMessage="Phone Number!"
            /> */}
            <Form.Item
              label="Phone"
                // placeholder="0000 0000 0000"
              initialValue={initialValues?.Hr?.phone}
              getValueFromEvent={(e) => normalizePhoneNumber(e)}
              name="phone"
              className="w-full input h-full"
              rules={[
            {
              required: true,
            },
          ]}
            >
              <Input className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]" />
            </Form.Item>
            {/* <InputField
              initialValue={initialValues?.Hr?.alternatePhone}
              type="number"
              placeholder="0000 0000 0000"
              name="alternatePhone"
              label="Alternate Phone"
              require={false}
              disabled={disabled}
              errorMessage="Alternate Phone Number"
            /> */}
            <Form.Item
              label="Alternate Phone"
              // placeholder="+000 0000 0000"
              name="alternatePhone"
              initialValue={initialValues?.Hr?.alternatePhone}
              getValueFromEvent={(e) => normalizePhoneNumber(e)}
              className="w-full input h-full"
            >
              <Input className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]" />
            </Form.Item>
          </div>
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col  ">
            <Form.Item
              label="Hiring date"
              name="hiringDate"
              initialValue={hiringDate}
              className="w-full date h-full"
              rules={[{ required: true, message: 'Select Hiring Date!' }]}
            >
              <DatePicker
                placeholder="DD-MMM-YYYY"
                format="DD-MMM-YYYY"
                style={{ width: '100%', height: '30px' }}
              />
            </Form.Item>
            <InputField
              initialValue={initialValues?.Hr?.qualification}
              type="text"
              placeholder="Qualification"
              name="qualification"
              label="Qualification"
              require={false}
              disabled={disabled}
              errorMessage="Qualification!"
            />
          </div>

          <div className="w-[100%] h-[68px]">
            <UpdateTreeSelector
              disabled={disabled}
              initialValue={initialValues?.Hr?.timezone}
              onChange={onChange}
            />

          </div>
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input  flex-col ">
            {/* <div className="w-[100%] h-full">
              <UpdateTreeSelector
                initialValue={initialValues?.Hr?.timezone}
                onChange={onChange}
              />
            </div> */}
            <div className="flex items-center w-[100%] h-[68px] mobile:h-[136px] mobile:flex-col gap-x-[10px] ">
              <Form.Item
                label="Shift Start"
                name="shiftTimeStart"
                rules={[
                  {
                    required: true,
                    message: 'Select start time!',
                  },
                ]}
                initialValue={dayjs(timeStringStart, 'HH:mm')}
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
                    message: 'Select end time!',
                  },
                  { validator: validateEndTime },
                ]}
                initialValue={dayjs(timeStringEnd, 'HH:mm')}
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
          </div>

          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px]  mobile:flex-col input">
            <InputField
              initialValue={initialValues?.Hr?.salary}
              type="number"
              placeholder="Salary"
              name="salary"
              label="Salary"
              require={false}
              disabled={disabled}
              errorMessage="Salary"
            />

            <InputField
              initialValue={initialValues?.Hr?.zoomId}
              type="text"
              placeholder="Zoom Link"
              name="zoomId"
              require={false}
              label="Zoom Link"
              disabled={disabled}
              errorMessage="Zoom Link"
            />
          </div>
          <div
            className="flex justify-center items-center w-full gap-x-[10px] h-[68px] mobile:h-[136px]  mobile:flex-col"
            id="selectsContainer"
          >
            <Form.Item
              name="skills"
              label="Skills"
              initialValue={
                initialValues?.Hr?.skills === 'undefined'
                  ? ''
                  : initialValues?.Hr?.skills
              }
              className="w-full h-full input"
            >
              <Select
                placeholder="Skills"
                style={{ width: '100%', height: '30px' }}
                options={skillsOptions}
                mode="multiple"
                maxTagCount={maxTagCount}
              />
            </Form.Item>
            {user === 'ADMIN' || user === 'HR' ? (
              <InputField
                type="email"
                placeholder="example@gmail.com"
                initialValue={initialValues?.Hr?.alternateEmail}
                name="alternateEmail"
                require={false}
                disabled={disabled}
                label="Personal Email"
                errorMessage="Enter your Personal Email"
              />
              ) : '' }
          </div>
          <div className="flex justify-center items-center w-full">
            <Form.Item
              initialValue={
                initialValues?.Hr?.additionalNotes === 'undefined'
                  ? ''
                  : initialValues?.Hr?.additionalNotes
              }
              label="Additional Notes"
              name="additionalNotes"
              // rules={[
              //   {
              //     required: true,
              //     message: 'Enter your Additional Notes!',
              //   },
              // ]}
              className="flex justify-center items-center w-full textarea"
            >
              <TextArea
                style={{
                  width: '100%',
                  height: '100px',
                  borderRadius: '30px',
                  paddingLeft: '20px',
                }}
              />
            </Form.Item>
          </div>
          <Divider className="border-2" />
          <div className="w-full text-left pb-3 text-[#334466]">
            <h2 className="">Bank Details</h2>
          </div>
          <div className="flex items-center w-[100%] h-[68px] mobile:h-[136px] mobile:flex-col gap-x-[10px]">
            <InputField
              type="text"
              placeholder="Account Title"
              name="accountTitle"
              label="Account Title"
              require={false}
              disabled={disabled}
              errorMessage="Account Title!"
              initialValue={initialValues?.Hr?.BankDetail?.accountTitle}
            />
            <InputField
              type="text"
              placeholder="Bank Name"
              name="bankName"
              label="Bank Name"
              require={false}
              disabled={disabled}
              errorMessage="Bank Name!"
              initialValue={initialValues?.Hr?.BankDetail?.bankName}
            />
          </div>
          <div className="w-[100%] h-[68px]">

            <InputField
              type="text"
              placeholder="IBAN"
              name="iban"
              label="IBAN"
              require={false}
              disabled={disabled}
              errorMessage="IBAN!"
              initialValue={initialValues?.Hr?.BankDetail?.iban}
            />
          </div>
        </div>
      )}
    </div>
  );
}

HRForm.defaultProps = {
  initialValues: '',
};

export default HRForm;
