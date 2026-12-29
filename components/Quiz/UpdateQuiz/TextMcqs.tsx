/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/no-array-index-key */
// import { MoreOutlined, PlusOutlined } from "@ant-design/icons";
// import {
//  Button, Checkbox, Image, Input,
// } from "antd";

import { PlusOutlined } from '@ant-design/icons';
import {
 Button, Checkbox, Image, Input, Form, message,
} from 'antd';
import React, { useState, useEffect } from 'react';

export default function TextMcqs({ form, name }: any) {
  const [options, setOptions] = useState<{ value: string; correct: boolean }[]>(
    [
      { value: '', correct: false },
      { value: '', correct: false }, // Example correct answer
      { value: '', correct: false },
      { value: '', correct: false },
    ],
  );

  useEffect(() => {
    form.setFieldsValue({
      questions: form
        .getFieldsValue()
        .questions?.map((q: any, i: number) => (i === name ? { ...q, options } : q)),
    });
  }, [options]);

  const handleDelete = (index: number) => {
    if (options.length > 1) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
    }
  };

  const handleAddChoice = () => {
    if (options.length < 4) {
      setOptions([...options, { value: '', correct: false }]);
    }
  };

  const handleInputChange = (index: number, newValue: string) => {
    const newOptions = options.map((opt, i) => (i === index ? { ...opt, value: newValue } : opt));
    setOptions(newOptions);
  };

  const handleCorrectSelection = (index: number) => {
    const newOptions = options.map((opt, i) => ({
      ...opt,
      correct: i === index,
    }));
    setOptions(newOptions);
  };
  // Custom validation rule to ensure at least one option is selected as correct
  const validateCorrectAnswer = () => {
    const hasCorrectAnswer = options?.some((opt) => opt.correct);
    if (!hasCorrectAnswer) {
      message.error('Please select one correct answer');

      return Promise.reject(new Error('Please select one correct answer'));
    }
    return Promise.resolve();
  };
  return (
    <div className="space-y-2">
      {options?.map((option, index) => (
        <div
          key={index}
          className="flex items-center gap-2 py-2 transition cursor-pointer quizQuestion"
        >
          <Checkbox
            checked={option.correct}
            onChange={() => handleCorrectSelection(index)}
          />
          <Form.Item
            name={[name, 'options', index, 'value']}
            rules={[{ required: true, message: 'Please enter a value' }]}
            style={{ marginBottom: 0 }}
          >
            <Input
              value={option?.value}
              onChange={(e) => handleInputChange(index, e.target.value)}
              className={`h-[27px] !border-none ${
                option.correct
                  ? 'bg-[#34C759] text-[#fff]'
                  : 'bg-[#F6F6F6] text-[#777676]'
              }`}
            />
          </Form.Item>
          {/* <Button
            icon={<MoreOutlined />}
            className="bg-[#f6f6f6] h-[27px] !text-text_color !border-none hover:!border-none"
          /> */}
          {options.length > 1 && (
            <Button
              onClick={() => handleDelete(index)}
              icon={(
                <Image
                  src="/assets/icons/removeImg.svg"
                  alt="Remove"
                  className="mb-1"
                  preview={false}
                />
              )}
              className="bg-[#f6f6f6] h-[27px] !border-none hover:!border-none"
            />
          )}
        </div>
      ))}

      {options.length < 4 && (
        <Button
          icon={<PlusOutlined />}
          onClick={handleAddChoice}
          className="bg-[#f6f6f6] h-[27px] !border-none hover:!border-none"
        >
          Add Choice
        </Button>
      )}
      {/* Hidden field to store options and validate correct answer */}
      <Form.Item
        name={[name, 'selectedOption']}
        rules={[{ validator: validateCorrectAnswer }]}
        hidden
      >
        <Input type="hidden" />
      </Form.Item>
    </div>
  );
}
