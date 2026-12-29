/* eslint-disable react/no-array-index-key */
import {
 Button, Modal, Input, Form, message as antdMessage, Spin,
} from 'antd';
import React from 'react';
import { useMutation, useQuery } from 'react-query';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import { getSessionNoteById, updateSessionNote } from '../../../services/session';
import TagsInput from './TagsInput';

const { TextArea } = Input;

export default function UpdateSessionNoteModal({
  open,
  onClose,
  noteId,
  refetch,
}: {
  open: boolean;
  onClose: () => void;
  noteId: number | null | undefined;
  refetch: () => void;
}) {
  const [form] = Form.useForm();

  const { isLoading } = useQuery(
    ['sessionNote', noteId],
    () => getSessionNoteById(noteId as number),
    {
      enabled: !!noteId,
      refetchOnMount: 'always',
      onSuccess: (res) => {
        form.setFieldsValue({
          title: res?.sessionNote?.title,
          description: res?.sessionNote?.description,
          tags: res?.sessionNote?.tag ? [res.sessionNote.tag] : [],
        });
      },
    },
  );

  // Mutation for updating
  const mutation = useMutation(updateSessionNote, {
    onSuccess: (res) => {
      antdMessage.success(res?.message);
      form.resetFields();
      onClose();
      refetch();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

 const handleSaveChanges = async () => {
    const formData = await form.validateFields();
    if (!noteId) return;

    mutation.mutate({
      id: noteId,
      title: formData.title,
      description: formData.description,
      tag: formData.tags?.[0],
    });
  };
  const handleCancel = () => {
    form.resetFields();
    onClose();
  };
  return (
    <Modal
      open={open}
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
      {isLoading ? (
        <div className="flex justify-center items-center py-10">
          <Spin />
        </div>
      ) : (
        <>
          <Form form={form} layout="vertical" className="!space-y-[24px]">
            <Form.Item
              name="title"
              label={(
                <span className="font-[500] text-[#000] text-[14px] leading-[16px] !mb-[10px]">
                  Title
                </span>
              )}
              rules={[{ required: true, message: 'Please enter a title' }]}
              className="!m-0"
            >
              <Input className="w-full px-[14px] py-[19px] font-[500] text-[#000] text-[14px] leading-[16px] bg-[#fff] border-[1px] border-solid border-[#D5D5D5] rounded-[4.5px]" />
            </Form.Item>

            <Form.Item
              name="description"
              label={(
                <span className="font-[500] text-[#000] text-[14px] leading-[16px] !mb-[10px]">
                  Description
                </span>
              )}
              rules={[{ required: true, message: 'Please enter a description' }]}
              className="!m-0"
            >
              <TextArea
                rows={4}
                className="w-full px-[14px] py-[22px] font-[500] text-[#000] text-[14px] leading-[16px] bg-[#fff] border-[1px] border-solid border-[#D5D5D5] rounded-[4.5px]"
              />
            </Form.Item>

            <Form.Item
              name="tags"
              rules={[{ required: true, message: 'Please enter a tag' }]}
              label={(
                <span className="font-[500] text-[#000] text-[14px] leading-[16px] !mb-[10px]">
                  Tag
                </span>
              )}
              className="mb-6"
            >
              <TagsInput form={form} />
            </Form.Item>
          </Form>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-[40px]">
            <Button
              onClick={onClose}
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
        </>
      )}
    </Modal>
  );
}
