/* eslint-disable max-len */
import { DeleteFilled, PlusOutlined } from '@ant-design/icons';
import {
 Button, Col, Form, Input, message, Row,
} from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { useRouter } from 'next/router';
import { useForm } from 'antd/lib/form/Form';
import { addRatingQuestions } from '../../services/ratingQuestions';

function AddQuestionsForm() {
  const [form] = useForm();
  const router = useRouter();
  const { mutate, isLoading } = useMutation((data: any) => addRatingQuestions(data), {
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
  });

  const onFinish = (values: any) => {
    const questions = values.questions.map((q: any, index: number) => ({
      title: q.question,
      sequence: index + 1,
    }));

    mutate({ questions });
  };

  return (
    <Form
      layout="vertical"
      onFinish={onFinish}
      disabled={isLoading}
      initialValues={{
        questions: [
          {
            question: '',
            assessmentType: undefined,
          },
        ],
      }}
      className="w-full h-full space-y-3 px-2"
    >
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
                  <Col xxl={22} xl={21} lg={20} md={21} sm={20} xs={19}>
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
                          <Input
                            placeholder="Add Question"
                            // className="w-full !bg-transparent !border-none"
                            className="w-full"
                          />
                        </Form.Item>
                      </div>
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
          <Button disabled={isLoading} type="primary" htmlType="submit" className="">
            Submit
          </Button>
        </Form.Item>
      </div>
    </Form>
  );
}

export default AddQuestionsForm;
