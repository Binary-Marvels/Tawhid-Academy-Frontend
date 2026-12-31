import React from 'react';
import {
  Button, Form, Input, InputNumber,
} from 'antd';
import { DeleteFilled, PlusOutlined } from '@ant-design/icons';

function StudentDetailSection() {
  return (
    <div
      className="mt-[20px] rounded-[10px] px-[20px] py-[15px]"
      style={{ border: '1px solid rgba(142, 142, 147, 0.2)', boxSizing: 'border-box' }}
    >
      <h3 className="text-[15px] font-semibold text-black mb-[15px]">Student Detail</h3>

      <Form.List name="students">
        {(fields, { add, remove }) => (
          <>
            <div className="flex items-center bg-[#F6F6F6] px-[15px] py-[10px] rounded-[5px] mobile:hidden">
              <span className="w-[30px] text-[13px] font-semibold text-[#2F2F2F]">#</span>
              <span className="flex-1 text-[13px] font-semibold text-[#2F2F2F]">
                Student Name
                {' '}
                <span style={{ color: '#FF3B30' }}>*</span>
              </span>
              <span className="w-[180px] text-[13px] font-semibold text-[#2F2F2F]">
                Student Age
                {' '}
                <span style={{ color: '#FF3B30' }}>*</span>
              </span>
              <span className="w-[40px] text-[13px] font-semibold text-[#2F2F2F] text-right">
                Action
              </span>
            </div>

            {fields.map(({ key, name, ...restField }, index) => (
              <div key={key} className="flex items-center gap-[12px] mt-[12px] mobile:flex-wrap">
                <span
                  className="flex items-center justify-center w-[22px] h-[22px] rounded-full text-white text-[12px] shrink-0"
                  style={{ background: '#13B23B' }}
                >
                  {index + 1}
                </span>
                <Form.Item
                  {...restField}
                  name={[name, 'StudentName']}
                  className="flex-1 mb-0 min-w-0 mobile:basis-[calc(100%-34px)]"
                  rules={[{ required: true, message: 'Enter Student Name' }]}
                >
                  <Input
                    placeholder="Enter Student Name"
                    style={{
          height: 40,
          borderRadius: 5,
          border: '1px solid rgba(142, 142, 147, 0.2)',
        }}
                  />
                </Form.Item>
                <Form.Item
                  {...restField}
                  name={[name, 'age']}
                  className="w-[180px] mb-0 shrink-0 mobile:w-auto mobile:flex-1 mobile:shrink mobile:ml-[34px]"
                  rules={[{ required: true, message: 'Enter Age' }]}
                >
                  <InputNumber
                    placeholder="Enter Age"
                    size="large"
                    min={3}
                    precision={0}
                    style={{
          width: '100%',
          height: 40,
          borderRadius: 5,
          border: '1px solid rgba(142, 142, 147, 0.2)',
        }}
                  />
                </Form.Item>
                <Button
                  danger
                  icon={<DeleteFilled style={{ color: '#B3B3B3', fontSize: 16 }} />}
                  onClick={() => remove(name)}
                  disabled={fields.length === 1}
                  className="shrink-0"
                  style={{
        width: 45,
        height: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#FFFFFF',
        border: '1px solid rgba(142, 142, 147, 0.2)',
        borderRadius: 5,
      }}
                />
              </div>
))}

            <Button
              block
              icon={<PlusOutlined />}
              onClick={() => add()}
              className="mt-[15px] flex items-center justify-center"
              style={{
                height: 40,
                borderRadius: 5,
                background: 'rgba(241, 171, 22, 0.05)',
                borderColor: '#F1AB16',
                color: '#F1AB16',
              }}
            >
              Add New Students
            </Button>
          </>
        )}
      </Form.List>
    </div>
  );
}

export default StudentDetailSection;
