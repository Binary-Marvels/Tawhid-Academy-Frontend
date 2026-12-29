import React, { useEffect, useState } from 'react';
import {
 Col, Form, Row, Spin, message,
} from 'antd';
import { useMutation } from 'react-query';
import { useRouter } from 'next/router';
import { FormInstance } from 'antd/lib';
import { RegisterBasic } from '../../../services/auth';
import UploadPhoto from '../../Shared/UploadPhoto/UploadPhoto';

import {
  FileInterface,
  OriginFileObj,
} from '../../Shared/FileInterface/File.interface';
import { useStore } from '../../../store/store';

interface FormValues {
  email: string;
  username: string;
  confirmPassword: string;
  role: string;
  file: OriginFileObj;
}

function CreateUserForm({
  setCurrent,
  current,
  setFormRef,
}: {
  setCurrent: (value: number) => void;
  current: number;
  setFormRef: (value: any) => void;
}) {
  const router = useRouter();
  const setIsFormCompleteBasicInfo = useStore((state:any) => state.setIsFormCompleteBasicInfo);
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [userName, setUserName] = useState<string>();
  const formRef = React.useRef<FormInstance>(null);
  const [form] = Form.useForm();
  const values = Form.useWatch([], form);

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
        setIsFormCompleteBasicInfo(true);
      },
      () => {
        setIsFormCompleteBasicInfo(false);
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  const { mutate, isLoading } = useMutation(
    (data: any) => RegisterBasic(data),
    {
      onSuccess: (res) => {
        message.success({
          content: res.message,
          style: {
            marginTop: '55px',
          },
        });
        router.push(
          `/create-account?userId=${res?.user.id}&userRole=${
            res?.user?.role
          }&userName=${userName}&step=${1}`,
        );
        setIsFormCompleteBasicInfo(false);
        setCurrent(current + 1);
      },
      onError: (err: any) => {
        message.error({
          content: err?.response?.data?.message,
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

  // eslint-disable-next-line @typescript-eslint/no-shadow
  const onFinish = (values: FormValues) => {
    setUserName(values?.username);
    const file: any = fileList[0] && fileList[0].originFileObj;
    const formData = new FormData();
    if (values?.email) {
      formData.append('email', values?.email);
    }
    formData.append('username', values?.username);
    formData.append('password', values?.confirmPassword);
    formData.append('role', values?.role);
    formData.append('file', file);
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
          className="flex justify-center items-start pt-[60px] tablet:!border-none  pb-[50px]  "
          xs={24}
          sm={24}
          md={8}
          lg={8}
          xl={8}
          xxl={8}
          style={{ borderRight: '2px solid #C3CAD9' }}
        >
          <div className="flex justify-center items-center flex-col w-full px-[30px] gap-y-[20px]">
            <div className="flex justify-center items-center flex-col gap-y-[20px] w-full">
              <UploadPhoto
                uploadButtonMutate={false}
                fileList={fileList}
                setFileList={setFileList}
                aspect={1}
              />
            </div>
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
          <div className="flex justify-center items-center w-full flex-col  ">
            <div className="flex justify-start items-center w-full text-[18px] font-[500] !text-text_color mb-[20px] ">
              Basic information
            </div>
            <Form
              name="validateOnly"
              form={form}
              onFinish={onFinish}
              disabled={isLoading}
              layout="vertical"
              className="w-full"
              ref={formRef}
              autoComplete="new-password"
            >
              {/* <CreateBasicInformationUserFrom
                isLoading={isLoading}
                formRef={formRef}
              /> */}
            </Form>
          </div>
        </Col>
      </Row>
    </Spin>
  );
}
export default CreateUserForm;
