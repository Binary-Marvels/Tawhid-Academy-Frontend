/* eslint-disable max-len */
import { PlusOutlined } from '@ant-design/icons';
import {
 Button, Checkbox, Image, Input,
} from 'antd';
import React from 'react';

function EditableOptions({ edit, options, setOptions }: any) {
  const handleInputChange = (index: number, newValue: string) => {
    const newOptions = options.map((opt: any, i: any) => (i === index ? { ...opt, title: newValue } : opt));
    setOptions(newOptions);
  };

  const handleCorrectSelection = (index: number) => {
    const newOptions = options.map((opt: any, i: any) => ({
      ...opt,
      isCorrect: i === index,
    }));
    setOptions(newOptions);
  };

  const handleAddChoice = () => {
    if (options.length < 4) {
      setOptions([...options, { title: '', isCorrect: false }]);
    }
  };

  const handleDelete = (index: number) => {
    if (options.length > 1) {
      setOptions(options.filter((_: any, i: any) => i !== index));
    }
  };

  return (
    <div>
      {!edit ? (
        <Checkbox.Group
          className="!w-full flex flex-col gap-[10px]"
          value={options.filter((option: any) => option.isCorrect).map((option: any) => option.id)}
        >
          {options.map((option: any, idx: any) => (
            <Checkbox
              key={option.id || idx}
              value={option.id}
              checked={option.isCorrect}
              className="!w-full quiz-option"
            >
              <div
                className={`!w-full px-2 py-0 border-solid border-2 border-[#EEEFEF] rounded-[5px] text-[22px] font-medium ${
                  option.isCorrect ? 'text-[#ffffff] bg-[#34C759]' : 'text-[#777676] bg-[#EEEFEF]'
                }`}
              >
                {option.title}
              </div>
            </Checkbox>
          ))}
        </Checkbox.Group>
      ) : (
        <div className="space-y-2">
          {options.map((option: any, index: any) => (
            <div key={option?.id} className="flex items-center gap-2 py-2">
              <Checkbox
                checked={option.isCorrect}
                onChange={() => handleCorrectSelection(index)}
                className="quiz-option"
              />
              <Input
                value={option.title}
                onChange={(e) => handleInputChange(index, e.target.value)}
                className={`!w-full px-2 py-0 !border-none rounded-[5px] text-[22px] font-medium ${
                  option.isCorrect ? 'bg-[#34C759] text-[#fff]' : 'bg-[#F6F6F6] text-[#777676]'
                }`}
              />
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
        </div>
      )}
    </div>
  );
}

export default EditableOptions;
