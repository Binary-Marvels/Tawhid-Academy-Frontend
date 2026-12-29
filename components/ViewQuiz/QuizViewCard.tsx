/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { DeleteFilled, EditFilled } from '@ant-design/icons';
import {
 Button, Form, Image, Input, message, Popconfirm, Select, Upload,
} from 'antd';
import React, { useState, useEffect } from 'react';
import { useMutation } from 'react-query';
import EditableOptions from './EditableOptions';
import { deleteQuizQuestion, editQuizQuestion } from '../../services/quiz';
import EditableImageOptions from './EditableImageOptions';

function QuizViewCard({ ques, index: indx, refetch }: any) {
  const [form] = Form.useForm();
  const getData: any = localStorage.getItem('toheeda-academy');
  const getMe = JSON.parse(getData);
  const [edit, setEdit] = useState<boolean>(false);
  const type = ques?.Options?.some((option: any) => option?.Image) ? 'Images' : ques?.type;
  // const [type, setType] = useState<string>(
  //   ques?.Options?.some((option: any) => option?.Image) ? 'Images' : ques?.type,
  // );
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(
    ques?.Image?.url ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${ques?.Image?.url}` : null,
  );
  const [uploadedImageFile, setUploadedImageFile] = useState<File | null>(null);
  const [options, setOptions] = useState<
    { title: string; isCorrect: boolean; id?: string; Image?: any }[]
  >([]);

  useEffect(() => {
    if (ques?.Options) {
      setOptions(
        ques.Options.map((opt: any) => ({
          title: opt?.title || '',
          isCorrect: opt?.isCorrect || false,
          id: opt?.id,
          Image: opt?.Image,
        })),
      );
    }
  }, [ques]);

  const { mutate, isLoading } = useMutation(editQuizQuestion, {
    onSuccess: (res: any) => {
      message.success(res?.message);
      setEdit(false);
      refetch();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  const { mutate: deleteQuestion, isLoading: deleteLoading } = useMutation(
    () => deleteQuizQuestion({ id: ques?.id }),
    {
      onSuccess: (res: any) => {
        message.success(res?.message);
        refetch();
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  // Processes the raw selected image file directly
  const handleImageSelection = (file: File) => {
    if (!file || !(file instanceof Blob)) {
      return;
    }
    setUploadedImageFile(file);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e: any) => {
      setUploadedImageUrl(e.target?.result);
    };
  };

  const onFinish = (values: any) => {
    const formData = new FormData();
    formData.append('questionTitle', values?.quizTitle);
    formData.append('marks', values?.quizMarks);
    formData.append('questionType', type === 'Images' ? 'MCQ' : type);
    if (uploadedImageFile) {
      formData.append('questionImage', uploadedImageFile);
    }
    if (type === 'MCQ') {
      const numberToWord = (num: number) => {
        const words = ['One', 'Two', 'Three'];
        return words[num - 1] || num; // Fallback to number if out of range
      };

      let optionIndex = 0; // Track index for incorrect options

      options?.forEach((option: { title: string; isCorrect: boolean }, index: any) => {
        if (option.isCorrect) {
          formData.append('correctOption', option?.title);
          formData.append('correctOptionSeq', index + 1);
        } else if (optionIndex < 3) {
          // Only store up to 3 incorrect options
          formData.append(`option${numberToWord(optionIndex + 1)}`, option.title);
          formData.append(`option${numberToWord(optionIndex + 1)}Seq`, index + 1);
          optionIndex += 1;
        }
      });
    }
    if (type === 'Images') {
      const numberToWord = (num: number) => {
        const words = ['One', 'Two', 'Three'];
        return words[num - 1] || num; // Fallback to number if out of range
      };

      let optionIndex = 0; // Track index for incorrect options
      options?.forEach((option: any, index: any) => {
        if (option.isCorrect) {
          if (option?.Image?.id) {
            formData.append('correctOptionImgId', option?.id);
          } else if (option?.Image?.file) {
            formData.append('correctOptionImg', option?.Image?.file);
          }
          formData.append('correctOptionSeq', index + 1);
        } else if (optionIndex < 3) {
          // Only store up to 3 incorrect options
          if (option?.Image?.id) {
            formData.append(`option${numberToWord(optionIndex + 1)}ImgId`, option?.id);
          } else if (option?.Image?.file) {
            formData.append(`option${numberToWord(optionIndex + 1)}Img`, option?.Image?.file);
          }
          formData.append(`option${numberToWord(optionIndex + 1)}Seq`, index + 1);
          optionIndex += 1;
        }
      });
    }

    mutate({ id: ques?.id, data: formData });
  };

  const handleSaveClick = async () => {
    try {
      const values = await form.validateFields();
      onFinish(values);
    } catch (error) {
      message.error(`Failed to edit question!`);
    }
  };

  const handleCancelClick = () => {
    form.resetFields();
    setOptions(
      (ques?.Options || []).map((opt: any) => ({
        title: opt?.title || '',
        isCorrect: opt?.isCorrect || false,
        id: opt?.id,
        Image: opt?.Image,
      })),
    );
    setUploadedImageUrl(
      ques?.Image?.url ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${ques?.Image?.url}` : null,
    );
    setUploadedImageFile(null);
    setEdit(false);
  };

  return (
    <Form
      form={form}
      onFinish={onFinish}
      initialValues={{
        quizTitle: ques?.title,
        quizMarks: ques?.marks,
      }}
      disabled={isLoading || deleteLoading}
      className="text-text_color text-[18px] font-normal pb-6 quizForm"
    >
      {edit && (
        <div className="w-full flex justify-between">
          <div className="text-text_color_secondary">
            Question No
            {indx + 1}
          </div>
          <div className="flex flex-row gap-2">
            <Form.Item name="quizMarks" rules={[{ required: true, message: 'Please enter marks' }]}>
              <Input
                className="mobilesm:min-w-[170px] w-full max-w-[105px] !h-[38px] !rounded-[5px] !border-none text-center bg-[#F6F6F6] text-text_color_secondary text-[14px]"
                placeholder="Marks"
                type="number"
              />
            </Form.Item>
            <Select
              value={type}
              disabled
              options={[
                {
                  label: 'Muliple Choice',
                  value: 'MCQ',
                },
                {
                  label: 'Short Q’s / Answer',
                  value: 'SHORT_QUESTION',
                },
                { label: 'Images', value: 'Images' },
              ]}
              className="w-full min-w-[170px] !h-[38px] !rounded-[5px] !border-none text-center bg-[#F6F6F6] text-text_color_secondary text-[14px]"
            />
          </div>
        </div>
      )}
      <div className="flex justify-between  flex-row w-full pb-3 gap-3">
        <div className="w-full flex flex-row">
          {!edit ? (
            <div className="text-text_color_secondary">
              {indx + 1}
              {'. '}
              {ques?.title}

              {/* Added: Question Image Placement Area directly beneath the Title Text Area */}
              {uploadedImageUrl && (
                <div className="mt-2 pl-3 max-w-[50%]">
                  <Image
                    src={uploadedImageUrl}
                    alt="Question Media"
                    className="rounded-[10px] object-contain max-h-[300px] border border-solid border-[#EEEFEF]"
                    fallback="/assets/images/image-placeholder.png" // Clean fallback if the storage source encounters an error
                  />
                </div>
              )}
            </div>
          ) : (
            <Form.Item
              name="quizTitle"
              className="w-full input h-full pt-4"
              rules={[{ required: true, message: 'Please enter question' }]}
            >
              <Input.TextArea
                placeholder="Type Question..."
                className="bg-[#F6F6F6] text-text_color_secondary text-[15px] !font-[400] border-[1px] h-full max-h-[120px] overflow-auto border-solid border-[#EEEFEF] !rounded-[10px] !p-3 w-[70%]"
                autoSize={{ minRows: 4 }}
              />
              {/* <Input placeholder="Question" /> */}
            </Form.Item>
          )}
        </div>
        <div className="pr-3 flex flex-row gap-2">
          {!edit && (
            <div className="text-text_color_secondary">
              (
              {ques?.marks}
              )
            </div>
          )}
          {edit && (
            <div className="!w-full pt-3">
              {uploadedImageUrl ? (
                <div className="flex justify-center items-center border-[1px] border-solid border-gray-400 rounded-[10px] !w-full !h-[120px] relative overflow-hidden">
                  <div className="rounded-full absolute top-1 right-1 z-10 flex gap-2">
                    <div className="!w-[40px] overflow-hidden translate-x-[5px] translate-y-[4px] !h-[35px] flex justify-center items-center rounded-[5px] cursor-pointer quizHiddenUpload">
                      <Upload
                        name="QuizImg"
                        listType="picture-card"
                        fileList={[]}
                        showUploadList={false}
                        beforeUpload={(file: any) => {
                          handleImageSelection(file);
                          return false; // Blocks automated network POST dispatching
                        }}
                        multiple={false}
                        maxCount={1}
                        className="cursor-pointer"
                      >
                        <div className="!w-full !h-full flex justify-center items-center">
                          <div className="bg-[#F6F6F6] w-[30px] h-[27px] flex justify-center items-center rounded-[5px] cursor-pointer">
                            <Image src="/assets/icons/upload.svg" alt="Uploaded" preview={false} />
                          </div>
                        </div>
                      </Upload>
                    </div>
                    <div
                      className="bg-[#F6F6F6] !w-[30px] !h-[27px] translate-y-[5px] flex justify-center items-center rounded-[5px] cursor-pointer"
                      onClick={() => {
                        setUploadedImageUrl(null);
                        setUploadedImageFile(null);
                      }}
                    >
                      <Image src="/assets/icons/removeImg.svg" alt="Uploaded" preview={false} />
                    </div>
                  </div>
                  <Image
                    src={uploadedImageUrl}
                    alt="Uploaded"
                    preview={false}
                    className="w-full h-full object-cover cursor-pointer"
                  />
                </div>
              ) : (
                <Upload
                  name="QuizImg"
                  listType="picture-card"
                  showUploadList={false}
                  beforeUpload={(file: any) => {
                    handleImageSelection(file);
                    return false;
                  }}
                  multiple={false}
                  maxCount={1}
                  className="flex justify-center items-center w-[180px] h-[130px] cursor-pointer quiz-upload"
                >
                  <div className="!w-full !h-full flex justify-center items-center">
                    <div className="bg-[#F6F6F6] w-[180px] h-[120px] flex justify-center items-center rounded-[5px] cursor-pointer">
                      <Image src="/assets/icons/upload.svg" alt="Uploaded" preview={false} />
                    </div>
                  </div>
                </Upload>
              )}
            </div>
          )}
          {!edit && getMe?.User?.role !== 'TEACHER' && (
            <>
              <div>
                <Button
                  className="w-[43px] h-[38px] bg-[#FFFFFF] flex justify-center items-center rounded-[5px] border-[1px] border-solid border-[#EEEFEF] mobile:w-[35px] mobile:h-[36px] cursor-pointer"
                  onClick={() => setEdit(true)}
                  icon={<EditFilled className="!text-text_color_secondary" />}
                />
              </div>
              <div>
                <Popconfirm
                  title="Are you sure you want to delete this question?"
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() => deleteQuestion()}
                >
                  <Button
                    className="w-[43px] h-[38px] bg-[#FFFFFF] flex justify-center items-center rounded-[5px] border-[1px] border-solid border-[#EEEFEF] mobile:w-[35px] mobile:h-[36px] cursor-pointer"
                    icon={<DeleteFilled className="!text-text_color_secondary" />}
                  />
                </Popconfirm>
              </div>
            </>
          )}
        </div>
      </div>
      {ques?.type === 'MCQ' && (
        <div>
          {ques?.Options?.some((option: any) => option?.title) ? (
            <EditableOptions edit={edit} options={options} setOptions={setOptions} />
          ) : (
            <EditableImageOptions
              ques={ques}
              edit={edit}
              options={options}
              setOptions={setOptions}
            />
          )}
        </div>
      )}
      {edit && (
        <div className="flex justify-end pt-3">
          <Form.Item>
            <div className="flex items-center gap-3">
              <Button
                className="bg-primary_color hover:!bg-primary_color text-white hover:!text-white flex justify-center items-center rounded-[5px] cursor-pointer"
                disabled={isLoading}
                onClick={handleSaveClick}
              >
                Save
              </Button>
              <Button
                type="primary"
                className="bg-[#868686] text-white border-0 rounded-[4.5px] flex justify-center items-center cursor-pointer"
                disabled={isLoading}
                onClick={handleCancelClick}
              >
                Cancel
              </Button>
            </div>
          </Form.Item>
        </div>
      )}
    </Form>
  );
}

export default QuizViewCard;
