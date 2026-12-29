/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-console */
/* eslint-disable max-len */
import { Checkbox, Form, Input } from 'antd';
import React, { useEffect, useState } from 'react';

interface OptionType {
  id: number;
  isCorrect: boolean;
  title: string;
}

interface TextQuestionProps {
  fontSize: number;
  initialOptions: OptionType[];
  selectedAnswer: number | null;
  setSelectedAnswer: React.Dispatch<React.SetStateAction<number | null>>;
}

const isArabicCode = (code: number) => (code >= 0x0600 && code <= 0x06ff) // Arabic, incl. marks such as shaddah
  || (code >= 0x0750 && code <= 0x077f)
  || (code >= 0x08a0 && code <= 0x08ff)
  || (code >= 0xfb50 && code <= 0xfdff) // presentation forms
  || (code >= 0xfe70 && code <= 0xfeff);

const hasArabic = (text?: string) => {
  const value = text ?? '';
  for (let i = 0; i < value.length; i += 1) {
    if (isArabicCode(value.charCodeAt(i))) return true;
  }
  return false;
};

// Options such as the Shaddah or Fathatain marks are a lone diacritic on a
// stretching line. In the normal font at the quiz text size they come out as
// specks, so Arabic options get the Arabic font, larger, and right to left.
const arabicOptionStyle = (fontSize: number, title: string): React.CSSProperties => ({
  // (the Arabic font itself comes from the quiz_arabic_option class)
  // An option that is only a mark (3 characters or fewer) needs far more size
  // than an Arabic word to be readable.
  fontSize: title.trim().length <= 3 ? Math.max(fontSize * 2.5, 48) : Math.max(fontSize * 1.3, 24),
  lineHeight: 1.9,
  direction: 'rtl',
  textAlign: 'left',
});

function TextQuestion({
  fontSize,
  initialOptions,
  selectedAnswer,
  setSelectedAnswer,
}: TextQuestionProps) {
  const [options, setOptions] = useState<OptionType[]>([]);

  useEffect(() => {
    if (initialOptions?.length) {
      setOptions(initialOptions);
    }
  }, [initialOptions]);

  const handleInputChange = (index: number, newValue: string) => {
    const updatedOptions = options.map((opt, i) => (i === index ? { ...opt, value: newValue } : opt));
    setOptions(updatedOptions);
  };

  const handleCorrectSelection = (value: number) => {
    const updatedOptions = options.map((opt) => ({
      ...opt,
      isCorrect: opt?.id === value,
    }));

    const correctOpt: any = updatedOptions?.find((opt) => opt?.isCorrect === true);
    setOptions(updatedOptions);
    setSelectedAnswer(correctOpt?.id);
  };

  return (
    <div className="space-y-2">
      {options.map((option, index) => (
        <div
          key={option?.id}
          className="flex items-center gap-2 py-2 transition cursor-pointer quizQuestion"
          onClick={() => handleCorrectSelection(option?.id)}
        >
          <Checkbox checked={selectedAnswer === option?.id} onClick={(e) => e.stopPropagation()} />
          <Form.Item
            rules={[{ required: true, message: 'Please enter a value' }]}
            style={{ marginBottom: 0 }}
          >
            <Input
              readOnly
              value={option.title}
              onChange={(e) => handleInputChange(index, e.target.value)}
              className={`!min-h-[32px] !border-none cursor-pointer focus:!ring-0 ${
                hasArabic(option?.title) ? 'quiz_arabic_option' : ''
              } ${
                selectedAnswer === option?.id
                  ? '!bg-[#34C759] !text-[#fff]'
                  : '!bg-[#F6F6F6] !text-[#777676]'
              }`}
              style={{
                lineHeight: 1.4,
                padding: '10px 11px',
                fontSize,
                fontWeight: 400,
                direction: 'ltr',
                textAlign: 'left',
                ...(hasArabic(option?.title) ? arabicOptionStyle(fontSize, option.title) : {}),
              }}
            />
          </Form.Item>
        </div>
      ))}

      <Form.Item hidden>
        <Input type="hidden" />
      </Form.Item>
    </div>
  );
}

export default TextQuestion;
