/* eslint-disable max-len */
/* eslint-disable no-nested-ternary */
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

import dayjs from 'dayjs';
import { useQuery } from 'react-query';
import { Course, TeacherFormInterface } from './TeacherForm.interface';
import InputField from '../../InputField/InputField';
import { getUserMe, scheduler } from '../../../../../services/viewProfile';
import skillsOptions from '../../SkillsOption/SkillsOption';
import UpdateTreeSelector from '../UpdateTreeSelector/UpdateTreeSelector';
import { convertTimezoneNew } from '../../../../../utils/timezone.utils';
// BY AFAQ
import useTagCount from '../../../../../hooks/useTagCount';
import normalizePhoneNumber from '../../../../../utils/phonenumber';
import useAuth from '../../../../../hooks/useAuth';
import CoursesField from '../../CoursesField/CoursesField';
import DemoCourseField from '../../DemoCourseField/DemoCourseField';
import MushafCourseField from '../../MushafCourseField/MushafCourseField';
import DynamicTagInput from '../../CreateForm/CreateTeacherForm/DynamicTagInput';
import countryOptions from '../../../../../utils/countryOptions';

const { TextArea } = Input;

function TeacherForm({
  initialValues,
  disabled,
  form,
}: {
  initialValues?: TeacherFormInterface;
  disabled: boolean;
  // eslint-disable-next-line react/require-default-props
  form?: any;
}) {
  const [startTime, setStartTime] = useState<any | null>(null);
  const { user } = useAuth();
  const [radioVal, setRaDioVal] = useState<any>(initialValues?.Teacher?.PayType);
  const handleChangeRadio = (e: RadioChangeEvent) => {
    setRaDioVal(e.target.value);
  };
  const handleStartTimeChange = (time: any | null) => {
    setStartTime(time);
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

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const { data } = useQuery(['getSchedulers'], () => scheduler(), {
    enabled: getMe?.role !== 'TEACHER',
  });

  // const { data: coursesData } = useQuery(['getCourses'],
  //  () => getCourses({ pagination: "false" }), {
  //   enabled: getMe?.role !== 'TEACHER',
  // });

  const hiringDate = dayjs(initialValues?.Teacher?.hiringDate);

  // const courseOption = coursesData?.courses.length !== 0
  //   && coursesData?.courses?.map((item: any) => ({
  //     label: item?.title,
  //     value: item?.id,
  //     key: item?.id,
  //   }));

  const schedulerOption = (
    Array.isArray(data)
      ? data.map((item: any) => ({
          label: `${item?.Scheduler?.firstName}-${item?.Scheduler?.lastName}`,
          value: item?.Scheduler?.id,
          key: item?.Scheduler?.id,
        }))
      : []
  ) as { label: string; value: number; key: number }[];

  const timeStringStart = initialValues?.Teacher?.availableTimeStart
    && convertTimezoneNew(
      initialValues?.Teacher?.availableTimeStart,
      initialValues?.Teacher?.timezone?.split('-')[0],
    );

  const timeStringEnd = initialValues?.Teacher?.availableTimeEnd
    && convertTimezoneNew(
      initialValues?.Teacher?.availableTimeEnd,
      initialValues?.Teacher?.timezone?.split('-')[0],
    );

  const onChange = (value: string) => {
    if (value) {
      form.setFieldValue('availableTime', []);
    }
  };

  const calculateAge = (dob: any) => {
    if (!dob) return '';
    const now = dayjs();
    const birthDate = dayjs(dob);
    return now?.diff(birthDate, 'year');
  };

  // BY AFAQ
  const maxTagCount = useTagCount('selectsContainer');
  const capitalizeFirstLetter = (string: string) => string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();

  return (
    <div className="flex  justify-center items-center w-full flex-col">
      {initialValues?.Teacher && (
        <div className="flex justify-center items-center w-full flex-col">
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input  mobile:flex-col  ">
            <InputField
              initialValue={initialValues?.Teacher?.firstName}
              type="text"
              placeholder="First Name"
              name="firstName"
              label="First Name"
              require
              disabled={disabled}
              errorMessage="Enter your First Name!"
            />

            <InputField
              initialValue={initialValues?.Teacher?.lastName}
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
              initialValue={initialValues?.Teacher?.fatherName}
              type="text"
              placeholder="Father/Husband Name"
              name="fatherName"
              disabled={disabled}
              label="Father/Husband Name"
              errorMessage="Enter your Father/Husband Name!"
            />
            <InputField
              initialValue={initialValues?.Teacher?.age}
              type="number"
              placeholder="Enter Age"
              name="age"
              require={false}
              label="Age"
              disabled={disabled}
              errorMessage="Enter your Age"
            />
          </div>
          {getMe?.role !== 'SCHEDULER' && getMe?.role !== 'TEACHER' ? (
            <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col   ">
              {/* <InputField
              initialValue={initialValues?.Teacher?.phone}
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
                initialValue={initialValues?.Teacher?.phone}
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
              initialValue={initialValues?.Teacher?.alternatePhone}
              type="number"
              placeholder="0000 0000 0000"
              name="alternatePhone"
              label="Alternate Phone"
              require={false}
              disabled={disabled}
              errorMessage="Alternate Phone Number"
              // className="w-full h-full"
            /> */}
              <Form.Item
                label="Alternate Phone"
                // placeholder="+000 0000 0000"
                name="alternatePhone"
                initialValue={initialValues?.Teacher?.alternatePhone}
                getValueFromEvent={(e) => normalizePhoneNumber(e)}
                className="w-full input h-full"
              >
                <Input className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]" />
              </Form.Item>
            </div>
          ) : (
            ''
          )}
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
              initialValue={initialValues?.Teacher?.qualification}
              type="text"
              placeholder="Qualification"
              name="qualification"
              label="Qualification"
              require={false}
              disabled={disabled}
              errorMessage="Qualification!"
            />
          </div>
          <div className="flex items-center w-[100%] h-[68px] mobile:h-[136px] mobile:flex-col gap-x-[10px]">
            <UpdateTreeSelector
              disabled={disabled}
              onChange={onChange}
              initialValue={initialValues?.Teacher?.timezone}
            />
            <Form.Item
              label="Date of Birth"
              name="dateOfBirth"
              className="w-full h-full input"
              initialValue={
                initialValues?.Teacher?.dateOfBirth
                  ? dayjs(initialValues?.Teacher?.dateOfBirth)
                  : undefined
              }
            >
              <DatePicker
                placeholder="Select date of birth"
                format="YYYY-MM-DD"
                className="h-[30px] w-full pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
                disabledDate={(current) => current && current > dayjs().endOf('day')}
                onChange={(date) => {
                  const age = calculateAge(date);
                  form.setFieldsValue({ age });
                }}
              />
            </Form.Item>
          </div>
          <div className="flex items-center w-[100%] h-[68px] mobile:h-[136px] mobile:flex-col gap-x-[10px] ">
            <Form.Item
              label="Start Time"
              name="startTime"
              key={initialValues?.Teacher?.availableTimeStartw}
              rules={[
                {
                  required: true,
                  message: 'You must select start time!',
                },
              ]}
              initialValue={dayjs(timeStringStart, 'HH:mm')}
              className="w-full input h-full"
            >
              <TimePicker
                minuteStep={30}
                showNow={false}
                placeholder="Start Time"
                use12Hours
                onChange={handleStartTimeChange}
                format="h:mm a"
                className="h-[30px]"
                style={{ borderRadius: '30px', width: '100%' }}
              />
            </Form.Item>
            <Form.Item
              label="End Time"
              name="endTime"
              key={initialValues?.Teacher?.availableTimeEndw}
              rules={[
                {
                  required: true,
                  message: 'You must select end time!',
                },
                { validator: validateEndTime },
              ]}
              initialValue={dayjs(timeStringEnd, 'HH:mm')}
              className="w-full  input h-full"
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
          <div className="flex justify-center items-center h-[68px] w-full gap-x-[10px] input">
            <Form.Item
              label="Pay Type"
              name="payType"
              className="h-full w-[50%] payType flex items-start justify-center"
            >
              <Radio.Group
                defaultValue={initialValues?.Teacher?.PayType}
                onChange={handleChangeRadio}
                value={radioVal}
                className="flex w-full h-[30px] border-[1px] border-solid border-[#D9D9D9] rounded-[30px] pl-2"
              >
                <Radio value="SALARY" className="h-full flex items-center justify-center">
                  Salary
                </Radio>
                <Radio value="WAGE" className="h-full flex items-center justify-center">
                  Wage
                </Radio>
              </Radio.Group>
            </Form.Item>

            <Form.Item
              label={capitalizeFirstLetter(radioVal)}
              name="wageRates"
              className="w-[50%] h-full"
              initialValue={initialValues?.Teacher?.wageRate}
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
                disabled={disabled}
                className="h-[30px] w-full text-[14px] !font-bold !text-[black] rounded-[30px]"
                parser={(value: string | undefined) => (value ? value.replace(/[^\d.]/g, '') : '') as any}
              />
            </Form.Item>
          </div>
          <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
            <Form.Item
              label="Featured"
              name="isFeatured"
              valuePropName="checked"
              initialValue={initialValues?.Teacher?.isFeatured}
              className="h-full w-[50%] mobile:w-full payType !p-0 flex items-start justify-center"
            >
              <Checkbox className="flex w-full h-[30px] border-[1px] border-solid border-[#D9D9D9] rounded-[30px] pl-2">
                <div className="pt-1 font-[500]">True</div>
              </Checkbox>
            </Form.Item>
            <div className="h-full w-[50%] mobile:w-full !p-0 flex items-start justify-center">
              {' '}
              <InputField
                initialValue={initialValues?.Teacher?.zoomId}
                type="text"
                placeholder="Zoom Link"
                name="zoomId"
                require={false}
                label="Zoom Link"
                disabled={disabled}
                errorMessage="Enter Zoom Link"
              />
            </div>
          </div>
          {' '}
          <div
            id="selectsContainer"
            className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col "
          >
            <Form.Item
              label="Schedular"
              name="schedulerId"
              initialValue={
                getMe === 'TEACHER'
                  ? {
                      value: initialValues?.Teacher?.Scheduler?.id,
                      label: `${initialValues?.Teacher?.Scheduler?.firstName}-${initialValues?.Teacher?.Scheduler?.lastName}`,
                    }
                  : initialValues?.Teacher?.Scheduler?.id
              }
              rules={[
                {
                  required: true,
                  message: 'Select your Schedular!',
                },
              ]}
              // BY AFAQ
              className="input w-full h-full"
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
              initialValue={initialValues?.Teacher?.country}
              label="Country"
              name="country"
              className="w-full h-full input"
            >
              <Select
                placeholder="country"
                showSearch
                disabled={disabled || getMe?.role === 'AGENT'}
                style={{
                  width: '100%',
                  height: '30px',
                }}
                // eslint-disable-next-line max-len, react/jsx-indent-props
                filterOption={(input: any, option: any) => option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0}
                options={countryOptions}
              />
            </Form.Item>
          </div>
          <div
            className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col"
            id="selectsContainer"
          >
            <Form.Item
              name="skills"
              label="Skills"
              initialValue={
                initialValues?.Teacher?.skills === 'undefined' ? '' : initialValues?.Teacher?.skills
              }
              className="w-full input h-full"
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
                initialValue={initialValues?.Teacher?.alternateEmail}
                name="alternateEmail"
                require={false}
                disabled={disabled}
                label="Personal Email"
                errorMessage="Enter your Personal Email"
              />
            ) : (
              ''
            )}
          </div>
          <div className="flex justify-center min-h-[68px] items-center w-full gap-x-[10px] pb-3">
            <div id="selectsContainer" className="w-full h-full max-w-full">
              <CoursesField
                initialValue={
                  // eslint-disable-next-line no-nested-ternary
                  getMe === 'TEACHER'
                    ? Array.isArray(initialValues?.Teacher?.Course)
                      ? initialValues?.Teacher?.Course?.map((item: Course) => ({
                          value: item?.id,
                          label: item?.title,
                        }))
                      : []
                    : Array.isArray(initialValues?.Teacher?.Course)
                      ? initialValues?.Teacher?.Course?.map((item: Course) => ({
                          value: item?.id,
                          label: item?.title,
                        }))
                      : []
                }
              />
            </div>
          </div>
          <div className="flex justify-center min-h-[68px] items-center w-full gap-x-[10px] pb-3">
            <div id="selectsContainer" className="w-full h-full max-w-full">
              <DemoCourseField
                initialValue={
                  // eslint-disable-next-line no-nested-ternary
                  getMe === 'TEACHER'
                    ? Array.isArray(initialValues?.Teacher?.DemoCourse)
                      ? initialValues?.Teacher?.DemoCourse?.map((item: Course) => ({
                          value: item?.id,
                          label: item?.title,
                        }))
                      : []
                    : Array.isArray(initialValues?.Teacher?.DemoCourse)
                      ? initialValues?.Teacher?.DemoCourse?.map((item: Course) => ({
                          value: item?.id,
                          label: item?.title,
                        }))
                      : []
                }
              />
            </div>
          </div>
          <div className="flex justify-center h-[68px] items-center w-full gap-x-[10px] pb-3">
            <MushafCourseField initialValue={initialValues?.Teacher?.mushafId} />
          </div>
          <div className="flex justify-center items-center w-full">
            <Form.Item
              initialValue={
                initialValues?.Teacher?.additionalNotes === 'undefined'
                  ? ''
                  : initialValues?.Teacher?.additionalNotes
              }
              // rules={[
              //   {
              //     required: true,
              //     message: 'Enter your Additional Notes!',
              //   },
              // ]}
              label="Additional Notes"
              name="additionalNotes"
              className="flex justify-center items-center w-full textarea"
            >
              <TextArea
                placeholder={initialValues?.Teacher?.additionalNotes === 'undefined' ? 'N/A' : ''}
                style={{
                  width: '100%',
                  height: '100px',
                  borderRadius: '30px',
                  paddingLeft: '20px',
                }}
              />
            </Form.Item>
          </div>
          <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
            <Form.Item
              name="bio"
              label="Bio"
              className="w-full input h-full"
              initialValue={initialValues?.Teacher?.bio}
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
              initialValue={initialValues?.Teacher?.experience}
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
              initialValue={initialValues?.Teacher?.aboutMe}
            >
              <TextArea
                rows={4}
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
          <div className="flex flex-col w-full gap-y-[10px] py-[10px]">
            <Form.Item
              name="languages"
              label="Languages"
              className="w-full !mb-0"
              initialValue={
                Array.isArray(initialValues?.Teacher?.languages)
                  ? initialValues?.Teacher?.languages
                  : initialValues?.Teacher?.languages
                    ? JSON.parse(initialValues?.Teacher?.languages)
                    : []
              }
            >
              <DynamicTagInput placeholder="Add language" />
            </Form.Item>

            <Form.Item
              name="subjects"
              label="Subjects"
              className="w-full !mb-0"
              initialValue={
                Array.isArray(initialValues?.Teacher?.subjects)
                  ? initialValues?.Teacher?.subjects
                  : initialValues?.Teacher?.subjects
                    ? JSON.parse(initialValues?.Teacher?.subjects)
                    : []
              }
            >
              <DynamicTagInput placeholder="Add subject" />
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
              initialValue={initialValues?.Teacher?.BankDetail?.accountTitle}
            />
            <InputField
              type="text"
              placeholder="Bank Name"
              name="bankName"
              label="Bank Name"
              require={false}
              disabled={disabled}
              errorMessage="Bank Name!"
              initialValue={initialValues?.Teacher?.BankDetail?.bankName}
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
              initialValue={initialValues?.Teacher?.BankDetail?.iban}
            />
          </div>
        </div>
      )}
    </div>
  );
}

TeacherForm.defaultProps = {
  initialValues: '',
};

export default TeacherForm;
