import {
 Button, DatePicker, Form, Input, Popconfirm, Select,
} from 'antd';
import React, { useEffect } from 'react';
import { DeleteFilled } from '@ant-design/icons';
import dayjs from 'dayjs';
import InputField from '../../InputField/InputField';
import TimeZoneTreesSelector from '../TimeZoneTreeSelector/TimeZoneTreeSelector';
import { currencies } from '../../../../../utils/calenderDropdownOptions.utils';
import normalizePhoneNumber from '../../../../../utils/phonenumber';
import countryOptions from '../../../../../utils/countryOptions';
import AddNewCourses from './AddNewCourses/AddNewCourses';
import { useStore } from '../../../../../store/store';
import ReferredStudentSelect from '../../../ReferredStudentSelect/ReferredStudentSelect';

function CreateStudentForm() {
  const courseData = useStore((state: any) => state.courseData);
  const setCourseData = useStore((state: any) => state.setCourseData);

  // ✅ clear courseData only on first mount of CreateStudentForm
  useEffect(() => {
    if (courseData?.length > 0) {
      setCourseData([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once on mount

  return (
    <div className="w-full">
      <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input  mobile:flex-col">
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
          errorMessage="Enter your LastName"
        />
      </div>
      <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
        <InputField
          type="text"
          placeholder="Guardian Name"
          name="guardianName"
          label="Guardian Name"
          require
          errorMessage="Enter your Guardian Name!"
        />
        <Form.Item label="Date of Birth" name="dateOfBirth" className="w-full h-full input">
          <DatePicker
            placeholder="Select date of birth"
            format="YYYY-MM-DD"
            className="h-[30px] w-full pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
            disabledDate={(current) => current && current > dayjs().endOf('day')}
          />
        </Form.Item>
      </div>
      <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col  ">
        <Form.Item
          label="Country"
          name="country"
          rules={[
            {
              required: true,
              message: 'Select your country!',
            },
          ]}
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
        <Form.Item
          label="Phone"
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
      </div>
      <div className="flex justify-center items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] mobile:flex-col  ">
        <Form.Item
          label="Alternate Phone"
          className="w-full input h-full"
          name="alternatePhone"
          getValueFromEvent={(e) => normalizePhoneNumber(e)}
        >
          <Input
            className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
            placeholder="+000 0000 0000"
          />
        </Form.Item>

        <TimeZoneTreesSelector />
      </div>
      <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] mobile:flex-col">
        <InputField
          type="email"
          placeholder="example@gmail.com"
          name="alternateEmail"
          require
          label="Personal Email"
          errorMessage="Enter your Personal Email"
        />

        <Form.Item label="Currency" name="currency" className="w-full h-full input">
          <Select
            placeholder="Currency"
            showSearch
            style={{
              width: '100%',
              height: '30px',
            }}
            allowClear
            options={currencies}
          />
        </Form.Item>
      </div>
      <div className="flex justify-start items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
        <div className="min-w-[49%] w-[49%] mobile:w-full h-full">
          <InputField
            type="price"
            placeholder="Price"
            name="price"
            require={false}
            label="Price"
            errorMessage="Enter your Price"
          />
        </div>

        <Form.Item
          label="Gender"
          name="gender"
          className="w-full h-full input"
          rules={[
            {
              required: true,
              message: 'Select your gender!',
            },
          ]}
        >
          <Select
            placeholder="Gender"
            showSearch
            style={{
              width: '100%',
              height: '30px',
            }}
            allowClear
            options={[
              { value: 'MALE', label: 'Male' },
              { value: 'FEMALE', label: 'Female' },
            ]}
          />
        </Form.Item>
      </div>

      <div className="flex justify-start items-center h-[68px] mobile:h-[136px] w-full gap-x-[10px] input mobile:flex-col">
        <div className="min-w-[49%] w-[49%] mobile:w-full h-full">
          <Form.Item
            label="Referred Student"
            name="referedStudentId"
            className="w-full h-full input"
            rules={[
            {
              required: false,
              message: 'Select your referred student!',
            },
          ]}
          >
            <ReferredStudentSelect />
          </Form.Item>
        </div>
      </div>

      <div className="flex justify-center items-center w-full">
        <Form.Item
          label="Additional Notes"
          name="additionalNotes"
          className="flex justify-center items-center w-full textarea"
        >
          <Input.TextArea
            style={{
              width: '100%',
              height: '90px',
              borderRadius: '30px',
              paddingLeft: '20px',
            }}
            autoComplete="new-password"
          />
        </Form.Item>
      </div>

      <AddNewCourses type="CREATE" />

      {/* Courses Details */}
      <div className="mt-6">
        <h3 className="text-[16px] font-[600] text-[#2E3A59] mb-3">Courses Details</h3>

        {courseData?.length === 0 ? (
          <p className="text-gray-500">No courses added yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {courseData?.length > 0
              && courseData?.map((course: any, index: any) => (
                <div
                  key={course?.courseId ?? course?.demoCourseId ?? course?.mushafId}
                  className="rounded-md p-3 px-5 flex justify-between items-center"
                  style={{ border: '1px solid #D9D9D9' }}
                >
                  <div>
                    <p className="text-[15px] font-medium">{course?.courseName}</p>
                    <p className="text-[12px] !text-[#8E8E93">{course?.teacherName}</p>
                  </div>
                  <div className="flex gap-2">
                    <Popconfirm
                      title="Are you sure you want to delete this selected course"
                      okText="Yes"
                      cancelText="No"
                      // eslint-disable-next-line max-len
                      onConfirm={() => setCourseData(courseData?.filter((_: any, i: number) => i !== index))}
                    >
                      <Button danger type="primary" icon={<DeleteFilled />} />
                    </Popconfirm>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CreateStudentForm;
