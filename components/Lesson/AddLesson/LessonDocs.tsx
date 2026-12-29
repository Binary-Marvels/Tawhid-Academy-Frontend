import { DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import {
 Button, Form, message, Skeleton, Typography, Upload,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useMutation } from 'react-query';
import dayjs from 'dayjs';
import { UploadFile } from 'antd/lib';
import { deleteFile } from '../../../services/units';
import { updateLessonDoc } from '../../../services/lesson';

const { Text } = Typography;

export default function LessonDocs({ initialValues, form, refetch }: any) {
  const [documentsFileList, setDocumentsFileList] = useState<UploadFile[]>([]);
  const { mutate: addDoc, isLoading: AddDocLoading } = useMutation(
    (data: any) => updateLessonDoc({ id: initialValues?.id, data }),
    {
      onSuccess: async ({ message: responseMessage }: { message: string }) => {
        const updatedLesson = await refetch();
        setDocumentsFileList(updatedLesson?.data?.Document);
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
      },
      onError: async (err: any) => {
        const updatedLesson = await refetch();
        setDocumentsFileList(updatedLesson?.data?.data?.Document);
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
  const { mutate: deleteDoc } = useMutation(
    (fileId: number) => deleteFile({ fileId }),
    {
      onSuccess: ({ message: responseMessage }: { message: string }) => {
        // setQueryEnabled(true);
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
        refetch();
      },
      onError: async (err: any) => {
        const updatedLesson = await refetch();
        setDocumentsFileList(updatedLesson?.data?.data?.Document);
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
  const handleDocumentsUpload = (info: {
    file: UploadFile;
    fileList: UploadFile[];
  }) => {
    setDocumentsFileList(info?.fileList);
    form.setFieldsValue({ documents: info?.fileList });
    // ✅ Trigger API if initialValues exist (i.e. we're updating an existing lesson)
    if (initialValues && info?.file) {
      const formData = new FormData();
      formData.append('document', info?.file as any); // adjust key based on your backend requirement

      addDoc(formData);
    }
  };
  const removeDocumentFile = (uid: string) => {
    const updatedList = documentsFileList?.filter((file) => file.uid !== uid);
    setDocumentsFileList(updatedList);
    form.setFieldsValue({ documents: updatedList }); // <- update form
  };
  const deleteDocumentFile = (file: any) => {
    const updatedList = documentsFileList?.filter(
      (f: any) => f?.id !== file?.id,
    );
    setDocumentsFileList(updatedList);
    deleteDoc(file?.id);
  };
  useEffect(() => {
    if (initialValues) {
      setDocumentsFileList(initialValues?.Document?.map((file: any) => file));
    }
  }, [initialValues]);
  return (
    <Form.Item name="documents" className="mt-6">
      <div>
        <div className="flex justify-between items-center mb-4 p-2 border-[1px] border-solid border-gray-200 rounded-[10px]">
          <Text strong className="text-text_color">
            Documents
          </Text>
          <Upload
            beforeUpload={() => false}
            onChange={handleDocumentsUpload}
            showUploadList={false}
            accept=".pdf,.doc,.docx"
            fileList={documentsFileList} // <- CONTROLLED
          >
            <Button
              icon={<UploadOutlined />}
              size="small"
              loading={AddDocLoading}
            >
              {AddDocLoading ? 'Uploading' : 'Upload'}
            </Button>
          </Upload>
        </div>

        {AddDocLoading ? (
          <div className="space-y-2 border-[1px] border-solid border-gray-200 rounded-[10px] p-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex justify-between items-center px-3 py-2 rounded-md bg-white"
              >
                <div className="flex flex-col pr-4">
                  <Skeleton.Input
                    size="small"
                    active
                    style={{ width: 80, marginBottom: 4 }}
                  />
                  <Skeleton.Input
                    size="default"
                    active
                    style={{ width: 200 }}
                  />
                </div>
                <Skeleton.Button shape="circle" active size="small" />
              </div>
            ))}
          </div>
        ) : (
          documentsFileList?.length > 0 && (
            <div className="space-y-2 border-[1px] border-solid border-gray-200 rounded-[10px]">
              {documentsFileList?.map((file: any) => (
                <div
                  key={file?.uid}
                  className="flex justify-between items-center px-3 py-2 rounded-md bg-white"
                >
                  <div>
                    {initialValues ? (
                      <Text type="secondary" className="text-xs">
                        {dayjs(file?.createdAt).format('YYYY-MM-DD')}
                      </Text>
                    ) : (
                      <Text type="secondary" className="text-xs">
                        {new Date().toISOString().split('T')[0]}
                      </Text>
                    )}
                    <br />
                    {initialValues ? (
                      <Text className="text-sm">{file?.url}</Text>
                    ) : (
                      <Text className="text-sm">{file?.name}</Text>
                    )}
                  </div>
                  {initialValues ? (
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => deleteDocumentFile(file)}
                    />
                  ) : (
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => removeDocumentFile(file?.uid)}
                    />
                  )}
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </Form.Item>
  );
}
