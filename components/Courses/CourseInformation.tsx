/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import {
 Button, Col, Form, Input, Select,
} from 'antd';
import InputField from '../Shared/Forms/InputField/InputField';
import SelectSubject from './SelectSubject';
import SelectCourse from './SelectCourse';

const { TextArea } = Input;

 function CourseInformation({
  initialValues,
  form,
  courseType,
  setCourseType,
}: any) {
  const [isFlowise, setIsFlowise] = useState<boolean>(false);
  useEffect(() => {
    setCourseType(initialValues?.durationType);
  }, [initialValues]);
  return (
    <Col
      xs={24}
      sm={24}
      md={16}
      lg={16}
      xl={16}
      xxl={16}
      className="flex justify-center items-center !h-full p-5"
    >
      <div className="flex flex-col gap-5 w-full max-w-[800px]">
        {/* Subject Selection */}
        <SelectSubject
          form={form}
          setIsFlowise={setIsFlowise}
          initialValues={initialValues}
        />

        {isFlowise && (
          <div className="w-full">
            <Form.Item
              label="Level:"
              name="level"
              rules={[{ required: true, message: 'Please enter level!' }]}
            >
              <Input
                type="number"
                placeholder="Enter level"
                className="max-h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
              />
            </Form.Item>
          </div>
        )}

        {/* Title Field */}
        <div className="w-full">
          <div className="flex justify-center items-center w-full h-full">
            <InputField
              type="text"
              placeholder="Exp. Tajweed al Quran"
              name="title"
              label="Title:"
              initialValue={initialValues?.title && initialValues?.title}
              require
              errorMessage="Enter your Title!"
            />
          </div>
        </div>

        <div className="w-full">
          <InputField
            type="string"
            placeholder="Exp. 04 - 08 Years"
            name="recAge"
            label="Recommended Age:"
            require
            initialValue={initialValues?.recAge && initialValues?.recAge}
            errorMessage="Enter age!"
          />
        </div>

        {/* Cost per month */}
        <div className="w-full">
          <Form.Item
            name="costPerMonth"
            label="Cost Per Month:"
            rules={[{ required: true, message: 'Please enter level!' }]}
          >
            <Input
              type="text"
              prefix="£"
              placeholder="Exp. 154 Pounds"
              className="max-h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
            />
          </Form.Item>
        </div>

        {/* Course Type Field */}
        <div className="w-full">
          <div className="flex justify-center items-center w-full h-full">
            <Form.Item
              name="durationType"
              label="Course Type:"
              initialValue={
                initialValues?.durationType && initialValues?.durationType
              }
              className="w-full input h-full"
              rules={[
                {
                  required: true,
                  message: 'Select course type!',
                },
              ]}
            >
              <Select
                showSearch
                placeholder="Exp. Recurring / One Time"
                optionFilterProp="label"
                onChange={(e) => setCourseType(e)}
                options={[
                  {
                    value: 'FINITE',
                    label: 'Finite',
                  },
                  {
                    value: 'INFINITE',
                    label: 'Infinite',
                  },
                ]}
              />
            </Form.Item>
          </div>
        </div>

        {/* Duration Field */}
        {courseType === 'FINITE' && (
          <div className="w-full">
            <div className="flex justify-center items-center w-full h-full">
              <InputField
                type="text"
                placeholder="Duration"
                name="duration"
                label="Duration:"
                initialValue={
                  initialValues?.duration && initialValues?.duration
                }
                require
                errorMessage="Enter Duration!"
              />
            </div>
          </div>
        )}

        {/* Pre-Requisites Courses Field */}
        <SelectCourse initialValues={initialValues} />

        {/* Difficulty Rating Field */}
        {/* <div className="w-full">
          <Form.Item
            label="Difficulty Rating:"
            name="diffRating"
            initialValue={
              initialValues?.diffRating && initialValues?.diffRating
            }
            className="w-full h-full"
            rules={[
              {
                required: true,
                message: 'Select difficulty!',
              },
            ]}
          >
            <Rate />
          </Form.Item>
        </div> */}

        {/* Description Field */}
        <div className="w-full">
          <div className="flex justify-center items-center w-full h-full">
            <Form.Item
              label="Description:"
              name="description"
              initialValue={
                initialValues?.description && initialValues?.description
              }
              className="w-full h-full"
              rules={[
                {
                  required: true,
                  message: 'Enter your description!',
                },
              ]}
            >
              <TextArea
                className="rounded-[18px]"
                rows={4}
                placeholder="Write Your Text Here........."
              />
            </Form.Item>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end w-full">
          <Button
            htmlType="submit"
            className="flex justify-center items-center text-[18px] font-[500] !text-white hover:!text-[#0755ba] bg-primary_color hover:!bg-primary_color py-[20px] rounded-[21px] px-[20px]"
          >
            Save
          </Button>
        </div>
      </div>
    </Col>
  );
}

export default CourseInformation;
