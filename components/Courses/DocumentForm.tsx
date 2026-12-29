import { DeleteFilled } from '@ant-design/icons';
import {
  Button, Col, Form, Image, message, Upload,
} from 'antd';
import React from 'react';
import { useMutation } from "react-query";
import LmsImageUploader from '../Shared/LmsImageUploader/LmsImageUploader';
import UploadOtherDoc from "../Shared/UploadOtherDoc/UploadOtherDoc";
import { deleteFile } from "../../services/units";
import { updateCourseDocs } from "../../services/courses";

function DocumentForm({
  setIllustration,
  illustration,
  uploadedFiles,
  setUploadedFiles,
  illustrationId,
  isUpdate = false,
  initialValues,
  refetch,
}: any) {
  const [form] = Form.useForm();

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
    (data: any) => updateCourseDocs({ courseId: initialValues?.id, data }),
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

  const onDocumentChange = (value: any) => {
    form.setFieldsValue({ document: value?.fileList });
    setUploadedFiles(value?.fileList?.map((item: any) => item.originFileObj));
  };

  const removeDocument = (index: number) => {
    const newFiles = uploadedFiles?.filter((_: any, i: any) => i !== index);
    setUploadedFiles(newFiles);
  };

  const getUploadFileList = (): any => uploadedFiles?.map((file: any, index: any) => ({
    uid: String(index),
    name: file?.name,
    status: 'done',
    originFileObj: file,
  }));

  return (
    <Col
      xs={24}
      sm={24}
      md={8}
      lg={8}
      xl={8}
      xxl={8}
      className="flex justify-center items-start flex-col w-full gap-y-[60px] py-[20px] h-full px-[12px] tablet:!border-none "
      style={{
        borderRight: '2px solid #C3CAD9',
      }}
    >
      <LmsImageUploader
        setIllustration={setIllustration}
        illustration={illustration}
        isUpdate={isUpdate}
        refetch={refetch}
        illustrationId={illustrationId}
        aspectRatio={4 / 1}
      />

      {initialValues ? (
        <div className="flex justify-center items-center flex-col w-full">
          <div className="flex justify-center items-center flex-col w-full gap-y-[20px]  ">
            <UploadOtherDoc
              title="document"
              AddDocLoading={AddDocLoading}
              removeFileArrayDelete={removeFileArrayDelete}
              addDoc={addDoc}
              mutate
            />
          </div>
          <ul className="w-full max-w-[300px] text-left">
            {initialValues?.Document?.map((file: any) => (
              <li
                key={file?.id}
                className="flex justify-between items-center border-b border-gray-300 py-1"
              >
                <span className="max-w-[250px] truncate">{file?.url}</span>
                <Button
                  onClick={() => removeFileArrayDelete(file?.id)}
                  className="!border-none"
                  icon={<DeleteFilled className="!text-text_color" />}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <Form.Item
          label="Document:"
          name="document"
          className="w-full input h-full"
        >
          <div className="flex justify-center items-center flex-col gap-y-[20px] w-full imgUpload">
            <div className="flex justify-center items-center w-full max-w-[300px] h-[300px]  bg-[#c3cad927] rounded-[8px] py-[20px] px-[8px] imgUpload ">
              <Upload
                multiple
                onChange={onDocumentChange}
                fileList={getUploadFileList()}
                showUploadList={false}
                className="lesson-upload relative flex justify-center items-center w-full h-full rounded-[10px]"
              >
                <div className="!w-full !h-full flex justify-center items-center cursor-pointer">
                  <div className="h-[40px] w-[40px] ">
                    <Image
                      src="/assets/icons/download.svg"
                      alt="img"
                      preview={false}
                      width="100%"
                      height="100%"
                    />
                  </div>
                </div>
              </Upload>
            </div>
            <ul className="w-full max-w-[300px] text-left">
              {uploadedFiles?.map((file: any, index: number) => (
                <li
                  key={file?.uid}
                  className="flex justify-between items-center border-b border-gray-300 py-1"
                >
                  <span className="max-w-[250px] truncate">{file?.name}</span>
                  <Button
                    onClick={() => removeDocument(index)}
                    className="!border-none"
                    icon={<DeleteFilled className="!text-text_color" />}
                  />
                </li>
              ))}
            </ul>
          </div>
        </Form.Item>
      )}
    </Col>
  );
}

export default DocumentForm;
