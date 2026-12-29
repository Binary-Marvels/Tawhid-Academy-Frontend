/* eslint-disable no-nested-ternary */
import {
 Form, TimePicker, Input, Select, DatePicker,
 Divider,
} from 'antd';
import React, { useState } from 'react';
import dayjs from 'dayjs';
import { useQuery } from 'react-query';
import { SchedularFormInterface } from './SchedularForm.interface';
import InputField from '../../InputField/InputField';
import { getUserMe, mainScheduler } from '../../../../../services/viewProfile';
import skillsOptions from '../../SkillsOption/SkillsOption';
import UpdateTreeSelector from '../UpdateTreeSelector/UpdateTreeSelector';
import { convertTimezoneNew } from '../../../../../utils/timezone.utils';
// BY AFAQ
import useTagCount from '../../../../../hooks/useTagCount';
import normalizePhoneNumber from '../../../../../utils/phonenumber';
import useAuth from '../../../../../hooks/useAuth';

const { TextArea } = Input;

function SchedularForm({
  initialValues,
  disabled,
  form,
}: {
  // eslint-disable-next-line react/require-default-props
  form?: any;
  initialValues?: SchedularFormInterface;
  disabled: boolean;
}) {
  const [startTime, setStartTime] = useState<any | null>(null);
  const { user } = useAuth();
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

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const { data } = useQuery(['getMainScheduler'], () => mainScheduler(), {
    enabled: getMe?.role !== 'SCHEDULER',
  });

  const hiringDate = dayjs(initialValues?.Scheduler?.hiringDate);

  const mainSchedulerOption = Array.isArray(data)
    ? data.map((item: any) => ({
        label: `${item?.MainScheduler?.firstName}-${item?.MainScheduler?.lastName}`,
        value: item?.MainScheduler?.id,
        key: item?.MainScheduler?.id,
      }))
    : [];

  const timeStringStart = initialValues?.Scheduler?.shiftTimeStart
    && convertTimezoneNew(
      initialValues?.Scheduler?.shiftTimeStart,
      initialValues?.Scheduler?.timezone?.split('-')[0],
    );

  const timeStringEnd = initialValues?.Scheduler?.shiftTimeEnd
    && convertTimezoneNew(
      initialValues?.Scheduler?.shiftTimeEnd,
      initialValues?.Scheduler?.timezone?.split('-')[0],
    );

  const onChange = (value: string) => {
    if (value) {
      form.setFieldValue('availableTime', []);
    }
  };
  // BY AFAQ
  const maxTagCount = useTagCount('selectsContainer');

  return (
    <div className="flex justify-center items-center w-full flex-col  pb-[20px] ">
      {initialValues?.Scheduler && (
        <div className="flex justify-center items-center w-full flex-col ">
          <div className="flex justify-center items-center w-full flex-col">
            <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input  mobile:flex-col   ">
              <InputField
                initialValue={initialValues?.Scheduler?.firstName}
                type="text"
                placeholder="First Name"
                name="firstName"
                label="First Name"
                require
                disabled={disabled}
                errorMessage="Enter your First Name!"
              />

              <InputField
                initialValue={initialValues?.Scheduler?.lastName}
                type="text"
                placeholder="Last Name"
                name="lastName"
                require
                disabled={disabled}
                label="Last Name"
                errorMessage="Enter your Last Name!"
              />
            </div>
            <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col  ">
              <InputField
                initialValue={initialValues?.Scheduler?.fatherName}
                type="text"
                placeholder="Father Name"
                name="fatherName"
                label="Father Name"
                require={false}
                disabled={disabled}
                errorMessage="Enter your Father Name!"
              />

              <InputField
                initialValue={initialValues?.Scheduler?.age}
                type="number"
                placeholder="Enter Age"
                name="age"
                require={false}
                disabled={disabled}
                label="Age"
                errorMessage="Enter your Age"
              />
            </div>
            <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col  ">
              {/* <InputField
                initialValue={initialValues?.Scheduler?.phone}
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
                initialValue={initialValues?.Scheduler?.phone}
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
                initialValue={initialValues?.Scheduler?.alternatePhone}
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
                initialValue={initialValues?.Scheduler?.alternatePhone}
                getValueFromEvent={(e) => normalizePhoneNumber(e)}
                className="w-full input h-full"
              >
                <Input className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]" />
              </Form.Item>
            </div>
            <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col  ">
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
                initialValue={initialValues?.Scheduler?.qualification}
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
                initialValue={initialValues?.Scheduler?.timezone}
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
                    message: 'Enter end time!',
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

            {/* </div> */}
            <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col ">
              <InputField
                initialValue={initialValues?.Scheduler?.salary}
                type="number"
                placeholder="Salary"
                name="salary"
                label="Salary"
                disabled={disabled}
                require={false}
                errorMessage="Salary!"
              />

              <InputField
                initialValue={initialValues?.Scheduler?.zoomId}
                type="text"
                placeholder="Zoom Link"
                name="zoomId"
                require={false}
                disabled={disabled}
                label="Zoom Link"
                errorMessage="Zoom Link"
              />
            </div>
            <div className="flex justify-center items-center h-[68px] w-full gap-x-[10px] flex-col ">
              <Form.Item
                label="Main Scheduler"
                name="mainSchedulerId"
                initialValue={
                  getMe?.role === 'SCHEDULER'
                    ? {
                        label: `${initialValues?.Scheduler?.MainScheduler?.firstName}-${initialValues?.Scheduler?.MainScheduler?.lastName}`,
                        value: initialValues?.Scheduler?.MainScheduler?.id,
                      }
                    : initialValues?.Scheduler?.MainScheduler?.id
                }
                rules={[
                  {
                    required: true,
                    message: 'Select your Main Schedular!',
                  },
                ]}
                className="w-full input h-full"
              >
                <Select
                  placeholder="Main Scheduler"
                  style={{
                    width: '100%',
                    height: '30px',
                  }}
                  options={mainSchedulerOption}
                />
              </Form.Item>
            </div>
            <div
              id="selectsContainer"
              className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col"
            >
              <Form.Item
                name="skills"
                label="Skills"
                initialValue={
                    initialValues?.Scheduler?.skills === 'undefined'
                      ? ''
                      : initialValues?.Scheduler?.skills
                  }
                className="input w-full h-full"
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
                  initialValue={initialValues?.Scheduler?.alternateEmail}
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
                  initialValues?.Scheduler?.additionalNotes === 'undefined'
                    ? ''
                    : initialValues?.Scheduler?.additionalNotes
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
                initialValue={initialValues?.Scheduler?.BankDetail?.accountTitle}
              />
              <InputField
                type="text"
                placeholder="Bank Name"
                name="bankName"
                label="Bank Name"
                require={false}
                disabled={disabled}
                errorMessage="Bank Name!"
                initialValue={initialValues?.Scheduler?.BankDetail?.bankName}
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
                initialValue={initialValues?.Scheduler?.BankDetail?.iban}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

SchedularForm.defaultProps = {
  initialValues: '',
};

export default SchedularForm;
