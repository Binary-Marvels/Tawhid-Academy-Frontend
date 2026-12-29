/* eslint-disable @typescript-eslint/no-unused-expressions */
import React, { useEffect } from 'react';
import {
 Form, Row, Col, message,
} from 'antd';
import { useRouter } from 'next/router';
import { useMutation } from 'react-query';
import { FormInstance } from 'antd/lib';
import dayjs from 'dayjs';
import { RegisterAdditional } from '../../../services/auth';
import UploadOtherDoc from '../../Shared/UploadOtherDoc/UploadOtherDoc';
import CreateMainSchedularForm from '../../Shared/Forms/CreateForm/CreateMainSchedularForm/CreateMainSchedularForm';
import { FormDataFields } from './AdditionalInformationMainSchedular.interface';
import { useFileListDocStore, useStore } from '../../../store/store';
import {
  converHourtToMinutes,
  convertTimezoneNew,
} from '../../../utils/timezone.utils';
import { AdditionalInformationAdminProps } from '../AdditionalInformationAdmin/AdditionalInformationAdmin.interface';

function AdditionalInformationMainSchedular({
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

  const { fileListDoc, setFileListDoc } = useFileListDocStore();
  const formRef = React.useRef<FormInstance>(null);
  const [form] = Form.useForm();
  const values = Form.useWatch([], form);

  const { mutate, isLoading } = useMutation(
    (data: any) => RegisterAdditional({
        userName,
        data,
      }),
    {
      onSuccess: ({ message: responseMessage }: { message: string }) => {
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
        router.push(`/view-profile?userId=${userId}&&userRole=${userRole}`);
        setFileListDoc([]);
        setIsFormComplete(false);
      },
      onError: (err: { response: { data: { message: string } } }) => {
        const errorMessage = err?.response?.data?.message || 'An error occurred';
        message.error({
          content: errorMessage,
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
        dayjs(value?.shiftTime[0])?.format('HH:mm'),
        'UTC',
        value?.timezone.split('-')[0],
      ),
    );
    const endTime = converHourtToMinutes(
      convertTimezoneNew(
        dayjs(value?.shiftTime[1])?.format('HH:mm'),
        'UTC',
        value?.timezone.split('-')[0],
      ),
    );

    formData.append('shiftTimeStart', startTime.toString());
    formData.append('shiftTimeEnd', endTime.toString());
    formData.append('firstName', value?.firstName);
    formData.append('lastName', value?.lastName);
    formData.append('fatherName', value?.fatherName);
    formData.append('age', value?.age);
    formData.append('phone', value?.phone);
    formData.append('timezone', timezone);
    formData.append('alternatePhone', value?.alternatePhone);
    formData.append('hiringDate', dayjs(value?.hiringDate).toISOString());
    formData.append('qualification', value?.qualification);
    formData.append('salary', value?.salary);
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
        className="flex justify-center items-start pt-[60px] px-[30px] mobile:px-[10px] "
        xs={24}
        sm={24}
        md={16}
        lg={16}
        xl={16}
        xxl={16}
      >
        <div className="flex justify-center items-center w-full flex-col  pb-[20px] ">
          <div className="flex justify-start items-center w-full text-[18px] font-[500] !text-text_color mb-[20px] ">
            Additional Information Main Schedulder
          </div>
          <Form
            name="validateOnly"
            form={form}
            ref={formRef}
            className="w-full"
            onFinish={onFinish}
            disabled={isLoading}
            layout="vertical"
            autoComplete="new-password"
          >
            <CreateMainSchedularForm />
          </Form>
        </div>
      </Col>
    </Row>
  );
}

export default AdditionalInformationMainSchedular;
