/* eslint-disable react/no-array-index-key */
import React from 'react';
import { Form, Radio, Button } from 'antd';

export default function AssessmentForm() {
  const [form] = Form.useForm();

  const onFinish = (values:any) => {
    // eslint-disable-next-line no-console
    console.log('Form values:', values);
  };

  const questions = [
    { id: 1, text: "In what language was the Quran revealed?" },
    { id: 2, text: "In what language was the Quran revealed?" },
    { id: 3, text: "In what language was the Quran revealed?" },
    { id: 4, text: "In what language was the Quran revealed?" },
    { id: 5, text: "In what language was the Quran revealed?" },
    { id: 5, text: "In what language was the Quran revealed?" }, // Duplicate 5 as shown in image
    { id: 6, text: "In what language was the Quran revealed?" },
    { id: 7, text: "In what language was the Quran revealed?" },
  ];

  const options = [
    { label: 'British English', value: 'british_english' },
    { label: 'Classical Arabic', value: 'classical_arabic' },
    { label: 'English (United kingdom)', value: 'english_uk' },
    { label: 'others', value: 'others' },
  ];

  return (
    <div className="w-full mt-[25px]">
      <Form
        form={form}
        onFinish={onFinish}
        // initialValues={defaultValues}
        layout="vertical"
        className="space-y-[20px] assessmentForm"
      >
        {questions.map((question, index) => (
          <div key={index} className="rounded-[4.5px] min-h-[95px] bg-[#F7F8FA] p-[10px] pl-[25px] space-y-[20px]">
            <span className="text-[14px] text-[#202224] opacity-90 font-[400] leading-[100%]">
              {index + 1}
              .
              {question.text}
            </span>

            <Form.Item name={`question_${index + 1}`} className="mb-0" rules={[{ required: true, message: 'Please select an option' }]}>
              <Radio.Group className="w-full">
                <div className="flex items-center gap-[60px] justify-start flex-wrap">
                  {options.map((option) => (
                    <div key={option.value} className="flex items-center">
                      <Radio
                        value={option.value}
                        className=""
                      >
                        <span className="text-[14px] text-[#202224] font-[400] leading-[16px] ml-[5px]">
                          {option.label}
                        </span>
                      </Radio>
                    </div>
                  ))}
                </div>
              </Radio.Group>
            </Form.Item>
          </div>
        ))}

        <div className="flex justify-end py-6">
          <Form.Item className="mb-0">
            <Button
              type="primary"
              htmlType="submit"
              className="px-[15px] py-[6px] h-10 font-[500] text-[14px] rounded-[4.5px]"
            >
              Submit
            </Button>
          </Form.Item>
        </div>
      </Form>
    </div>
  );
}
