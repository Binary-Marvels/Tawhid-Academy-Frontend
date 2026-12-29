/* eslint-disable no-console */
import {
 Form, Image, Input, Checkbox, message,
 Row,
 Col,
} from 'antd';
import React, { useEffect, useState } from 'react';

interface ImageOption {
  id: number;
  value: string;
  Image: { id: number; mimeType: string; url: string };
  isCorrect?: boolean;
}

interface ImagesQuestionProps {
  initialOptions: ImageOption[];
  selectedAnswer: number | null;
  setSelectedAnswer: any;
}

export default function ImagesQuestion({
  initialOptions,
  selectedAnswer,
  setSelectedAnswer,
}: ImagesQuestionProps) {
  const [options, setOptions] = useState<ImageOption[]>([]);

  useEffect(() => {
    if (initialOptions?.length) {
      setOptions(initialOptions);
    }
  }, [initialOptions]);

  const handleCorrectSelection = (value: number) => {
    const updatedOptions = options.map((opt) => ({
      ...opt,
      isCorrect: opt?.id === value,
    }));

    const correctOpt: any = updatedOptions?.find(
      (opt) => opt?.isCorrect === true,
    );
    setOptions(updatedOptions);
    setSelectedAnswer(correctOpt?.id);
  };

  const validateCorrectAnswer = () => {
    const hasCorrectAnswer = options.some((opt) => opt.isCorrect);
    if (!hasCorrectAnswer) {
      message.error('Please select one correct answer');
      return Promise.reject(new Error('Please select one correct answer'));
    }
    return Promise.resolve();
  };

  return (
    <>
      <Row className="w-full" gutter={[24, 24]}>
        {options.map((option, index) => (
          <Col
            xxl={12}
            xl={12}
            lg={12}
            md={12}
            sm={24}
            xs={24}
            key={option.id}
            className="flex items-start gap-2 w-full quizQuestion quiz-attempt-image"
          >
            <Checkbox
              checked={selectedAnswer === option?.id}
              onChange={() => handleCorrectSelection(option?.id)}
            />
            <Form.Item style={{ marginBottom: 0 }}>
              <Image
                className="!w-full !max-h-[350px] !object-fill"
                src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${option?.Image?.url}`}
                alt={`option-${index}`}
                preview={false}
              />
            </Form.Item>
          </Col>
        ))}
      </Row>

      <Form.Item
        name="selectedImageOption"
        rules={[{ validator: validateCorrectAnswer }]}
        hidden
      >
        <Input type="hidden" value={selectedAnswer ?? ''} />
      </Form.Item>
    </>
  );
}
