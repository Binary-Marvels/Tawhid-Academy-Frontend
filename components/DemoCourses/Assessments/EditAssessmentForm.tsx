/* eslint-disable max-len */
import { DeleteFilled, PlusOutlined } from '@ant-design/icons';
import {
 Button, Col, Form, Input, message, Row, Select,
} from 'antd';
import React from 'react';
import { useMutation, useQuery } from 'react-query';
import { useForm } from 'antd/lib/form/Form';
import { useRouter } from 'next/router';
import {
  getDemoCourseAssessmentById,
  updateDemoCourseAssessment,
} from '../../../services/assessment';

function EditAssessmentForm({
  courseId,
  assessmentId,
}: {
  courseId: number;
  assessmentId: number;
}) {
  const [form] = useForm();
  const router = useRouter();
  useQuery(
    ['demo-course-assessment-by-id', assessmentId],
    () => getDemoCourseAssessmentById(assessmentId),
    {
      enabled: !!assessmentId,
      refetchOnWindowFocus: false, // ✅ IMPORTANT
      refetchOnReconnect: false,
      onSuccess: (res: any) => {
        form.setFieldsValue({
          title: res?.assessment?.title,
          questions: res?.assessment?.Questions?.map((ques: any) => ({
            id: ques?.id,
            question: ques?.title,
            sequence: ques?.sequence,
            assessmentType: ques?.type,
          })),
        });
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const { mutate, isLoading } = useMutation(
    (data: any) => updateDemoCourseAssessment({ assessmentId, data }),
    {
      onSuccess: async ({ message: responseMessage }: { message: string }) => {
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
        form.resetFields();
        router.back();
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

  const onFinish = (values: any) => {
    const normalizedQuestions = values.questions.map((q: any, index: number) => {
      const question: any = {
        title: q?.question,
        type: q?.assessmentType,
        sequence: q?.sequence ?? index + 1, // 👈 set if missing
      };

      // 👇 only attach id if it exists
      if (q?.id) {
        question.id = q?.id;
      }

      return question;
    });
    // eslint-disable-next-line no-console
    console.log({ courseId, values, normalizedQuestions });

    mutate({ demoCourseId: courseId, title: values?.title, questions: normalizedQuestions });
  };

  return (
    <Form
      layout="vertical"
      form={form}
      onFinish={onFinish}
      disabled={!courseId || isLoading}
      className="w-full h-full space-y-3 px-2"
    >
      <Form.Item
        name="title"
        rules={[{ required: true, message: 'Please enter assessment title' }]}
        className="!mb-0"
      >
        <Input placeholder="Title" className="!h-[44px] text-[16px] font-medium" />
      </Form.Item>
      <Form.List name="questions">
        {(fields, { add, remove }) => (
          <div>
            {fields.map(({ key, name, ...restField }, index) => (
              <div key={key}>
                <div>Question</div>
                <Row
                  gutter={[12, 12]}
                  className={`mt-2 mb-4 px-2 border-[1px] border-solid rounded-[10px] relative h-[60px] ${
                    index % 2 === 0
                      ? 'bg-[#FFC70026] border-[#FFC700]'
                      : 'bg-[#FFFFFF] border-[#D5D7E0]'
                  }`}
                >
                  <Col xxl={18} xl={17} lg={15} md={16} sm={13} xs={12}>
                    <div className="flex justify-start items-center gap-2 w-full h-full">
                      <div className="h-[35px] w-[35px] aspect-square flex items-center justify-center rounded-[4.5px] bg-[#F79029] text-[#fff] text-[18px] font-bold">
                        {index + 1}
                      </div>
                      <div className="w-full">
                        <Form.Item
                          {...restField}
                          name={[name, 'question']}
                          rules={[{ required: true, message: 'Please enter question' }]}
                        >
                          <Input placeholder="Add Question" className="w-full" />
                        </Form.Item>
                      </div>
                    </div>
                  </Col>
                  <Col xxl={4} xl={4} lg={5} md={5} sm={7} xs={7}>
                    <div className="flex justify-center items-center gap-2 w-full h-full">
                      <Form.Item
                        {...restField}
                        name={[name, 'assessmentType']}
                        rules={[{ required: true, message: 'Please enter marks' }]}
                        className="!min-w-full"
                      >
                        <Select
                          className="!min-w-full"
                          placeholder="Assessment Type"
                          options={[
                            { label: 'Rating', value: 'RATING' },
                            { label: 'Question', value: 'QUESTION' },
                          ]}
                        />
                      </Form.Item>
                    </div>
                  </Col>
                  <Col xxl={2} xl={3} lg={4} md={3} sm={4} xs={5}>
                    <div className="flex justify-center items-center gap-1 w-full h-full">
                      <Button
                        disabled={fields?.length <= 1}
                        icon={<DeleteFilled className="!text-[#FF8D28] !text-[18px]" />}
                        onClick={() => remove(name)}
                        className="!border-transparent !bg-transparent shadow-none !text-[#FF8D28]"
                      >
                        Delete
                      </Button>
                    </div>
                  </Col>
                </Row>
              </div>
            ))}
            <div className="!mt-4">
              <Button
                onClick={() => add()}
                icon={<PlusOutlined className="text-[#202224E6] !text-[22px]" />}
                className="w-full bg-[#F3F8FE] border-[#3072C2] !h-[68px] mobile:!h-[58px] !text-[22px] leading-[18px] mobile:!text-[18px] mobile:!leading-[15px] font-semibold !text-[#202224E6]"
              >
                Add New Question
              </Button>
            </div>
          </div>
        )}
      </Form.List>
      <div className="w-full flex justify-end items-center">
        <Form.Item className="flex justify-end">
          <Button disabled={!courseId} type="primary" htmlType="submit" className="">
            Edit Assessment Form
          </Button>
        </Form.Item>
      </div>
    </Form>
  );
}

export default EditAssessmentForm;
