/* eslint-disable react/jsx-indent */
import { Form, Select } from 'antd';
import React from 'react';
import InputField from '../../InputField/InputField';
import { InitialValuesInterface } from './BasicInformationUserFrom.interface';

function BasicInformationUserFrom({
  initialValues,
  emailDisabled,
}: {
  initialValues?: InitialValuesInterface;
  emailDisabled: boolean;
}) {
  return (
    <div className="flex justify-center items-center w-full flex-col font-[500]">
      {initialValues && (
        <div className="flex flex-col justify-center items-center mobile:flex-col w-full gap-x-[20px] input ">
          <div className="flex justify-center h-[68px] items-center gap-x-[10px] w-full">
            {initialValues?.role && (
              <Form.Item
                label="Role"
                name="role"
                initialValue={initialValues?.role}
                rules={[
                  {
                    required: true,
                    message: 'select your Role!',
                  },
                ]}
                className="w-full  input custom-form-item h-full"
              >
                <Select
                  disabled
                  style={{
                    width: '100%',
                    height: '30px',
                  }}
                  options={[
                    { value: 'STUDENT', label: 'STUDENT' },
                    { value: 'TEACHER', label: 'TEACHER' },
                    { value: 'SCHEDULER', label: 'SCHEDULER' },
                    { value: 'MAIN_SCHEDULER', label: 'MAIN SCHEDULER' },
                    { value: 'AGENT', label: 'AGENT' },
                    { value: 'HR', label: 'HR' },
                  ]}
                />
              </Form.Item>
            )}

            {initialValues?.role === 'STUDENT'
              && initialValues?.username && (
                <InputField
                  type="text"
                  placeholder="Username"
                  name="username"
                  label="User Name"
                  disabled
                  require
                  initialValue={initialValues?.username}
                  errorMessage="Enter your first name!"
                />
              )}

          </div>
          <div className="w-full">
            {initialValues?.role !== 'STUDENT'
              && initialValues?.username ? (
              <div className="flex justify-center h-[68px] mobile:h-[136px] w-full items-center mobile:flex-col gap-x-[10px] input">
                <InputField
                  type="text"
                  placeholder="Username"
                  name="username"
                  label="User Name"
                  disabled
                  require
                  initialValue={initialValues?.username}
                  errorMessage="Enter your first name!"
                />
                <InputField
                  type="email"
                  placeholder={initialValues?.email ? '' : 'N/A'}
                  name="email"
                  initialValue={initialValues?.email}
                  require={false}
                  disabled={emailDisabled}
                  label="Zoom Email"
                  errorMessage="Enter your Zoom Email"
                />
              </div>
            )
              : (
                <div className="flex justify-center h-[68px] mobile:h-[136px] w-full items-center mobile:flex-col gap-x-[10px] input">
                  <InputField
                    type="email"
                    placeholder={initialValues?.email ? '' : 'N/A'}
                    name="email"
                    initialValue={initialValues?.email}
                    require={false}
                    disabled={emailDisabled}
                    label="Zoom Email"
                    errorMessage="Enter your Zoom Email"
                  />
                  <InputField
                    type="text"
                    placeholder="Zoom Password"
                    name="zoomPassword"
                    label="Zoom Password"
                    disabled={emailDisabled}
                    require={false}
                    initialValue={initialValues?.Student?.zoomPassword}
                    errorMessage=""
                  />
                </div>

              )}

          </div>

        </div>
      )}
    </div>
  );
}

BasicInformationUserFrom.defaultProps = {
  initialValues: '',
};

export default BasicInformationUserFrom;
