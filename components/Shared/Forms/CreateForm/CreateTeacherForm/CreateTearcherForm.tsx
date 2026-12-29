import React, { useState } from 'react';
import {
  Form,
  TimePicker,
  Input,
  Select,
  DatePicker,
  Radio,
  InputNumber,
  Divider,
  Checkbox,
} from 'antd';
import type { RadioChangeEvent } from 'antd';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import InputField from '../../InputField/InputField';
import { scheduler } from '../../../../../services/viewProfile';
import skillsOptions from '../../SkillsOption/SkillsOption';
import TimeZoneTreesSelector from '../TimeZoneTreeSelector/TimeZoneTreeSelector';
// BY AFAQ
import useTagCount from '../../../../../hooks/useTagCount';
import normalizePhoneNumber from '../../../../../utils/phonenumber';
import CoursesField from '../../CoursesField/CoursesField';
import DemoCourseField from '../../DemoCourseField/DemoCourseField';
import MushafCourseField from '../../MushafCourseField/MushafCourseField';
import DynamicTagInput from './DynamicTagInput';
import countryOptions from '../../../../../utils/countryOptions';

const { TextArea } = Input;

function CreateTeacherForm() {
  const { data } = useQuery(['getScheduler'], () => scheduler());
  const [startTime, setStartTime] = useState<any | null>(null);
  const [radioVal, setRaDioVal] = useState<string>('wage');

  const handleChangeRadio = (e: RadioChangeEvent) => {
    // console.log('radio checked', e.target.value);
    setRaDioVal(e.target.value);
  };

  const handleStartTimeChange = (time: any | null) => {
    setStartTime(time);
  };

  const schedulerOption = (
    Array.isArray(data)
      ? data.map((item: any) => ({
        label: `${item?.Scheduler?.firstName}-${item?.Scheduler?.lastName}`,
        value: item?.Scheduler?.id,
        key: item?.Scheduler?.id,
      }))
      : []
  ) as { label: string; value: number; key: number }[];

  // BY AFAQ
  const maxTagCount = useTagCount('selectsContainer');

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
        <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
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
        <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
          <InputField
            type="text"
            placeholder="Father/Husband Name"
            name="fatherName"
            require={false}
            label="Father/Husband Name"
            errorMessage="Enter your Father/Husband Name!"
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
        <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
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
              className="h-[30px] pl-[15px] text-[14px] font-[500] !text-text_color rounded-[30px]"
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
              className="h-[30px] pl-[15px] text-[14px] font-[500] !text-text_color rounded-[30px]"
              placeholder="+000 0000 0000"
            />
          </Form.Item>
        </div>
        <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
          <Form.Item
            name="hiringDate"
            label="Hiring date"
            className="w-full date h-full"
            rules={[{ required: true, message: 'Select Hiring Date!' }]}
          >
            <DatePicker
              placeholder="DD-MMM-YYYY"
              format="DD-MMM-YYYY"
              className="!shadow-none !outline-none"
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
        <div className="flex items-center w-[100%] h-[68px] mobile:h-[136px] mobile:flex-col gap-x-[10px]">
          <TimeZoneTreesSelector />
          <Form.Item label="Date of Birth" name="dateOfBirth" className="w-full h-full input">
            <DatePicker
              placeholder="Select date of birth"
              format="YYYY-MM-DD"
              className="h-[30px] w-full pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
              disabledDate={(current) => current && current > dayjs().endOf('day')}
            />
          </Form.Item>
        </div>
        <div className="flex items-center w-[100%] h-[68px] mobile:h-[136px] mobile:flex-col gap-x-[10px]">
          <Form.Item
            label="Start Time"
            name="startTime"
            rules={[
              {
                required: true,
                message: 'Select start time!',
              },
            ]}
            className="w-[50%] mobile:w-[100%] h-full input"
          >
            <TimePicker
              minuteStep={30}
              showNow={false}
              placeholder="Start Time"
              use12Hours
              format="h:mm a"
              className="h-[30px]"
              onChange={handleStartTimeChange}
              style={{ borderRadius: '30px', width: '100%' }}
            />
          </Form.Item>
          <Form.Item
            label="End Time"
            name="endTime"
            rules={[
              {
                required: true,
                message: 'Select end time!',
              },
              { validator: validateEndTime },
            ]}
            className="w-[50%] mobile:w-[100%] h-full input "
          >
            <TimePicker
              minuteStep={30}
              showNow={false}
              placeholder="End Time"
              use12Hours
              format="h:mm a"
              className="h-[30px]"
              style={{ borderRadius: '30px', width: '100%' }}
            />
          </Form.Item>
        </div>
        <div className="flex justify-center h-[68px] items-center w-full gap-x-[10px] input">
          <Form.Item
            label="Pay Type"
            name="payType"
            rules={[
              {
                required: true,
                message: 'Select Pay type!',
              },
            ]}
            className="h-full w-[50%] payType !p-0 flex items-start justify-center"
          >
            <Radio.Group
              onChange={handleChangeRadio}
              value={radioVal}
              className="flex w-full h-[30px] border-[1px] border-solid border-[#D9D9D9] rounded-[30px] pl-2"
            >
              <Radio value="salary" className="h-full flex items-center justify-center">
                Salary
              </Radio>
              <Radio value="wage" className="h-full flex items-center justify-center">
                Wage
              </Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label={radioVal === 'salary' ? 'Salary' : 'Wage'}
            name="wageRates"
            className="w-[50%] h-full"
            rules={[
              {
                required: true,
                message: 'Enter Numbers',
              },
              {
                pattern: /^\d*\.?\d*$/,
                message: 'Enter only digits and .',
              },
            ]}
          >
            <InputNumber
              autoComplete="new-password"
              placeholder="Pay"
              min={0}
              className="h-[30px] w-full text-[14px] !font-bold !text-text_color rounded-[30px]"
              parser={(value: string | undefined) => (value ? value.replace(/[^\d.]/g, '') : '') as any}
            />
          </Form.Item>
        </div>
        <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
          <Form.Item
            label="Featured"
            name="isFeatured"
            valuePropName="checked"
            className="h-full w-[50%] mobile:w-full payType !p-0 flex items-start justify-center"
          >
            <Checkbox className="flex w-full h-[30px] border-[1px] border-solid border-[#D9D9D9] rounded-[30px] pl-2">
              <div className="pt-1 font-[500]">True</div>
            </Checkbox>
          </Form.Item>
          <div className="h-full w-[50%] mobile:w-full !p-0 flex items-start justify-center">
            <InputField
              type="text"
              placeholder="Zoom Link"
              name="zoomId"
              require={false}
              label="Zoom Link"
              errorMessage="Zoom Link"
            />
          </div>
        </div>
        <div className="flex justify-center h-[68px] mobile:h-[136px] items-center mobile:flex-col w-full gap-x-[10px]">
          <Form.Item
            label="Schedular"
            name="schedular"
            rules={[
              {
                required: true,
                message: 'Select your Schedular!',
              },
            ]}
            className="w-full input h-full"
          >
            <Select
              placeholder="Schedular"
              style={{
                width: '100%',
                height: '30px',
              }}
              options={schedulerOption}
            />
          </Form.Item>

          <Form.Item
            label="Country"
            name="country"
            className="w-full h-full input"
          >
            <Select
              placeholder="country"
              showSearch
              style={{
                width: '100%',
                height: '30px',
              }}
              filterOption={(input: any, option: any) =>
                // eslint-disable-next-line implicit-arrow-linebreak
                option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0}
              options={countryOptions}
            />
          </Form.Item>
        </div>
        <div
          id="selectsContainer"
          className="flex justify-center h-[68px] mobile:h-[136px] items-center mobile:flex-col  w-full gap-x-[10px]"
        >
          <Form.Item name="skills" label="Skills" className="w-full input h-full">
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

        <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
          <Form.Item
            name="bio"
            label="Bio"
            className="w-full input h-full"
          >
            <Input
              placeholder="Short bio"
              className="h-[30px] pl-[15px] text-[14px] font-[500] !text-text_color rounded-[30px]"
            />
          </Form.Item>

          <Form.Item
            name="experience"
            label="Experience"
            className="w-full input h-full"
          >
            <InputNumber
              placeholder="e.g. 5"
              min={0}
              precision={0}
              className="h-[30px] w-full pl-[15px] text-[14px] font-[500] !text-text_color rounded-[30px]"
              parser={(value: string | undefined) => (value ? value.replace(/[^\d]/g, '') : '') as any}
            />
          </Form.Item>
        </div>

        <div className="flex justify-center items-center w-full">
          <Form.Item
            name="aboutMe"
            label="About Me"
            className="flex justify-center items-center w-full textarea"
          >
            <TextArea
              placeholder="Detailed description"
              style={{
                width: '100%',
                height: '100px',
                borderRadius: '30px',
                paddingLeft: '20px',
              }}
            />
          </Form.Item>
        </div>

        <div className="flex justify-center items-center w-[100%] h-[68px]">
          <Form.Item
            name="languages"
            label="Languages"
            className="w-full input h-full pt-3"
          >
            <DynamicTagInput placeholder="Add language" />
          </Form.Item>
        </div>

        <div className="flex justify-center items-center w-[100%] h-[68px]">
          <Form.Item
            name="subjects"
            label="Subjects"
            className="w-full input h-full my-3"
          >
            <DynamicTagInput placeholder="Add subject" />
          </Form.Item>
        </div>

        <div className="flex justify-center min-h-[68px] items-center w-full gap-x-[10px] pb-3">
          <div id="selectsContainer" className="w-full h-full max-w-full ">
            <CoursesField />
          </div>
        </div>
        <div className="flex justify-center min-h-[68px] items-center w-full gap-x-[10px] pb-3">
          <div id="selectsContainer" className="w-full h-full max-w-full ">
            <DemoCourseField />
          </div>
        </div>
        <div className="flex justify-center h-[68px] items-center w-full gap-x-[10px] pb-3">
          <MushafCourseField />
        </div>
        <div className="flex justify-center items-center w-full  ">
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
  );
}

export default CreateTeacherForm;
