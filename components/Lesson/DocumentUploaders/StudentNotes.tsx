import {
  Button, Form, Image, message, Upload,
} from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { DeleteFilled } from '@ant-design/icons';
import { deleteFile } from '../../../services/units';
import UploadOtherDoc from '../../Shared/UploadOtherDoc/UploadOtherDoc';
import { updateLessonDoc } from '../../../services/lesson';

function StudentNotes({
  refetch,
  initialValues,
  uploadedStudentNotes,
  setUploadedStudentNotes,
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
    (data: any) => updateLessonDoc({ id: initialValues?.id, data }),
    {
      onSuccess: (res) => {
        refetch();
        message.success({
          content: res?.data?.message,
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

  const onStudentNotesChange = (value: any) => {
    form.setFieldsValue({ studentNotes: value?.fileList });
    setUploadedStudentNotes(
      value?.fileList?.map((item: any) => item.originFileObj),
    );
  };

  const removeDocument = (index: number) => {
    const newFiles = uploadedStudentNotes?.filter(
      (_: any, i: any) => i !== index,
    );
    setUploadedStudentNotes(newFiles);
  };

  // eslint-disable-next-line max-len
  const getUploadStudentNotesList = (): any => uploadedStudentNotes?.map((file: any, index: any) => ({
    uid: String(index), // Generate a unique uid
    name: file.name,
    status: 'done',
    originFileObj: file, // Keep reference to the original file
  }));

  return (
    <div className="w-full h-full">
      <Form.Item
        label="Student Notes:"
        name="studentNotes"
        className="w-full input h-full"
      >
        {initialValues ? (
          <div className="flex justify-center items-center flex-col w-full">
            <div className="flex justify-center items-center flex-col w-full gap-y-[20px]  ">
              <UploadOtherDoc
                title="studentNotes"
                name="Student Notes"
                AddDocLoading={AddDocLoading}
                removeFileArrayDelete={removeFileArrayDelete}
                addDoc={addDoc}
                mutate
              />
            </div>
            <ul className="w-full max-w-[300px] text-left">
              {initialValues?.StudentNotes?.map((file: any) => (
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
          <div className="flex justify-center items-center flex-col gap-y-[20px] w-full imgUpload">
            <div className="flex justify-center items-center w-full max-w-[300px] h-[300px]  bg-[#c3cad927] rounded-[8px] py-[20px] px-[8px] imgUpload ">
              <Upload
                multiple
                onChange={onStudentNotesChange}
                fileList={getUploadStudentNotesList()}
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
              {uploadedStudentNotes?.map((file: any, index: number) => (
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
        )}
      </Form.Item>
    </div>
  );
}

export default StudentNotes;
