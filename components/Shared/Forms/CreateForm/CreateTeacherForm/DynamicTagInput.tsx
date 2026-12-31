"use client";

import { Button, Input, InputRef } from "antd";
import React, { useRef, useState } from "react";

export default function DynamicTagInput({
  value = [],
  onChange,
  placeholder,
}: any) {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<InputRef>(null);

  const triggerChange = (newTags: string[]) => {
    onChange?.(newTags);
  };

  const addTag = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    if (value.includes(trimmed)) return;
    triggerChange([...value, trimmed]);
    setInputValue("");
    inputRef.current?.focus();
  };

  const removeTag = (tag: string) => {
    triggerChange(value.filter((t: string) => t !== tag));
  };

  return (
    <div className="flex items-center w-full gap-x-[10px]">
      <div
        role="presentation"
        className="flex flex-wrap items-center gap-1.5 flex-1
                   min-h-[32px]
                   border-[1px] border-solid border-[#D9D9D9] rounded-[30px]
                   pl-[15px] pr-2 py-1 cursor-text bg-white
                   hover:border-[#F1AB16]
                   focus-within:border-[#F1AB16]
                   focus-within:shadow-[0_0_0_2px_rgba(241, 171, 22,0.15)]
                   transition-all duration-150"
        onClick={() => inputRef.current?.focus()}
        onKeyDown={() => inputRef.current?.focus()}
      >
        {value.map((tag: string) => (
          <span
            key={tag}
            className="flex items-center gap-1 bg-gray-100 border border-gray-300
                       text-gray-700 text-xs rounded-[30px] px-2.5 py-0.5 whitespace-nowrap"
          >
            {tag}
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => { e.stopPropagation(); removeTag(tag); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") removeTag(tag); }}
              className="cursor-pointer text-gray-400 hover:text-red-500 leading-none"
            >
              ×
            </span>
          </span>
        ))}

        <Input
          ref={inputRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
          placeholder={value.length === 0 ? placeholder : ""}
          variant="borderless"
          className="flex-1 min-w-[80px] !p-0 !shadow-none bg-transparent
                     text-[14px] font-[500] text-text_color placeholder-gray-400"
        />
      </div>

      <Button
        onClick={addTag}
        className="flex-shrink-0 h-[32px] px-3
                   border-[1px] border-solid border-[#D9D9D9] rounded-[6px]
                   bg-white text-[13px] font-[500] text-gray-700
                   hover:!border-[#F1AB16] hover:!text-[#F1AB16]
                   transition-all duration-150 whitespace-nowrap"
      >
        + Add
      </Button>
    </div>
  );
}
