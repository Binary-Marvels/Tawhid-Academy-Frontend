import { Form, Input } from "antd";
import React from 'react';

export default function ShortQAs({ name }: any) {
  return (
    <Form.Item
      name={[name, 'answer']}
      rules={[{ required: true, message: "Please enter answer" }]}
    >
      <Input.TextArea
        placeholder="Write Your Text Here........."
        className="bg-[#F6F6F6] text-text_color text-[15px] !font-[400] border-[1px] h-full max-h-[120px] overflow-auto border-solid border-[#EEEFEF] rounded-[10px] !p-3 w-[70%]"
        autoSize={{ minRows: 4 }}
      />
    </Form.Item>
  );
}
