import {
 Button, Form, Image, message, Spin, Upload,
} from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { DeleteFilled } from '@ant-design/icons';
import { updateLessonDoc } from '../../../services/lesson';
import { deleteFile } from '../../../services/units';
import UploadOtherDoc from '../../Shared/UploadOtherDoc/UploadOtherDoc';

function LessonVideo({
 refetch, initialValues, video, setVideo,
}: any) {
  const [form] = Form.useForm();

  const { mutate: deleteDoc } = useMutation(
    (fileId: number) => deleteFile({ fileId }),
    {
      onSuccess: ({ message: responseMessage }: { message: string }) => {
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
        refetch();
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

  const { mutate: addDoc, isLoading: AddDocLoading } = useMutation(
    (data: any) => updateLessonDoc({ id: initialValues?.id, data }),
    {
      onSuccess: (res) => {
        refetch();
        message.success({
          content: res?.message,
          style: {
            marginTop: '55px',
          },
        });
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

  const removeFileArrayDelete = (fileId: number) => {
    deleteDoc(fileId);
  };

  const onVideoChange = (value: any) => {
    if (value.file.status === 'removed') {
      setVideo(null);
      return;
    }

    form.setFieldsValue({ LessonVideo: value?.fileList });
    setVideo(value);
  };

  return (
    <div className="w-full h-full">
      <Form.Item
        label="Lesson Video:"
        name="lessonVideo"
        rules={[
          {
            required: false,
            message: 'Upload your lesson video!',
          },
        ]}
        className="w-full input h-full"
      >
        {initialValues ? (
          <div className="flex justify-center items-center flex-col w-full">
            <Spin spinning={AddDocLoading}>
              <div className="flex justify-center items-center flex-col w-full gap-y-[20px]  ">
                <UploadOtherDoc
                  title="lessonVideo"
                  name="Upload Video"
                  video
                  AddDocLoading={AddDocLoading}
                  removeFileArrayDelete={removeFileArrayDelete}
                  addDoc={addDoc}
                  mutate
                />
              </div>
            </Spin>
            {initialValues?.LessonVideo && (
              <ul className="w-full max-w-[300px] text-left">
                <li className="flex justify-between items-center border-b border-gray-300 py-1">
                  <span className="max-w-[250px] truncate">
                    {initialValues?.LessonVideo?.url}
                  </span>
                  <Button
                    onClick={() => removeFileArrayDelete(initialValues?.LessonVideo?.id)}
                    className="!border-none"
                    icon={<DeleteFilled className="!text-text_color" />}
                  />
                </li>
              </ul>
            )}
          </div>
        ) : (
          <div className="flex justify-center items-center flex-col gap-y-[20px] w-full imgUpload">
            <div className="flex justify-center items-center w-full max-w-[300px] h-[300px]  bg-[#c3cad927] rounded-[8px] py-[20px] px-[8px] imgUpload ">
              <Upload
                accept="video/*"
                multiple={false}
                // showUploadList={false}
                listType="picture-card"
                onChange={onVideoChange}
                onRemove={() => {
                  setVideo(null);
                }}
                className="flex justify-center items-center w-full h-full rounded-[10px]"
              >
                {!video && (
                  <div className="flex justify-center items-cente w-[40px] ">
                    <Image
                      src="/assets/icons/download.svg"
                      alt="img"
                      preview={false}
                      width="100%"
                      height="100%"
                    />
                  </div>
                )}
              </Upload>
            </div>
          </div>
        )}
      </Form.Item>
    </div>
  );
}

export default LessonVideo;
