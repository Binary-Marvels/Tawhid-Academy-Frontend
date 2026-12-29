import {
 Form, TimePicker, Input, Select, DatePicker,
 Divider,
} from 'antd';
import React, { useState } from 'react';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import InputField from '../../InputField/InputField';
import { mainScheduler } from '../../../../../services/viewProfile';
import skillsOptions from '../../SkillsOption/SkillsOption';
import TimeZoneTreesSelector from '../TimeZoneTreeSelector/TimeZoneTreeSelector';
// BY AFAQ
import useTagCount from '../../../../../hooks/useTagCount';
import normalizePhoneNumber from '../../../../../utils/phonenumber';

const { TextArea } = Input;

function CreateSchedularForm() {
  const [startTime, setStartTime] = useState<any | null>(null);
  const { data } = useQuery(['getMainScheduler'], () => mainScheduler());

  const handleStartTimeChange = (time: any | null) => {
    setStartTime(time);
  };

  const mainSchedulerOption = Array.isArray(data)
    ? data.map((item: any) => ({
        label: `${item?.MainScheduler?.firstName}-${item?.MainScheduler?.lastName}`,
        value: item?.MainScheduler?.id,
        key: item?.MainScheduler?.id,
      }))
    : [];

  // BY AFAQ
  const maxTagCount = useTagCount('selectsContainer');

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
    <div className="flex justify-center items-center w-full flex-col  pb-[20px] ">
      <div className="flex justify-center items-center w-full flex-col ">
        <div className="flex justify-center items-center w-full flex-col">
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col">
            <InputField
              type="text"
              placeholder="First Name"
              name="firstName"
              label="First Name"
              require
              errorMessage="Enter your first Name!"
            />
            <InputField
              type="text"
              placeholder="Last Name"
              name="lastName"
              require
              label="Last Name"
              errorMessage="Enter your LastName"
            />
          </div>
          <div className="flex justify-center h-[68px] mobile:h-[136px] items-center w-full gap-x-[10px] input mobile:flex-col  ">
            <InputField
              type="text"
              placeholder="Father Name"
              name="fatherName"
              require={false}
              label="Father Name"
              errorMessage="Enter your Father Name!"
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
          <div className="flex justify-center h-[68px] mobile:h-[136px] items-center w-full gap-x-[10px] input mobile:flex-col  ">
            {/* <InputField
              type="number"
              placeholder="0000 0000 0000"
              name="phone"
              label="Phone"
              require
              errorMessage="Phone Number!"
            /> */}
            <Form.Item
              label="Phone"
          // placeholder="0000 0000 0000"
              className="w-full input h-full"
              name="phone"
              getValueFromEvent={(e) => normalizePhoneNumber(e)}
              rules={[
            {
              required: true,
            },
          ]}
            >
              <Input
                className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
                placeholder="+000 0000 0000"
              />
            </Form.Item>
            {/* <InputField
              type="number"
              placeholder="0000 0000 0000"
              name="alternatePhone"
              label="Alternate Phone"
              require={false}
              errorMessage="Alternate Phone Number"
            /> */}
            <Form.Item
              label="Alternate Phone"
// placeholder="0000 0000 0000"
              className="w-full input h-full"
              name="alternatePhone"
              getValueFromEvent={(e) => normalizePhoneNumber(e)}
            >
              <Input
                className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
                placeholder="+000 0000 0000"
              />
            </Form.Item>
          </div>
          <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col  ">
            <Form.Item
              name="hiringDate"
              label="Hiring date"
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
              type="text"
              placeholder="Qualification"
              name="qualification"
              label="Qualification"
              require={false}
              errorMessage="Qualification!"
            />
          </div>
          <div className="h-[68px] w-[100%]">
            <TimeZoneTreesSelector />
          </div>
          <div className="flex items-center h-[68px] mobile:h-[136px] w-[100%] mobile:flex-col gap-x-[10px] ">
            <Form.Item
              label="Shift Start"
              name="shiftTimeStart"
              rules={[
                {
                  required: true,
                  message: 'Select start time!',
                },
              ]}
              className="w-full input h-full"
            >
              <TimePicker
                minuteStep={30}
                showNow={false}
                placeholder="Shift Start"
                use12Hours
                format="h:mm a"
                className="h-[30px]"
                onChange={handleStartTimeChange}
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
          <div className="flex justify-center h-[68px] mobile:h-[136px] items-center w-full gap-x-[10px] input mobile:flex-col   ">
            <InputField
              type="number"
              placeholder="Salary"
              name="salary"
              label="Salary"
              require={false}
              errorMessage="Salary!"
            />
            <InputField
              type="text"
              placeholder="Zoom Link"
              name="zoomId"
              require={false}
              label="Zoom Link"
              errorMessage="Zoom Link"
            />
          </div>
          <div className="flex justify-center h-[68px] items-center w-full gap-x-[10px] flex-col ">
            <Form.Item
              label="Main Scheduler"
              name="mainSchedulerId"
              rules={[
                {
                  required: true,
                  message: 'Select your Main Schedular!',
                },
              ]}
              className="w-[100%]  input h-full"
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
            <Form.Item name="skills" label="Skills" className=" w-full input h-full">
              <Select
                placeholder="Skills"
                style={{ width: '100%', height: '30px' }}
                options={skillsOptions}
                mode="multiple"
                maxTagCount={maxTagCount}
              />
            </Form.Item>
            <InputField
              type="email"
              placeholder="example@gmail.com"
              name="alternateEmail"
              require={false}
              label="Personal Email"
              errorMessage="Enter your Personal Email"
            />
          </div>

          <div className="flex justify-center items-center w-full">
            <Form.Item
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
              errorMessage="Account Title!"
            />
            <InputField
              type="text"
              placeholder="Bank Name"
              name="bankName"
              label="Bank Name"
              require={false}
              errorMessage="Bank Name!"
            />
          </div>
          <div className="w-[100%] h-[68px]">

            <InputField
              type="text"
              placeholder="IBAN"
              name="iban"
              label="IBAN"
              require={false}
              errorMessage="IBAN!"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateSchedularForm;
