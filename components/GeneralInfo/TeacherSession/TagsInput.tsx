/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/no-array-index-key */
import { Select, Tag } from 'antd';
import React, { useState, useEffect } from 'react';
import COLORS from '../../../utils/sessionNoteTagColors';

export default function TagsInput({ form }: { form: any }) {
  const [tags, setTags] = useState<string[]>([]);
  const [tagColors, setTagColors] = useState<Record<string, string>>({});

  const getRandomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

  // Sync with form
  useEffect(() => {
    const formTags = form.getFieldValue('tags') || [];
    setTags(formTags);

    setTagColors((prev) => {
      const updated = { ...prev };
      formTags.forEach((tag: string) => {
        if (!updated[tag]) {
          updated[tag] = getRandomColor();
        }
      });
      return updated;
    });
  }, [form.getFieldValue('tags')]);

  // Remove tag
  const handleClose = (removedTag: string) => {
    const newTags = tags.filter((tag) => tag !== removedTag);
    setTags(newTags);
    form.setFieldsValue({ tags: newTags });

    const newColors = { ...tagColors };
    delete newColors[removedTag];
    setTagColors(newColors);
  };

  // Add new tag from Select
  const handleSelect = (value: string) => {
    if (!tags.includes(value)) {
      const newTags = [...tags, value];
      setTags(newTags);
      form.setFieldsValue({ tags: newTags });

      setTagColors((prev) => ({
        ...prev,
        [value]: getRandomColor(),
      }));
    }
  };

  return (
    <div className="flex flex-wrap gap-2 px-[14px] py-[10px] bg-white border border-[#D5D5D5] rounded-[4.5px]">
      {tags?.map((tag, index) => (
        <Tag
          key={index}
          closable
          onClose={() => handleClose(tag)}
          className="rounded-[4.5px] px-[10px] py-[6px] font-[500] text-[14px]"
          color={tagColors[tag]}
        >
          {tag}
        </Tag>
      ))}

      {!tags?.length && (
        <Select
          placeholder="Select tag"
          options={[
            { value: 'Slide Update', label: 'Slide Update' },
            { value: 'General', label: 'General' },
          ]}
          onChange={handleSelect}
          className="min-w-[140px] w-fit !h-[30px]"
          size="small"
          bordered={false}
          showSearch
        />
      )}
    </div>
  );
}
