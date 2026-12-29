/* eslint-disable max-len */
/* eslint-disable react/no-array-index-key */
/* eslint-disable react-hooks/exhaustive-deps */
import {
 Checkbox, Form, Input, message,
} from 'antd';
import React, { useEffect, useState } from 'react';
import ImgQuestionImgUploader from './ImgQuestionImgUploader';

export default function ImagesQuestion({ form, name }: any) {
  const [options, setOptions] = useState<
    { value: File | null; correct: boolean }[]
  >([
    { value: null, correct: false },
    { value: null, correct: false },
    { value: null, correct: false },
    { value: null, correct: false },
  ]);

  // Separate state to track uploaded image URLs for each option
  const [uploadedImageUrls, setUploadedImageUrls] = useState<(string | null)[]>(
    [null, null, null, null]);

  useEffect(() => {
    // Sync options with form state
    form.setFieldsValue({
      questions: form
        .getFieldsValue()
        .questions.map((q: any, i: number) => (i === name ? { ...q, options } : q)),
    });
  }, [options]);

  const handleCorrectSelection = (index: number) => {
    const newOptions = options.map((opt, i) => ({
      ...opt,
      correct: i === index,
    }));
    setOptions(newOptions);
  };

  const handleImageUpload = (
    file: File,
    index: number,
    uploadedImageUrl: string,
  ) => {
    const newOptions = options.map((opt, i) => (i === index ? { ...opt, value: file } : opt));
    setOptions(newOptions);

    // Update the uploadedImageUrls state
    const newUploadedImageUrls = [...uploadedImageUrls];
    newUploadedImageUrls[index] = uploadedImageUrl;
    setUploadedImageUrls(newUploadedImageUrls);
  };

  const handleImageRemove = (index: number) => {
    const newOptions = options.map((opt, i) => (i === index ? { ...opt, value: null } : opt));
    setOptions(newOptions);

    // Update the uploadedImageUrls state
    const newUploadedImageUrls = [...uploadedImageUrls];
    newUploadedImageUrls[index] = null;
    setUploadedImageUrls(newUploadedImageUrls);
  };

  const validateCorrectAnswer = () => {
    const hasCorrectAnswer = options?.some((opt) => opt.correct);
    if (!hasCorrectAnswer) {
      message.error('Please select one correct answer');
      return Promise.reject(new Error('Please select one correct answer'));
    }
    return Promise.resolve();
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-4 w-full ImgQuestionImgUploader">
        {options?.map((option, index) => (
          <div
            key={index}
            className="flex items-start gap-2 w-full quizQuestion"
          >
            <Checkbox
              checked={option.correct}
              onChange={() => handleCorrectSelection(index)}
            />
            <Form.Item
              name={[name, 'options', index, 'value']}
              rules={[{ required: true, message: 'Please upload an image' }]}
              style={{ marginBottom: 0 }}
            >
              <Input
                type="hidden"
                className={`h-[27px] !border-none ${
                  option.correct
                    ? 'bg-[#34C759] text-[#fff]'
                    : 'bg-[#F6F6F6] text-[#777676]'
                }`}
              />
              <ImgQuestionImgUploader
                index={index}
                uploadedImageUrl={uploadedImageUrls[index]}
                // Pass the uploadedImageUrl from the separate state
                onImageUpload={(file: File, uploadedImageUrl: string) => handleImageUpload(file, index, uploadedImageUrl)}
                onImageRemove={() => handleImageRemove(index)}
              />
            </Form.Item>
          </div>
        ))}
      </div>
      <Form.Item
        name={[name, 'selectedOption']}
        rules={[{ validator: validateCorrectAnswer }]}
        hidden
      >
        <Input type="hidden" />
      </Form.Item>
    </>
  );
}
