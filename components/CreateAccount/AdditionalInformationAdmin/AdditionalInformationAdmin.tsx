import React, { useEffect } from 'react';
import {
 Col, Form, Row, Spin, message,
} from 'antd';
import { useRouter } from 'next/router';
import { useMutation } from 'react-query';
import { FormInstance } from 'antd/lib';
import dayjs from 'dayjs';
import { RegisterAdditional } from '../../../services/auth';
import {
  AdditionalInformationAdminProps,
  FormDataFields,
} from './AdditionalInformationAdmin.interface';
import {
  converHourtToMinutes,
  convertTimezoneNew,
} from '../../../utils/timezone.utils';
import CreateAdminForm from '../../Shared/Forms/CreateForm/CreateAdminForm/CreateAdminForm';
import { useStore } from '../../../store/store';

function AdditionalInformationAdmin({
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
  const [form] = Form.useForm();
  const values = Form.useWatch([], form);

  const { mutate, isLoading } = useMutation(
    (data: any) => RegisterAdditional({ userName, data }),
    {
      onSuccess: ({ message: successMessage }: { message: string }) => {
        message.success({
          content: successMessage,
          style: {
            marginTop: '55px',
          },
        });
        router.push(`/view-profile?userId=${userId}&&userRole=${userRole}`);
        setIsFormComplete(false);
      },
      onError: ({ response }: { response: { data: { message: string } } }) => {
        const errorMessage = response?.data?.message;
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

  useEffect(() => {
    if (formRef) {
      setFormRef(formRef);
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    formData.append('age', value?.age);
    formData.append('phone', value?.phone);
    formData.append('timezone', timezone);
    formData.append('alternatePhone', value?.alternatePhone);
    formData.append('zoomId', value?.zoomId);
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
          className="flex justify-center items-start pt-[60px] px-[30px] "
          xs={24}
          sm={24}
          md={24}
          lg={24}
          xl={24}
          xxl={24}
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
              <CreateAdminForm />
            </Form>
          </div>
        </Col>
      </Row>
    </Spin>
  );
}

export default AdditionalInformationAdmin;
