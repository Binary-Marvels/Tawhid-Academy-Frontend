/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { PlusOutlined } from '@ant-design/icons';
import {
 Button, Modal, Input, Form, message as antdMessage,
} from 'antd';
import React, { useState } from 'react';
import { useMutation } from 'react-query';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import { createSessionNote } from '../../../services/session';
import TagsInput from './TagsInput';

const { TextArea } = Input;

export default function AddSessionNoteCard({
  lessonAttemptId,
  refetch,
}: {
  lessonAttemptId: number | null;
  refetch: () => void;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const mutation = useMutation(createSessionNote, {
    onSuccess: (res) => {
      antdMessage.success(res?.message);
      form.resetFields();
      setIsModalOpen(false);
      refetch();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handleSaveChanges = async () => {
    const formData = await form.validateFields();
    if (!lessonAttemptId) {
      message.error('lessonAttemptId is missing from URL');
      return;
    }

    mutation.mutate({
      title: formData.title,
      description: formData.description,
      tag: formData.tags?.[0], // pick first tag or default
      lessonAttemptId: Number(lessonAttemptId),
    });
  };
  return (
    <>
      <div
        className="w-[236px] h-[103px] rounded-[10px]
         border-solid flex justify-center items-center border-[1px] !py-[5px] flex-col !px-[10px] bg-[#fff] border-[#D5D5D5] gap-[12px] cursor-pointer"
        onClick={showModal}
      >
        <Button
          icon={<PlusOutlined className="!text-[17px] text-[#fff]" />}
          className="!w-[30px] !h-[30px] rounded-[5px] flex justify-center items-center p-[5px] !cursor-pointer bg-[#C7C7CC] hover:!bg-[#C7C7CC]"
        />
        <p className="font-[400] text-[12px] leading-[12px]">Add New Session Notes</p>
      </div>

      <Modal
        open={isModalOpen}
        onCancel={handleCancel}
        className="notesModal"
        footer={null}
        width={500}
        style={{ top: 50 }}
        styles={{
          body: {
            padding: '37px 28px',
            backgroundColor: '#f5f5f5',
            borderRadius: '10px',
          },
        }}
      >
        <Form form={form} layout="vertical" className="!space-y-[24px]">
          {/* Title Field */}
          <Form.Item
            name="title"
            label={(
              <span className="font-[500] text-[#000] text-[14px] leading-[16px] !mb-[10px]">
                Title
              </span>
            )}
            className="!m-0"
            rules={[{ required: true, message: 'Please enter a title' }]}
          >
            <Input className="w-full px-[14px] py-[19px] font-[500] text-[#000] text-[14px] leading-[16px] bg-[#fff] border-[1px] border-solid border-[#D5D5D5] rounded-[4.5px]" />
          </Form.Item>

          {/* Description Field */}
          <Form.Item
            name="description"
            label={(
              <span className="font-[500] text-[#000] text-[14px] leading-[16px] !mb-[10px]">
                Description
              </span>
            )}
            className="!m-0"
            rules={[{ required: true, message: 'Please enter a description' }]}
          >
            <TextArea
              rows={4}
              className="w-full px-[14px] py-[22px] font-[500] text-[#000] text-[14px] leading-[16px] bg-[#fff] border-[1px] border-solid border-[#D5D5D5] rounded-[4.5px]"
            />
          </Form.Item>

          <Form.Item
            name="tags"
            label={(
              <span className="font-[500] text-[#000] text-[14px] leading-[16px] !mb-[10px]">
                Tag
              </span>
            )}
            rules={[{ required: true, message: 'Please enter a tag' }]}
            className="mb-6"
          >
            <TagsInput form={form} />
          </Form.Item>
        </Form>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-[40px]">
          <Button
            onClick={handleCancel}
            className="bg-[#868686] text-white border-0 rounded-[4.5px] py-[6px] px-[15px] font-[500] text-[14px] leading-[100%]"
            type="primary"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveChanges}
            type="primary"
            loading={mutation.isLoading}
            className="border-0 rounded-[4.5px] py-[6px] px-[15px] font-[500] text-[14px] leading-[100%]"
          >
            Save Changes
          </Button>
        </div>
      </Modal>
    </>
  );
}
