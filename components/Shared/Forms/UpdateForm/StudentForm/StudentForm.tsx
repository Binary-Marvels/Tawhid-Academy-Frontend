/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
import {
 Button, DatePicker, Form, Input, message, Popconfirm, Select,
} from 'antd';
import React, { useEffect } from 'react';
import { useMutation, useQuery } from 'react-query';
import { DeleteFilled } from '@ant-design/icons';
import dayjs from 'dayjs';
import { StudentFormInterface } from './StudentForm.interface';
import InputField from '../../InputField/InputField';
import { deleteAssignedCourses, getUserMe } from '../../../../../services/viewProfile';
import UpdateTreeSelector from '../UpdateTreeSelector/UpdateTreeSelector';
import { currencies } from '../../../../../utils/calenderDropdownOptions.utils';
import normalizePhoneNumber from '../../../../../utils/phonenumber';
import useAuth from '../../../../../hooks/useAuth';
import countryOptions from '../../../../../utils/countryOptions';
import { useStore } from '../../../../../store/store';
import AddNewCourses from '../../CreateForm/CreateStudentForm/AddNewCourses/AddNewCourses';
import ReferredStudentSelect from '../../../ReferredStudentSelect/ReferredStudentSelect';

function StudentForm({
  initialValues,
  disabled,
  form,
}: {
  initialValues?: StudentFormInterface;
  disabled: boolean;
  form?: any;
}) {
  const studentId = initialValues?.Student?.id;
  const courseData = useStore((state: any) => state?.courseData);
  const setCourseData = useStore((state: any) => state?.setCourseData);
  const { user } = useAuth();

  const calculateAge = (dob: any) => {
    if (!dob) return '';
    const now = dayjs();
    const birthDate = dayjs(dob);
    return now?.diff(birthDate, 'year');
  };

  // Set initial age when loading form
  const initialDOB = initialValues?.Student?.dateOfBirth
    ? dayjs(initialValues?.Student?.dateOfBirth)
    : undefined;

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  useEffect(() => {
    if (initialValues?.Student?.CourseEnrollment?.length > 0) {
      const normalized = initialValues?.Student?.CourseEnrollment?.map((item: any) => ({
        ...(item?.Course?.id && { courseId: item?.Course?.id }),
        ...(item?.DemoCourse?.id && { demoCourseId: item?.DemoCourse?.id }),
        ...(item?.Mushaf?.id && { mushafId: item?.Mushaf?.id }),
        teacherId: item?.Teacher?.id,
        courseName: item?.Course?.title ?? item?.DemoCourse?.title ?? item?.Mushaf?.title,
        teacherName: `${item?.Teacher?.firstName} ${item?.Teacher?.lastName}`,
        courseEnrollmentId: item?.id,
      }));

      setCourseData(normalized);
    } else {
      // Clear out old courses if none exist for new student
      setCourseData([]);
    }
  }, [initialValues?.Student?.id, initialValues, setCourseData]);

  // 🧩 Set initial values (with pre-calculated age)
  useEffect(() => {
    if (form && initialDOB) {
      form.setFieldsValue({
        dateOfBirth: initialDOB,
        age: calculateAge(initialDOB),
      });
    }
  }, [initialDOB, form]);

  const deleteAssignedCoursesMutation = useMutation(
    (payload: any) => deleteAssignedCourses({ data: payload }),
    {
      onSuccess: () => {
        message.success('Course deleted successfully');
      },
      onError: (error: any) => {
        message.error(error?.response?.data?.message || 'Failed to delete course');
      },
    },
  );

  return (
    <div className="w-full">
      {initialValues?.Student && (
        <div className="w-full flex justify-center items-center flex-col">
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col  ">
            <InputField
              type="text"
              placeholder="First Name"
              name="firstName"
              label="First Name"
              require
              disabled={disabled || getMe?.role === 'AGENT'}
              errorMessage="Enter your First Name!"
              initialValue={initialValues?.Student?.firstName}
            />

            <InputField
              initialValue={initialValues?.Student?.lastName}
              type="text"
              placeholder="Last Name"
              name="lastName"
              require
              label="Last Name"
              disabled={disabled || getMe?.role === 'AGENT'}
              errorMessage="Enter your Last Name!"
            />
          </div>
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input  mobile:flex-col">
            <InputField
              initialValue={initialValues?.Student?.guardianName}
              type="text"
              placeholder="Guardian Name"
              name="guardianName"
              label="Guardian Name"
              require={false}
              disabled={disabled || getMe?.role === 'AGENT'}
              errorMessage="Enter your Guardian Name!"
            />

            <Form.Item
              label="Date of Birth"
              name="dateOfBirth"
              className="w-full h-full input"
              initialValue={
                initialValues?.Student?.dateOfBirth
                  ? dayjs(initialValues?.Student?.dateOfBirth)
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
          <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col  ">
            <Form.Item
              label="Age"
              name="age"
              className="w-[50%] mobile:w-[100%] h-full input"
              initialValue={
                initialValues?.Student?.dateOfBirth
                  ? calculateAge(initialValues?.Student?.dateOfBirth)
                  : undefined
              }
            >
              <Input
                disabled
                placeholder="N/A"
                className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
              />
            </Form.Item>
            <Form.Item
              initialValue={initialValues?.Student?.country}
              label="Country"
              name="country"
              rules={[
                {
                  required: true,
                  message: 'Select your country!',
                },
              ]}
              className="w-[50%] mobile:w-[100%] h-full input"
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
          {getMe?.role === 'ADMIN' && (
            <div className="flex justify-center items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] mobile:flex-col  ">
              {getMe?.role === 'ADMIN' && (
                <div className="w-[50%] mobile:w-[100%] h-full">
                  <Form.Item
                    label="Alternate Phone"
                    name="alternatePhone"
                    initialValue={initialValues?.Student?.alternatePhone}
                    getValueFromEvent={(e) => normalizePhoneNumber(e)}
                    className="w-full input h-full"
                  >
                    <Input
                      placeholder="+000 0000 0000"
                      className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
                    />
                  </Form.Item>
                </div>
              )}
              {getMe?.role === 'ADMIN' && (
                <div className="w-[50%] mobile:w-[100%] h-full">
                  <Form.Item
                    label="Phone"
                    initialValue={initialValues?.Student?.phone}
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
                </div>
              )}
            </div>
          )}
          <div
            className={`flex justify-center items-center w-full h-[68px] ${
              getMe?.role === 'ADMIN' ? 'mobile:h-[136px]' : ''
            } gap-x-[10px] mobile:flex-col `}
          >
            <div
              className={`${user === 'ADMIN' || user === 'HR' ? 'w-[50%]' : 'w-full'} mobile:w-[100%] h-full`}
            >
              <UpdateTreeSelector
                initialValue={initialValues?.Student?.timezone}
                disabled={disabled || getMe?.role === 'AGENT'}
              />
            </div>
            {getMe?.role === 'ADMIN' && (
              <div className="min-w-[49%] h-full mobile:w-full">
                {user === 'ADMIN' || user === 'HR' ? (
                  <InputField
                    type="email"
                    placeholder="example@gmail.com"
                    initialValue={initialValues?.Student?.alternateEmail}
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
            )}
          </div>
          <div className="flex justify-start items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col   ">
            <Form.Item
              label="Currency"
              name="currency"
              initialValue={initialValues?.Student?.currency}
              className="w-full h-full input "
            >
              <Select
                placeholder="Currency"
                disabled={disabled || getMe?.role === 'AGENT'}
                showSearch
                style={{
                  width: '100%',
                  height: '30px',
                }}
                allowClear
                options={currencies}
              />
            </Form.Item>
            <div className="min-w-[49%] h-full mobile:w-full">
              <Form.Item
                label="Price"
                name="price"
                initialValue={initialValues?.Student?.price}
                className="w-full input h-full"
              >
                <Input
                  disabled={disabled || getMe?.role === 'AGENT'}
                  placeholder="N/A"
                  className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
                />
              </Form.Item>
            </div>
          </div>

          <div className="flex justify-start items-center w-full h-[68px] mobile:h-[136px] gap-x-[10px] input mobile:flex-col   ">
            <div className="min-w-[49%] h-full mobile:w-full">
              <Form.Item
                label="Gender"
                name="gender"
                className="w-full h-full input"
                initialValue={initialValues?.Student?.gender}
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

            <Form.Item
              label="Referred Student"
              name="referedStudentId"
              initialValue={initialValues?.Student?.ReferredStudent?.id ? {
                value: initialValues?.Student?.ReferredStudent?.id,
                label: initialValues?.Student?.ReferredStudent?.StudentName,
              } : {}}
              className="w-full h-full input"
              rules={[
                {
                  required: false,
                  message: 'Select your referred student!',
                },
              ]}
            >
              <ReferredStudentSelect disable={!!initialValues?.Student?.ReferredStudent?.id} />
            </Form.Item>
          </div>

          <div className="flex justify-center items-center w-full">
            <Form.Item
              initialValue={
                initialValues?.Student?.additionalNotes === 'undefined'
                  ? ''
                  : initialValues?.Student?.additionalNotes
              }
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
                disabled={disabled || getMe?.role === 'AGENT'}
                autoComplete="new-password"
              />
            </Form.Item>
          </div>

          {!disabled && (
            <div className="flex justify-end items-center w-full">
              <AddNewCourses type="EDIT" studentId={studentId} />
            </div>
          )}

          {/* Courses Details */}
          <div className="mt-6 w-full">
            <h3 className="text-[16px] font-[600] text-[#2E3A59] mb-3">Courses Details</h3>

            {courseData?.length === 0 ? (
              <p className="text-gray-500">No courses added yet.</p>
            ) : (
              <div className="flex flex-col gap-3 w-full">
                {courseData?.map((course: any, index: number) => (
                  <div
                    key={`${course?.courseId || course?.demoCourseId || course?.mushafId}-${course?.teacherId}`}
                    className="rounded-md w-full p-3 px-5 flex justify-between items-center"
                    style={{ border: '1px solid #D9D9D9' }}
                  >
                    <div>
                      <p className="text-[15px] font-medium break-words max-w-[700px]">
                        {course?.courseName}
                      </p>
                      <p className="text-[12px] !text-[#8E8E93]">{course?.teacherName}</p>
                    </div>
                    {!disabled && (
                      <Popconfirm
                        title="Are you sure you want to delete this selected course?"
                        okText="Yes"
                        cancelText="No"
                        onConfirm={() => {
                          const hasEnrollment = Boolean(course?.courseEnrollmentId);

                          if (!hasEnrollment) {
                            // ❌ No courseEnrollmentId → Delete locally only
                            setCourseData((prev: any[]) => prev?.filter((_: any, i: number) => i !== index));
                            return;
                          }

                          // ✅ Has courseEnrollmentId → Call API
                          const payload = {
                            courseEnrollmentId: course?.courseEnrollmentId,
                          };

                          deleteAssignedCoursesMutation.mutate(payload, {
                            onSuccess: () => {
                              // Remove course from local state
                              setCourseData((prev: any[]) => prev?.filter((_: any, i: number) => i !== index));
                            },
                          });
                        }}
                      >
                        <Button
                          danger
                          loading={deleteAssignedCoursesMutation?.isLoading}
                          type="primary"
                          className="!h-[33px] !w-[33px] aspect-square"
                          icon={<DeleteFilled />}
                        />
                      </Popconfirm>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentForm;
