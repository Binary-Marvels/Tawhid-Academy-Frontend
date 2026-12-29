import { Button, Form, message } from 'antd';
import React, { Dispatch, RefObject, SetStateAction } from 'react';
import { useMutation, useQuery } from 'react-query';
import { useRouter } from 'next/router';
import { FormInstance } from 'antd/lib';
import dayjs from 'dayjs';
import BasicInformationUserFrom from '../../Shared/Forms/UpdateForm/BasicInformationUserForm/BasicInformationUserFrom';
import { EditUserInterface, GetUserByIdInterface } from '../EditProfile.interface';
import { editProfile, getUserMe } from '../../../services/viewProfile';
import { queryClient } from '../../../pages/_app';
import AgentForm from '../../Shared/Forms/UpdateForm/AgentForm/AgentForm';
import StudentForm from '../../Shared/Forms/UpdateForm/StudentForm/StudentForm';
import HRForm from '../../Shared/Forms/UpdateForm/HRForm/HRForm';
import SchedularForm from '../../Shared/Forms/UpdateForm/SchedularForm/SchedularForm';
import MainSchedularForm from '../../Shared/Forms/UpdateForm/MainSchedularForm/MainSchedularForm';
import AdminForm from '../../Shared/Forms/UpdateForm/AdminForm/AdminForm';
import { converHourtToMinutes, convertTimezoneNew } from '../../../utils/timezone.utils';
import TeacherForm from '../../Shared/Forms/UpdateForm/TeacherForm/TearcherForm';
import { useStore } from '../../../store/store';

