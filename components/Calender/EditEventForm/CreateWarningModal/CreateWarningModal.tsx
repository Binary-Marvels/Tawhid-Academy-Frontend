import { CloseOutlined } from '@ant-design/icons';
import {
 Button, Divider, Form, Input, message, Modal, Select,
} from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { CreateWarning } from '../../../../services/dashboard';
import SlotWarningHistoryTable from '../SlotWarningHistoryTable/SlotWarningHistoryTable';

function CreateWarningModal({
  isCreateWarningModalOpen,
  setIsCreateWarningModalOpen,
  editableEvent,
}: any) {
  const [form] = Form.useForm();
  const { mutate, isLoading } = useMutation((data: any) => CreateWarning(data), {
    onSuccess: (res: any) => {
      setIsCreateWarningModalOpen(false);

      message.success({
        content: res?.message,
        style: {
          marginTop: '55px',
        },
      });
    },
    onError: (err: any) => {
      message.error({
        content: err?.response?.data?.message,
        style: {
          width: 600,
          margin: 'auto',
          textAlign: 'center',
          marginTop: '55px',
        },
      });
    },
  });
  const onFinish = (val: any) => {
    const teacher = editableEvent?.extendedProps?.users?.find(
      (user: any) => user.role === 'TEACHER',
    );
    const student = editableEvent?.extendedProps?.users?.find(
      (user: any) => user.role === 'STUDENT',
    );
    mutate({
      reason: val?.reason,
      remarks: val?.remarks,
      final: val?.final,
      slotId: editableEvent?.extendedProps?.parentSlotId,
      teacherId: teacher?.id,
      studentId: student?.id,
    });
  };

  return (
    <div className="flex justify-center items-center w-full h-full">
      <Modal
        title={false}
        open={isCreateWarningModalOpen}
        centered
        // onCancel={closeEditModal}
        footer={null}
        closable={false}
        className="EventModal relative"
      >
        <Form
          onFinish={onFinish}
          disabled={isLoading}
          autoComplete="new-password"
          form={form}
          className="warningForm"
          layout="vertical"
        >
          <div className="flex justify-center items-center w-full flex-col">
            <div className="flex justify-end items-center w-full mt-[5px] mr-[10px] gap-x-2">
              <Button className="flex justify-center items-center hover:!bg-close_btn_color hover:!border-close_btn_color hover:!text-[#fff] bg-transparent w-[30px] h-[30px] cursor-pointer">
                <CloseOutlined onClick={() => setIsCreateWarningModalOpen(false)} />
              </Button>
            </div>
          </div>
          <Divider className="my-2" />
          <Form.Item
            label={<strong className="w-[50px] text-start">Reason</strong>}
            name="reason"
            className="w-full px-5 justify-between flex items-center"
            rules={[{ required: true, message: 'Please select a reason' }]}
          >
            {/* <strong className="w-full max-w-[20%]">Reason:</strong> */}
            <Select
              placeholder="Select a reason"
              className="!shadow-none !outline-none w-full "
              style={{ width: '100%', height: '40px', padding: '0px' }}
              options={[
                {
                  label: 'Teachers camera was off',
                  value: 'Teachers camera was off',
                },
                {
                  label: ' Background was not set properly',
                  value: ' Background was not set properly',
                },
                {
                  label: 'Teacher took break in the middle of class',
                  value: 'Teacher took break in the middle of class',
                },
                {
                  label: 'Not Responding to students',
                  value: 'Not Responding to students',
                },
                {
                  label: 'Teacher Using mobile Phone',
                  value: 'Teacher Using mobile Phone',
                },
                {
                  label: 'Disconnect from class',
                  value: 'Disconnect from class',
                },
                {
                  label: 'Low voice',
                  value: 'Low voice',
                },
                {
                  label: 'Slow internet',
                  value: 'Slow internet',
                },
                {
                  label: 'Using Whats app during class',
                  value: 'Using Whats app during class',
                },
                {
                  label: 'Not using 3D paints in class',
                  value: 'Not using 3D paints in class',
                },
                {
                  label: 'Rude with student',
                  value: 'Rude with student',
                },
                {
                  label: 'Teacher was late to start class',
                  value: 'Teacher was late to start class',
                },
                {
                  label: 'Sleeping or unconscious',
                  value: 'Sleeping or unconscious',
                },
                {
                  label: 'Not attentive to correct the student',
                  value: 'Not attentive to correct the student',
                },
                {
                  label: 'Browsing unnecessary websites',
                  value: 'Browsing unnecessary websites',
                },
                {
                  label: 'Session Ended earlier by teacher',
                  value: 'Session Ended earlier by teacher',
                },
                {
                  label: 'Background Noise from teacher end',
                  value: 'Background Noise from teacher end',
                },
                {
                  label: 'Not using Tawhid Academy curriculum',
                  value: 'Not using Tawhid Academy curriculum',
                },
                {
                  label: "Teacher didn't not take students assessment",
                  value: "Teacher didn't not take students assessment",
                },
                {
                  label: "Teacher didn't start the activity",
                  value: "Teacher didn't start the activity",
                },
                {
                  label: 'Delay in screen sharing',
                  value: 'Delay in screen sharing',
                },
                {
                  label: 'Teacher time wasting',
                  value: 'Teacher time wasting',
                },
                {
                  label: 'Teacher having irrelevant discussion',
                  value: 'Teacher having irrelevant discussion',
                },
                {
                  label: 'Others',
                  value: 'Others',
                },
              ]}
            />
          </Form.Item>
          <Divider className="my-3" />
          <Form.Item
            label={<strong className="w-[50px] text-start">Final</strong>}
            name="final"
            className="w-full px-5 justify-between flex items-center"
            rules={[{ required: true, message: 'Please select an option' }]}
            initialValue={false}
          >
            <Select
              className="!shadow-none !outline-none w-full"
              style={{ width: '100%', height: '40px', padding: '0px' }}
              options={[
                { label: 'Yes', value: true },
                { label: 'No', value: false },
              ]}
            />
          </Form.Item>
          <Divider className="my-3" />
          <Form.Item
            label={<strong className="w-[60px] text-start">Remarks</strong>}
            name="remarks"
            className="w-full px-5 justify-between flex items-center"
          >
            <Input.TextArea className="w-full !min-h-[100px]" />
          </Form.Item>
          <strong className="ml-5 my-2 inline-block text-text_color">Warning History</strong>
          <SlotWarningHistoryTable teacherId={editableEvent?.extendedProps?.users[0].id} />

          <Form.Item className="w-full text-end">
            <Button
              key="submit"
              type="primary"
              onClick={() => form.submit()}
              loading={isLoading}
              className="mb-2 mr-2"
            >
              Create
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default CreateWarningModal;
