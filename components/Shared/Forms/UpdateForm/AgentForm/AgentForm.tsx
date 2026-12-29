/* eslint-disable no-nested-ternary */
import {
 Form, TimePicker, Input, Select, DatePicker,
 Divider,
} from 'antd';
import React, { useState } from 'react';
import dayjs from 'dayjs';
import { InitialValuesInterface } from '../BasicInformationUserForm/BasicInformationUserFrom.interface';
import InputField from '../../InputField/InputField';
import skillsOptions from '../../SkillsOption/SkillsOption';
import UpdateTreeSelector from '../UpdateTreeSelector/UpdateTreeSelector';
import { convertTimezoneNew } from '../../../../../utils/timezone.utils';
// BY AFAQ
import useTagCount from '../../../../../hooks/useTagCount';
import normalizePhoneNumber from '../../../../../utils/phonenumber';
import useAuth from '../../../../../hooks/useAuth';

const { TextArea } = Input;

function AgentForm({
  initialValues,
  disabled,
  form,
}: {
  // eslint-disable-next-line react/require-default-props
  form?: any;
  disabled: boolean;
  initialValues?: InitialValuesInterface;
}) {
  const [startTime, setStartTime] = useState<any | null>(null);
  const { user } = useAuth();
  const handleStartTimeChange = (time: any | null) => {
    setStartTime(time);
  };

  const hiringDate = dayjs(initialValues?.Agent?.hiringDate);

  const timeStringStart = initialValues?.Agent?.shiftTimeStart
    && convertTimezoneNew(
      initialValues?.Agent?.shiftTimeStart,
      initialValues?.Agent?.timezone?.split('-')[0],
    );

  const timeStringEnd = initialValues?.Agent?.shiftTimeEnd
    && convertTimezoneNew(
      initialValues?.Agent?.shiftTimeEnd,
      initialValues?.Agent?.timezone?.split('-')[0],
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
      {initialValues?.Agent && (
        <div className="flex justify-center items-center w-full flex-col">
          <div className="flex justify-center items-center w-full mobile:w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col">
            <InputField
              initialValue={initialValues?.Agent?.firstName}
              type="text"
              placeholder="First Name"
              name="firstName"
              label="First Name"
              require
              disabled={disabled}
              errorMessage="Enter your First Name!"
            />

            <InputField
              initialValue={initialValues?.Agent?.lastName}
              type="text"
              placeholder="Last Name"
              name="lastName"
              require
              label="Last Name"
              disabled={disabled}
              errorMessage="Enter your Last Name!"
            />
          </div>
          <div className="flex justify-center items-center w-full mobile:w-full h-[68px] mobile:h-[136px] gap-x-[10px] mobile:flex-col input">
            <InputField
              initialValue={initialValues?.Agent?.fatherName}
              type="text"
              placeholder="Father Name"
              name="fatherName"
              label="Father Name"
              require={false}
              disabled={disabled}
              errorMessage="Enter your Father Name!"
            />

            <InputField
              initialValue={initialValues?.Agent?.age}
              type="number"
              placeholder="Enter Age"
              name="age"
              require={false}
              label="Age"
              disabled={disabled}
              errorMessage="Enter your Age"
            />
          </div>
          <div className="flex justify-center items-center w-full mobile:w-full h-[68px] mobile:h-[136px] gap-x-[10px]  mobile:flex-col input">
            {/* <InputField
              initialValue={initialValues?.Agent?.phone}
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
              initialValue={initialValues?.Agent?.phone}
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
              initialValue={initialValues?.Agent?.alternatePhone}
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
              initialValue={initialValues?.Agent?.alternatePhone}
              getValueFromEvent={(e) => normalizePhoneNumber(e)}
              className="w-full input h-full"
            >
              <Input className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]" />
            </Form.Item>
          </div>
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px]  mobile:flex-col  input">
            <Form.Item
              label="Hiring date"
              name="hiringDate"
              className="w-full date h-full"
              initialValue={hiringDate}
              rules={[{ required: true, message: 'Select Hiring Date!' }]}
            >
              <DatePicker
                placeholder="DD-MMM-YYYY"
                format="DD-MMM-YYYY"
                style={{ width: '100%' }}
                className="!h-[30px]"
              />
            </Form.Item>

            <InputField
              initialValue={initialValues?.Agent?.qualification}
              type="text"
              placeholder="Qualification"
              name="qualification"
              label="Qualification"
              require={false}
              disabled={disabled}
              errorMessage="Qualification!"
            />
          </div>
          <div className="flex justify-center items-center w-full h-fit gap-x-[10px] input flex-col">
            <div className="w-[100%] h-[68px]">
              <UpdateTreeSelector
                disabled={disabled}
                initialValue={initialValues?.Agent?.timezone}
                onChange={onChange}
              />
            </div>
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
              initialValue={initialValues?.Agent?.salary}
              type="number"
              placeholder="Salary"
              name="salary"
              label="Salary"
              require={false}
              disabled={disabled}
              errorMessage="Salary"
            />
            <InputField
              initialValue={initialValues?.Agent?.zoomId}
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
            className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px]  mobile:flex-col"
            id="selectsContainer"
          >
            <Form.Item
              name="skills"
              label="Skills"
              initialValue={
                initialValues?.Agent?.skills === 'undefined'
                  ? ''
                  : initialValues?.Agent?.skills
              }
              className="w-full  input h-full"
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
                initialValue={initialValues?.Agent?.alternateEmail}
                name="alternateEmail"
                require={false}
                disabled={disabled}
                label="Personal Email"
                errorMessage="Enter your Personal Email"
              />
              ) : '' }
          </div>
          <div className="flex justify-center items-center w-full">
            {initialValues?.Agent?.additionalNotes && (
              <Form.Item
                initialValue={
                  initialValues?.Agent?.additionalNotes === 'undefined'
                    ? ''
                    : initialValues?.Agent?.additionalNotes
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
            )}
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
              initialValue={initialValues?.Agent?.BankDetail?.accountTitle}
            />
            <InputField
              type="text"
              placeholder="Bank Name"
              name="bankName"
              label="Bank Name"
              require={false}
              disabled={disabled}
              errorMessage="Bank Name!"
              initialValue={initialValues?.Agent?.BankDetail?.bankName}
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
              initialValue={initialValues?.Agent?.BankDetail?.iban}
            />
          </div>
        </div>
      )}
    </div>
  );
}

AgentForm.defaultProps = {
  initialValues: '',
};

export default AgentForm;
