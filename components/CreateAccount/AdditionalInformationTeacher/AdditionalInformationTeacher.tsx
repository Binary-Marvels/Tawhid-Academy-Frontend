import React, { useEffect } from 'react';
import {
 Col, Form, Row, Spin, message,
} from 'antd';
import { useRouter } from 'next/router';
import { useMutation } from 'react-query';
import { FormInstance } from 'antd/lib';
import dayjs from 'dayjs';
import { AxiosError } from 'axios';
import { RegisterAdditional } from '../../../services/auth';
import { FormDataFields } from './AdditionalInformationTeacher.interface';
import UploadOtherDoc from '../../Shared/UploadOtherDoc/UploadOtherDoc';
import {
  converHourtToMinutes,
  convertTimezoneNew,
} from '../../../utils/timezone.utils';
import { useFileListDocStore, useStore } from '../../../store/store';
import { AdditionalInformationAdminProps } from '../AdditionalInformationAdmin/AdditionalInformationAdmin.interface';
import CreateTeacherForm from '../../Shared/Forms/CreateForm/CreateTeacherForm/CreateTearcherForm';
import { ErrorResponse } from '../../Users/UserTable.interface';

function AdditionalInformationTeacher({
  setFormRef,
}: AdditionalInformationAdminProps) {
  const router = useRouter();
  const {
    userId,
    userRole,
    userName,
  }: {
    userId?: string;
    userName?: string;
    userRole?: string;
  } = router.query;

  const setIsFormComplete = useStore((state:any) => state.setIsFormComplete);

  const formRef = React.useRef<FormInstance>(null);
  const { fileListDoc, setFileListDoc } = useFileListDocStore();
  const [form] = Form.useForm();
  const values = Form.useWatch([], form);

  const { mutate, isLoading } = useMutation(
    (data: any) => RegisterAdditional({ userName, data }),
    {
      onSuccess: ({ message: responseMessage }: { message: string }) => {
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
        setFileListDoc([]);
        setIsFormComplete(false);
        router.push(`/view-profile?userId=${userId}&&userRole=${userRole}`);
      },
        onError: (err: AxiosError<ErrorResponse>) => {
        message.error({
          content: err?.response?.data?.message,
        });
      },
    },
  );

  useEffect(() => {
    if (formRef) {
      setFormRef(formRef);
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formRef]);

  useEffect(() => {
    form.validateFields({ validateOnly: true }).then(
      () => {
        setIsFormComplete(true);
      },
      () => {
        setIsFormComplete(false);
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  const onFinish = (value: FormDataFields) => {
    const formData = new FormData();
    const timezone = value?.timezone;

    const startTime = converHourtToMinutes(
      convertTimezoneNew(
        dayjs(value?.availableTime[0])?.format('HH:mm'),
        'UTC',
        value?.timezone.split('-')[0],
      ),
    );
    const endTime = converHourtToMinutes(
      convertTimezoneNew(
        dayjs(value?.availableTime[1])?.format('HH:mm'),
        'UTC',
        value?.timezone.split('-')[0],
      ),
    );

    formData.append('firstName', value?.firstName);
    formData.append('lastName', value?.lastName);
    formData.append('fatherName', value?.fatherName);
    formData.append('phone', value?.phone);
    formData.append('timezone', timezone);
    formData.append('alternatePhone', value?.alternatePhone);
    formData.append('qualification', value?.qualification);
    formData.append('age', value?.age);
    formData.append('hiringDate', dayjs(value?.hiringDate).toISOString());
    formData.append('availableTimeStart', startTime.toString());
    formData.append('availableTimeEnd', endTime.toString());
    formData.append('schedulerId', value?.schedular);
    if (Array.isArray(value?.course)) {
      value?.course.forEach((courseId: any) => {
        formData.append('courseIds', courseId);
      });
    }
    formData.append('wageRate', value?.wageRates);
    formData.append('zoomId', value?.zoomId);
    formData.append('additionalNotes', value?.additionalNotes);
    fileListDoc?.forEach((file: any) => {
      formData.append('file', file);
    });
    value?.skills?.forEach((skill: any) => {
      formData.append('skills', skill);
    });

    mutate(formData);
  };

  return (
    <Spin
      spinning={isLoading}
      className="flex justify-center items-center w-full h-full"
    >
      <Row
        className="bg-white mb-[20px] "
        style={{
          borderBottomRightRadius: '21px',
          borderBottomLeftRadius: '21px',
        }}
      >
        <Col
          className="flex justify-center items-start pt-[60px] pb-[50px]  "
          xs={24}
          sm={24}
          md={8}
          lg={8}
          xl={8}
          xxl={8}
          style={{ borderRight: '2px solid #C3CAD9 ' }}
        >
          <div className="flex justify-center items-center flex-col w-full px-[30px] gap-y-[20px]">
            <div className="flex justify-start items-center w-full text-[18px] font-[500] !text-text_color mb-[20px] ">
              {userRole?.replaceAll('_', ' ')}
            </div>
            <UploadOtherDoc title="file" AddDocLoading={false} mutate={false} />
          </div>
        </Col>
        <Col
          className="flex justify-center items-start pt-[60px] px-[30px] "
          xs={24}
          sm={24}
          md={16}
          lg={16}
          xl={16}
          xxl={16}
        >
          <div className="flex justify-center items-center w-full flex-col  pb-[20px] ">
            <Form
              name="validateOnly"
              form={form}
              ref={formRef}
              onFinish={onFinish}
              disabled={isLoading}
              layout="vertical"
              className="flex justify-center w-full items-center"
              autoComplete="new-password"
            >
              <CreateTeacherForm />
            </Form>
          </div>
        </Col>
      </Row>
    </Spin>
  );
}

export default AdditionalInformationTeacher;
