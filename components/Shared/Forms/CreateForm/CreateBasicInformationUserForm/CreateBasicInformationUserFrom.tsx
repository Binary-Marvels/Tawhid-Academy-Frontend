/* eslint-disable no-else-return */
import {
  Button, Dropdown, Form, Input, Select, Space, message,
} from 'antd';
import type { MenuProps } from 'antd';
import React, { MutableRefObject, useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import { DownOutlined } from '@ant-design/icons';
import InputField from '../../InputField/InputField';
import useDebounce from '../../../../../utils/debounce';
import { sugestionUserName } from '../../../../../services/auth';
import useWindowSize from '../../../../../hooks/windowDimensions';
import { getUserMe } from '../../../../../services/viewProfile';

type UserNameType = {
  username: string;
};

const userRole = [
  { value: 'ADMIN', label: 'ADMIN' },
  { value: 'STUDENT', label: 'STUDENT' },
  { value: 'TEACHER', label: 'TEACHER' },
  { value: 'SCHEDULER', label: 'SCHEDULER' },
  { value: 'MAIN_SCHEDULER', label: 'MAIN SCHEDULER' },
  { value: 'AGENT', label: 'AGENT' },
  { value: 'HR', label: 'HR' },
  { value: 'LMS_MANAGER', label: 'LMS MANAGER' },
];

function CreateBasicInformationUserFrom({
  setUserRole,
  formRef,
  selectedUserRole,
}: {
  setUserRole: (value: string) => void;
  formRef: MutableRefObject<any>;
  selectedUserRole: string;
}) {
  const [userName, setUserName] = useState<string | null>(null);
  const debouncedSearchTerm = useDebounce(userName, 300);
  const [userSuggestion, setUserSuggestion] = useState<string>('');
  const { width } = useWindowSize();
  const userNameData: UserNameType = {
    username: debouncedSearchTerm,
  };

  const onClick: MenuProps['onClick'] = (response: any) => {
    setUserSuggestion(response?.key);
    setUserName(response?.key);
  };

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const { data } = useQuery(
    ['getUserName', debouncedSearchTerm],
    () => sugestionUserName({ userNameData }),
    {
      onSuccess: (res: any) => {
        if (res?.message) {
          message.error({
            content: res?.message,
            style: {
              width: 600,
              margin: 'auto',
              textAlign: 'center',
              marginTop: '55px',
            },
          });
        }
      },
      enabled: !!debouncedSearchTerm,
    },
  );

  const handleRole = (value: string) => {
    setUserRole(value);
  };

  const items: MenuProps['items'] = data?.suggestions?.map((name: string) => ({
    label: name,
    key: name,
  }));

  const onChange = (event: string) => {
    setUserName(event?.toLowerCase());
  };

  useEffect(() => {
    if (formRef?.current) {
      const currentFormRef = formRef.current;
      currentFormRef?.setFieldsValue({ username: userSuggestion });
    }
    return () => { };
  }, [formRef, userSuggestion]);

  // eslint-disable-next-line max-len
  const filterOption = (input: any, option: any) => option.label.toLowerCase().includes(input.toLowerCase());

  const handleFocus = () => {
    const input = document.getElementById('yourInputId');
    if (input) {
      input.setAttribute('autocomplete', 'new-password');
    }
  };

  // filter userRole according to create user acesss login user
  const filterRoleAccordingloginUserRole = userRole.filter((option) => {
    if (getMe?.role === 'ADMIN') {
      return option.value;
    } else if (getMe?.role === 'HR') {
      return (
        option.value === 'HR'
        || option.value === 'TEACHER'
        || option.value === 'SCHEDULER'
        || option.value === 'MAIN_SCHEDULER'
        || option.value === 'AGENT'
      );
    } else if (getMe?.role === 'MAIN_SCHEDULER') {
      return (
        option.value === 'STUDENT' || option.value === 'TEACHER' || option.value === 'SCHEDULER'
      );
    } else if (getMe?.role === 'SCHEDULER' || getMe?.role === 'AGENT') {
      return option.value === 'STUDENT';
    }
    return false; // default case, should return false if no condition matches
  });

  return (
    <div className="flex justify-center items-center w-full flex-col font-[500]">
      <div className="flex flex-col justify-center items-center mobile:flex-col w-full gap-x-[10px] input">
        <div className="flex justify-center items-center  mobile:flex-col gap-x-[10px] w-full">
          <div className="flex justify-center items-center h-[68px] w-full">
            <Form.Item
              label="Role"
              name="role"
              key="role"
              rules={[
                {
                  required: true,
                  message: 'Select your Role!',
                },
              ]}
              className="w-full input h-full"
            >
              <Select
                key="role"
                id="yourInputId"
                onFocus={handleFocus}
                placeholder="Choose a Role"
                allowClear
                showSearch
                onChange={handleRole}
                style={{
                  width: '100%',
                  height: '30px',
                }}
                filterOption={filterOption}
                options={filterRoleAccordingloginUserRole}
              />
            </Form.Item>
          </div>

          {selectedUserRole === 'STUDENT' && (
            <div className="flex justify-center items-center w-full  h-[68px] flex-col">
              <Form.Item
                label="User Name"
                name="username"
                rules={[
                  {
                    required: true,
                    message: `Confirm your User Name`,
                  },
                  {
                    validator: (_, value) => {
                      if (/\s/.test(value)) {
                        // eslint-disable-next-line prefer-promise-reject-errors
                        return Promise.reject('Username cannot contain spaces');
                      }

                      return Promise.resolve();
                    },
                  },
                ]}
                className="w-full input h-full"
              >
                <Input
                  type="text"
                  onChange={(e) => {
                    // Remove spaces from the input value
                    const formattedValue: string = e.target.value.replace(/\s/g, '');
                    onChange(formattedValue);
                  }}
                  placeholder="User Name"
                  className="h-[30px] pl-[15px] text-[14px] font-[500] !text-text_color rounded-[30px]"
                  autoComplete="new-password"
                />
              </Form.Item>

              <div className="w-full">
                {data?.suggestions && (
                  <div className="flex justify-start items-center w-full ">
                    <Dropdown
                      placement="bottom"
                      key="someKey"
                      open
                      menu={{ items, onClick }}
                      className="flex justify-start items-center  w-full"
                    >
                      <Button type="link">
                        <Space>
                          User Name Suggestion
                          <DownOutlined />
                        </Space>
                      </Button>
                    </Dropdown>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="w-full flex justify-center items-center h-[68px] mobile:h-[136px] mobile:flex-col gap-x-[10px] input">
          {selectedUserRole === 'STUDENT' && (
            <InputField
              type="email"
              placeholder="example@gmail.com"
              name="email"
              require={false}
              label="Zoom Email"
              errorMessage="Enter your Zoom Email"
            />
          )}
          {selectedUserRole !== 'STUDENT' ? (
            <Form.Item
              label="User Name"
              name="username"
              rules={[
                {
                  required: true,
                  message: `Confirm your User Name`,
                },
                {
                  validator: (_, value) => {
                    if (/\s/.test(value)) {
                      // eslint-disable-next-line prefer-promise-reject-errors
                      return Promise.reject('Username cannot contain spaces');
                    }

                    return Promise.resolve();
                  },
                },
              ]}
              className="w-full input h-full"
            >
              <Input
                type="text"
                onChange={(e) => {
                  // Remove spaces from the input value
                  const formattedValue: string = e.target.value.replace(/\s/g, '');
                  onChange(formattedValue);
                }}
                placeholder="User Name"
                className="h-[30px] pl-[15px] text-[14px] font-[500] !text-text_color rounded-[30px]"
                autoComplete="new-password"
              />
            </Form.Item>
          ) : (
            <Form.Item
              label="Zoom Password"
              name="zoomPassword"
              className="w-full passwordInput h-full"
            >
              <Input.Password
                placeholder="*****"
                autoComplete="new-password"
                className="h-[30px] pl-[15px]  text-[14px] font-[500] !text-text_color rounded-[30px]"
              />
            </Form.Item>
          )}
          {selectedUserRole !== 'STUDENT' && width <= 575 && (
            <div className="w-full">
              {data?.suggestions && (
                <div className="flex justify-start items-center w-full ">
                  <Dropdown
                    placement="bottom"
                    key="someKey"
                    open
                    menu={{ items, onClick }}
                    className="flex justify-start items-center  w-full"
                  >
                    <Button type="link">
                      <Space>
                        User Name Suggestion
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                </div>
              )}
            </div>
          )}
          {selectedUserRole !== 'STUDENT' && (
            <InputField
              type="email"
              placeholder="example@gmail.com"
              name="email"
              require={false}
              label="Zoom Email"
              errorMessage="Enter your Zoom Email"
            />
          )}
        </div>
      </div>
      {selectedUserRole !== 'STUDENT' && data?.suggestions && width >= 575 && (
        <div className="flex justify-start items-center w-full selection">
          <Dropdown
            placement="bottom"
            open
            key="someKey"
            menu={{ items, onClick }}
            className="flex justify-start items-center  w-full"
          >
            <Button type="link">
              <Space>
                User Name Suggestion
                <DownOutlined />
              </Space>
            </Button>
          </Dropdown>
        </div>
      )}

      <div className="flex justify-center items-center h-[68px] mobile:h-[136px] mobile:flex-col w-full gap-x-[10px]  ">
        <Form.Item
          label="Password"
          name="password"
          hasFeedback
          rules={[
            {
              required: true,
              message: 'Enter your password',
            },
            {
              validator: (_, value) => {
                if (value && value.length < 8) {
                  // eslint-disable-next-line prefer-promise-reject-errors
                  return Promise.reject('Password must be at least 8 digits long');
                }
                return Promise.resolve();
              },
            },
          ]}
          className="w-full passwordInput h-full"
        >
          <Input.Password
            placeholder="*****"
            autoComplete="new-password"
            className="h-[30px] pl-[15px]  text-[14px] font-[500] !text-text_color rounded-[30px]"
          />
        </Form.Item>
        <Form.Item
          label="Confirm Pasword"
          name="confirmPassword"
          hasFeedback
          dependencies={['password']}
          rules={[
            {
              required: true,
              message: 'Confirm your Password!',
            },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (value && value.length < 8) {
                  // eslint-disable-next-line prefer-promise-reject-errors
                  return Promise.reject('Password must be at least 8 digits long');
                }
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('The new password that you entered do not match!'));
              },
            }),
          ]}
          className="w-full  passwordInput h-full"
        >
          <Input.Password
            placeholder="*****"
            autoComplete="new-password"
            className="h-[30px] pl-[15px]  text-[14px] font-[500] !text-text_color rounded-[30px]"
          />
        </Form.Item>
      </div>
    </div>
  );
}

export default CreateBasicInformationUserFrom;
