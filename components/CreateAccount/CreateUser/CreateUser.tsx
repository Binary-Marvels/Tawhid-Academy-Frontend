/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import {
 Col, Form, Row, Spin, message,
} from 'antd';
import React, { memo, useEffect, useState } from 'react';
import { FormInstance } from 'antd/lib';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import { useMutation, useQuery } from 'react-query';
import UploadPhoto from '../../Shared/UploadPhoto/UploadPhoto';
import { FileInterface } from '../../Shared/FileInterface/File.interface';
import CreateUserForms from './CreateUserForms/CreateUserForms';
import UploadOtherDoc from '../../Shared/UploadOtherDoc/UploadOtherDoc';
import { useFileListDocStore, useStore } from '../../../store/store';
import TopbarSignup from '../TopbarSignup/TopbarSignup';
import { converHourtToMinutes, convertTimezoneNew } from '../../../utils/timezone.utils';
import { RegisterAdditional, RegisterBasic } from '../../../services/auth';
import encryptPassword from '../../../utils/password.utils';
import useDebounce from '../../../utils/debounce';
import { getReferredStudentById } from '../../../services/referFriend';

const CreateUser = memo(() => {
  const router = useRouter();
  const {
    userRole: getUserRoleParams,
    userName,
    referedStudentId,
  } = router?.query as {
    getUserRoleParams?: any;
    userRole: any;
    userName: any;
    referedStudentId?: string;
  };

  const setIsFormComplete = useStore((state: any) => state.setIsFormComplete);
  const setCourseData = useStore((state: any) => state.setCourseData);
  const setSkippedCourses = useStore((state: any) => state.setSkippedCourses);
  const courseData = useStore((state: any) => state.courseData);
  const skippedCourses = useStore((state: any) => state.skippedCourses);
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [userRole, setUserRole] = useState<string>('');
  const { fileListDoc, setFileListDoc } = useFileListDocStore();
  const formRef = React.useRef<FormInstance>(null);
  const [form] = Form.useForm();
  const checkValue = Form.useWatch([], form);

  const { mutate, isLoading } = useMutation(
    (data: any) => (getUserRoleParams === 'ADMIN' ? RegisterAdditional({ userName, data }) : RegisterBasic(data)),
    {
      onSuccess: (res: any) => {
        message.success({
          content: res?.message,
          style: {
            marginTop: '55px',
          },
        });
        router.push(`/view-profile?userId=${res?.newUser?.id}&userRole=${res?.newUser?.role}`);
        setFileListDoc([]);
        setFileList([]);
        setIsFormComplete(false);
        setCourseData([]);
        setSkippedCourses([]);
        form.resetFields();
      },
      onError: (err: any) => {
        message.error({
          content: err?.response?.data.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );

  const onFinish = (value: any) => {
    // 🔎 Validate courses for students
    if (value?.role === 'STUDENT' && courseData?.length === 0) {
      message.error({
        content: 'Please assign at least one course for the student!',
        style: { marginTop: '55px' },
      });
      return;
    }

    const userImage: any = fileList[0] && fileList[0]?.originFileObj;
    const formData = new FormData();
    const timezone = value?.timezone;
    const shiftTimeStart = value?.shiftTimeStart
      && converHourtToMinutes(
        convertTimezoneNew(
          dayjs(value?.shiftTimeStart)?.format('HH:mm'),
          'UTC',
          value?.timezone.split('-')[0],
        ),
      );

    const shiftTimeEnd = value?.shiftTimeEnd
      && converHourtToMinutes(
        convertTimezoneNew(
          dayjs(value?.shiftTimeEnd)?.format('HH:mm'),
          'UTC',
          value?.timezone.split('-')[0],
        ),
      );

    const availableStartTime = value?.startTime
      && converHourtToMinutes(
        convertTimezoneNew(
          dayjs(value?.startTime)?.format('HH:mm'),
          'UTC',
          value?.timezone.split('-')[0],
        ),
      );

    const availableEndTime = value?.endTime
      && converHourtToMinutes(
        convertTimezoneNew(
          dayjs(value?.endTime)?.format('HH:mm'),
          'UTC',
          value?.timezone.split('-')[0],
        ),
      );

    const password = encryptPassword({
      password: value?.confirmPassword,
      secretKey: process.env.NEXT_PUBLIC_PASSWORD_SECRET_KEY,
    });

    const username = value?.username?.toLowerCase();

    if (value?.role === 'STUDENT' && courseData?.length > 0) {
      const assignedCourses = courseData?.map((course: any) => ({
        ...(course?.courseId && { courseId: course?.courseId }),
        ...(course?.demoCourseId && { demoCourseId: course?.demoCourseId }),
        ...(course?.mushafId && { mushafId: course?.mushafId }),
        teacherId: course?.teacherId,
      }));

      // FormData requires string → convert array to JSON
      formData.append('assignedCourses', JSON.stringify(assignedCourses));
      formData.append('skippedCourses', JSON.stringify(skippedCourses));
    }

    // link the new student to the referral it is converted from
    if (value?.role === 'STUDENT' && (referedStudentId || value?.referedStudentId)) {
      formData.append('referedStudentId', String(referedStudentId || value?.referedStudentId));
    }

    value?.email && formData.append('email', value?.email);
    value?.zoomPassword && formData.append('zoomPassword', value?.zoomPassword);
    value?.accountTitle && formData.append('accountTitle', value?.accountTitle);
    value?.bankName && formData.append('bankName', value?.bankName);
    value?.iban && formData.append('iban', value?.iban);
    value?.username && formData.append('username', username);
    value?.confirmPassword && formData.append('password', password);
    value?.role && formData.append('role', value?.role);
    shiftTimeStart?.toString()
      && formData.append('shiftTimeStart', shiftTimeStart && shiftTimeStart.toString());
    shiftTimeEnd?.toString()
      && formData.append('shiftTimeEnd', shiftTimeEnd && shiftTimeEnd.toString());
    availableStartTime?.toString()
      && formData.append('availableTimeStart', availableStartTime && availableStartTime.toString());
    availableEndTime?.toString()
      && formData.append('availableTimeEnd', availableEndTime && availableEndTime.toString());
    formData.append('firstName', value?.firstName);
    formData.append('lastName', value?.lastName);
    formData.append('isFeatured', value?.isFeatured ? 'true' : 'false');
    value?.guardianName && formData.append('guardianName', value?.guardianName);
    value?.currency && formData.append('currency', value?.currency);
    value?.price && formData.append('price', value?.price);
    value?.alternateEmail && formData.append('alternateEmail', value?.alternateEmail);
    value?.schedular && formData.append('schedulerId', value?.schedular);
    value?.fatherName && formData.append('fatherName', value?.fatherName);
    value?.country && formData.append('country', value?.country);
    // value?.teacher && formData.append('teacherId', value?.teacher);
    value?.teacher
      && value?.teacher?.forEach((id: any, index: any) => {
        formData.append(`teacherId[${index}]`, id);
      });
    value?.age && formData.append('age', value?.age);
    value?.gender && formData.append('gender', value?.gender);
    value?.dateOfBirth && formData.append('dateOfBirth', value?.dateOfBirth);
    formData.append('phone', value?.phone);
    formData.append('timezone', timezone);
    value?.alternatePhone && formData.append('alternatePhone', value?.alternatePhone);
    value?.hiringDate && formData.append('hiringDate', dayjs(value?.hiringDate).toISOString());
    value?.qualification && formData.append('qualification', value?.qualification);
    value?.wageRates && formData.append('wageRate', value?.wageRates);
    value?.salary && formData.append('salary', value?.salary);
    value?.mainSchedulerId && formData.append('mainSchedulerId', value?.mainSchedulerId);
    value?.zoomId && formData.append('zoomId', value?.zoomId);
    value?.payType && formData.append('payType', value?.payType);
    value?.course && formData.append('courseIds', JSON.stringify(value?.course));
    value?.demoCourse && formData.append('demoCourseIds', JSON.stringify(value?.demoCourse));
    value?.mushaf && formData.append('mushafId', String(value?.mushaf));
    value?.additionalNotes && formData.append('additionalNotes', value?.additionalNotes);
    if (value?.bio) {
      formData.append('bio', value.bio);
    }

    if (value?.aboutMe) {
      formData.append('aboutMe', value.aboutMe);
    }

    if (value?.experience) {
      formData.append('experience', value.experience);
    }

    if (value?.languages?.length) {
      formData.append('languages', JSON.stringify(value.languages));
    }

    if (value?.subjects?.length) {
      formData.append('subjects', JSON.stringify(value.subjects));
    }
    fileListDoc
      && fileListDoc?.forEach((file: any) => {
        formData.append('files', file);
      });
    userImage && formData.append('file', userImage);
    value?.skills
      && value?.skills?.forEach((skill: any, index: any) => {
        formData.append(`skills[${index}]`, skill);
      });

    if (!password) {
      message.error({
        content: 'Secret Key not found on frontend!',
        style: {
          marginTop: '55px',
        },
      });
    } else {
      mutate(formData);
    }
  };

  const debouncedCheckValue = useDebounce(checkValue, 300);

  // referral signups are always students
  useEffect(() => {
    if (!referedStudentId) return;
    form.setFieldsValue({ role: 'STUDENT' });
    setUserRole('STUDENT');
  }, [referedStudentId, form]);

  // prefill the student form from the referred student's details
  useQuery(
    ['get-referred-student-by-id', referedStudentId],
    () => getReferredStudentById(Number(referedStudentId)),
    {
      enabled: !!referedStudentId,
      // fetch once so a refetch never overwrites what the user has typed
      staleTime: Infinity,
      onSuccess: (referedStudent) => {
        const [firstName, ...lastName] = referedStudent?.StudentName?.trim().split(' ') ?? [];
        const guardianEmail = referedStudent?.Refral?.RefralGuardianEmail;

        form.setFieldsValue({
          firstName,
          lastName: lastName.join(' ') || undefined,
          guardianName: referedStudent?.Refral?.RefralGuardianName?.trim(),
          email: guardianEmail,
          alternateEmail: guardianEmail,
          phone: referedStudent?.Refral?.RefralGuardianNumber,
        });
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  useEffect(() => {
    const validateForm = async () => {
      try {
        await form.validateFields({ validateOnly: true });
        setIsFormComplete(true);
      } catch (error) {
        setIsFormComplete(false);
      }
    };

    // Perform the validation when debouncedCheckValue changes
    validateForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedCheckValue, form]);
  // console.log("getUserRoleParams>>>", getUserRoleParams);
  return (
    <div className="flex justify-center items-center w-full px-[10px] ">
      <Spin spinning={isLoading} className="flex justify-center items-center w-full h-full">
        <div className="flex justify-center items-center w-full flex-col">
          <div className="flex justify-center items-center w-full flex-col ">
            <TopbarSignup formRef={formRef} />
            <Form
              layout="vertical"
              onFinish={onFinish}
              autoComplete="new-password"
              form={form}
              ref={formRef}
              disabled={isLoading}
              name="validateOnly"
              className="flex justify-center items-center w-full"
            >
              <Row
                className="bg-white flex justify-center items-start w-full h-full mb-[20px]"
                style={{
                  borderBottomRightRadius: '21px',
                  borderBottomLeftRadius: '21px',
                }}
              >
                {getUserRoleParams !== 'ADMIN' && (
                  <Col
                    className="flex justify-center items-start flex-col w-full gap-y-[20px] pb-[20px] pt-[60px] h-full px-[12px] tablet:!border-none "
                    xs={24}
                    sm={24}
                    md={8}
                    lg={8}
                    xl={8}
                    xxl={8}
                  >
                    <UploadPhoto
                      uploadButtonMutate={false}
                      fileList={fileList}
                      setFileList={setFileList}
                      aspect={1}
                    />
                    {userRole
                      && userRole !== 'STUDENT'
                      && userRole !== 'ADMIN'
                      && userRole !== 'LMS_MANAGER' && (
                        <div className="flex justify-center items-center w-full">
                          <div className="flex justify-center items-center flex-col w-full gap-y-[20px]">
                            <UploadOtherDoc title="file" AddDocLoading={false} mutate={false} />
                          </div>
                        </div>
                      )}
                  </Col>
                )}
                <Col
                  className="flex flex-col items-center w-full pt-[60px] px-[30px] mobile:px-[10px] h-full min-h-[600px] tablet:min-h-[100px] tablet:!border-hidden"
                  xs={24}
                  sm={24}
                  md={16}
                  lg={16}
                  xl={16}
                  xxl={16}
                  style={{
                    borderLeft: '2px solid #C3CAD9',
                  }}
                >
                  <div className="w-full max-w-[800px]">
                    <CreateUserForms
                      Loading={isLoading}
                      formRef={formRef}
                      userRole={userRole}
                      setUserRole={setUserRole}
                      getUserRoleParams={getUserRoleParams}
                    />
                  </div>
                </Col>
              </Row>
            </Form>
          </div>
        </div>
      </Spin>
    </div>
  );
});

export default CreateUser;