function EditUserInformation({
  formRef,
  setQueryEnabled,
  getUserByIdData,
}: {
  formRef: RefObject<FormInstance<any>>;
  setQueryEnabled: Dispatch<SetStateAction<boolean>>;
  getUserByIdData: GetUserByIdInterface;
}) {
  const router = useRouter();

  const {
    userId,
    userRole,
  }: {
    userId?: string;
    userRole?: string;
  } = router.query;
  const [form] = Form.useForm();

  const setSelectedTimezone = useStore((state: any) => state.setSelectedTimezone);
  const courseData = useStore((state: any) => state.courseData);
  const skippedCourses = useStore((state: any) => state.skippedCourses);
  const setCourseData = useStore((state: any) => state.setCourseData);
  const setSkippedCourses = useStore((state: any) => state.setSkippedCourses);

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const { mutate: editUser, isLoading: editLoading } = useMutation(
    (data: any) => editProfile({ data }),
    {
      onSuccess: async ({ message: responseMessage }: { message: string }) => {
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });

        setQueryEnabled(true);
        await queryClient.refetchQueries(['getUser', userId]);
        await queryClient.refetchQueries(['get-all-users']);
        setCourseData([]);
        setSkippedCourses([]);
        router.push(`/view-profile?userId=${userId}&&userRole=${userRole}`);
      },
      onError: (err: { response: { data: { message: string } } }) => {
        const errorMessage = err?.response?.data?.message || 'An error occurred';
        const formattedErrorMessage = errorMessage.replace(/<br>/g, '\n');
        message.error({
          content: formattedErrorMessage,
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

  const onFinish = (value: EditUserInterface) => {
    if (getMe.role === 'ADMIN' && value.role === 'ADMIN') {
      setSelectedTimezone(value?.timezone.split('-')[0]);
    }

    // 🔎 Validate courses for students
    // if (value?.role === 'STUDENT' && courseData?.length === 0) {
    //   message.error({
    //     content: 'Please assign at least one course for the student!',
    //     style: { marginTop: '55px' },
    //   });
    //   return;
    // }

    const hiringDate = value?.hiringDate && new Date(value?.hiringDate);
    const hiringDateISO = value?.hiringDate && dayjs(hiringDate).toISOString();
    const timezone = value?.timezone;
    // eslint-disable-next-line max-len
    const teacherIds = value?.teacher?.map((teacher: any) => (teacher?.value ? teacher?.value : teacher));
    const courseIds = value?.course?.map((course: any) => (course?.value ? course?.value : course));
    const demoCourseIds = value?.demoCourse?.map((dc: any) => (dc?.value ? dc?.value : dc));

    let EditUser = {};
    if (getMe?.role !== 'AGENT') {
      EditUser = {
        firstName: value?.firstName,
        lastName: value?.lastName,
        isFeatured: value?.isFeatured ? 'true' : 'false',
        ...(getUserByIdData ? { username: getUserByIdData?.user?.username } : {}),
        fatherName: value?.fatherName ? value?.fatherName : '',
        age: value?.age,
        gender: value?.gender ? value?.gender : '',
        dateOfBirth: value?.dateOfBirth,
        qualification: value?.qualification ? value?.qualification : '',
        price: value?.price,
        alternateEmail: value?.alternateEmail ? value?.alternateEmail : '',
        currency: value?.currency ? value?.currency : '',
        guardianName: value?.guardianName ? value?.guardianName : '',
        zoomPassword: value?.zoomPassword ? value?.zoomPassword : '',
        additionalNotes: value?.additionalNotes ? value?.additionalNotes : '',
        email: value?.email ? value?.email : '',
        zoomId: value?.zoomId ? value?.zoomId : '',
        phone: value?.phone,
        ...(timezone ? { timezone } : {}),
        alternatePhone: value?.alternatePhone ? value?.alternatePhone : '',
        ...(hiringDateISO ? { hiringDate: hiringDateISO } : {}),
        ...(value?.skills ? { skills: value?.skills } : {}),
        ...(value?.teacher ? { teacherId: teacherIds } : {}),
        ...(value?.shiftTimeStart && value?.shiftTimeStart
          ? {
              shiftTimeStart: converHourtToMinutes(
                convertTimezoneNew(
                  dayjs(value?.shiftTimeStart)?.format('HH:mm'),
                  'UTC',
                  value?.timezone.split('-')[0],
                ),
              ),
            }
          : {}),
        ...(value?.shiftTimeEnd && value?.shiftTimeEnd
          ? {
              shiftTimeEnd: converHourtToMinutes(
                convertTimezoneNew(
                  dayjs(value?.shiftTimeEnd)?.format('HH:mm'),
                  'UTC',
                  value?.timezone.split('-')[0],
                ),
              ),
            }
          : {}),
        ...(value?.country ? { country: value?.country } : {}),
        ...(value?.startTime && value?.startTime
          ? {
              availableTimeStart: converHourtToMinutes(
                convertTimezoneNew(
                  dayjs(value?.startTime)?.format('HH:mm'),
                  'UTC',
                  value?.timezone.split('-')[0],
                ),
              ),
            }
          : {}),
        ...(value?.endTime && value?.endTime
          ? {
              availableTimeEnd: converHourtToMinutes(
                convertTimezoneNew(
                  dayjs(value?.endTime)?.format('HH:mm'),
                  'UTC',
                  value?.timezone.split('-')[0],
                ),
              ),
            }
          : {}),
        accountTitle: value?.accountTitle ? value?.accountTitle : '',
        bankName: value?.bankName ? value?.bankName : '',
        iban: value?.iban ? value?.iban : '',
        ...(value?.schedulerId ? { schedulerId: value?.schedulerId } : {}),
        ...(value?.scheduler ? { scheduler: value?.scheduler } : {}),
        ...(value?.mainSchedulerId ? { mainSchedulerId: value?.mainSchedulerId } : {}),
        ...(value?.salary ? { salary: value?.salary } : {}),
        ...(value?.wageRates ? { wageRate: value?.wageRates } : {}),
        ...(value?.payType ? { payType: value?.payType } : {}),
        ...(value?.course ? { courseIds } : {}),
        ...(value?.bio && { bio: value.bio }),
        ...(value?.aboutMe && { aboutMe: value.aboutMe }),
        ...(value?.experience != null && { experience: String(value.experience) }),
        ...(value?.languages?.length && {
          languages: value.languages,
        }),
        ...(value?.subjects?.length && {
          subjects: value.subjects,
        }),
        ...(value?.demoCourse
          ? {
              demoCourseIds,
            }
          : {}),
        ...(value?.mushaf ? { mushafId: value?.mushaf } : {}),
        ...(!getUserByIdData.user?.Student?.ReferredStudent?.id && value?.referedStudentId
          ? {
              referedStudentId: value?.referedStudentId,
            }
          : {}),
      };
    } else {
      EditUser = {
        ...(value?.teacher ? { teacherId: teacherIds } : {}),
        email: value?.email ? value?.email : '',
        zoomPassword: value?.zoomPassword ? value?.zoomPassword : '',
        ...(getUserByIdData ? { username: getUserByIdData?.user?.username } : {}),
      };
    }

    // ✅ Attach assignedCourses for student update
    if (value?.role === 'STUDENT' && courseData?.length > 0) {
      EditUser = {
        ...EditUser,
        assignedCourses: courseData?.map((course: any) => ({
          ...(course?.courseId && { courseId: course?.courseId }),
          ...(course?.demoCourseId && { demoCourseId: course?.demoCourseId }),
          ...(course?.mushafId && { mushafId: course?.mushafId }),
          teacherId: course?.teacherId,
        })),
        skippedCourses,
      };
    }

    if (value?.role === 'STUDENT') {
      editUser(EditUser);
    } else if (
      (value?.startTime && value?.endTime)
      || (value?.shiftTimeStart && value?.shiftTimeEnd)
    ) {
      const startTime1 = dayjs(value?.endTime || value?.shiftTimeEnd).format('HH:mm A');
      const startTime2 = dayjs(value?.startTime || value?.shiftTimeStart).format('HH:mm A');
      if (startTime1 === startTime2) {
        message.error('End time must be different from start time');
      } else {
        editUser(EditUser);
      }
    }
  };

  return (
    <Form
      form={form}
      disabled={editLoading}
      onFinish={onFinish}
      ref={formRef}
      layout="vertical"
      className="w-full max-w-[800px]"
      autoComplete="new-password"
    >
      <div
        className={`w-full ${
          getUserByIdData.user.role === 'ADMIN' ? 'pt-[30px] tablet:pt-0' : ''
        } `}
      >
        <BasicInformationUserFrom
          emailDisabled={getMe?.role !== 'ADMIN' && getMe?.role !== 'AGENT'}
          initialValues={getUserByIdData?.user}
        />
      </div>

      {getUserByIdData && (
        <div className="flex justify-center items-center w-full flex-col">
          {getUserByIdData?.user && (
            <>
              {getUserByIdData.user.role === 'AGENT' && (
                <AgentForm initialValues={getUserByIdData.user} disabled={false} form={form} />
              )}
              {getUserByIdData.user.role === 'STUDENT' && (
                <StudentForm initialValues={getUserByIdData.user} disabled={false} form={form} />
              )}
              {getUserByIdData.user.role === 'HR' && (
                <HRForm initialValues={getUserByIdData.user} disabled={false} form={form} />
              )}
              {getUserByIdData.user.role === 'TEACHER' && (
                <TeacherForm initialValues={getUserByIdData.user} disabled={false} form={form} />
              )}
              {getUserByIdData.user.role === 'SCHEDULER' && (
                <SchedularForm initialValues={getUserByIdData.user} disabled={false} form={form} />
              )}
              {getUserByIdData.user.role === 'MAIN_SCHEDULER' && (
                <MainSchedularForm
                  initialValues={getUserByIdData.user}
                  disabled={false}
                  form={form}
                />
              )}
              {(getUserByIdData.user.role === 'ADMIN'
                || getUserByIdData?.user?.role === 'LMS_MANAGER') && (
                <AdminForm
                  initialValues={
                    getUserByIdData.user.role === 'ADMIN'
                      ? getUserByIdData?.user?.Admin
                      : getUserByIdData.user.LmsManager
                  }
                  disabled={false}
                  form={form}
                />
              )}
              {!getUserByIdData.user.role && (
                <AgentForm initialValues={getUserByIdData.user} disabled={false} form={form} />
              )}
              <div className="flex justify-end w-full gap-x-[20px]">
                <div className="flex justify-end w-full gap-x-[20px]">
                  {getUserByIdData.user.Scheduler
                  || getUserByIdData.user.Agent
                  || getUserByIdData.user.Hr
                  || getUserByIdData.user.Student
                  || getUserByIdData.user.Teacher
                  || getUserByIdData.user.MainScheduler
                  || getUserByIdData.user.LmsManager
                  || getUserByIdData.user.Admin ? (
                    // eslint-disable-next-line react/jsx-indent
                    <div className="flex justify-end items-center w-full">
                      <Button
                        htmlType="submit"
                        className="flex justify-center mt-3 items-center  text-[18px] font-[500] !text-white border-hidden hover:!text-white bg-primary_color py-[20px] mb-[20px] rounded-[21px] px-[20px] hover:!bg-primary_color"
                      >
                        Save
                      </Button>
                    </div>
                  ) : (
                    <div className="flex justify-end items-center w-full ">
                      <Button
                        onClick={() => router.push(
                            `/create-account?userId=${userId}&&userName=${
                              getUserByIdData?.user?.username
                            }&&userRole=${getUserByIdData.user.role}&&step=${1}`,
                          )}
                        htmlType="submit"
                        className="flex justify-center items-center mt-3 text-[18px] font-[500] !text-white border-hidden  mb-[20px] hover:!text-white  bg-primary_color py-[20px] rounded-[21px] px-[20px] hover:!bg-primary_color "
                      >
                        Add Profile
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </Form>
  );
}

export default EditUserInformation;
