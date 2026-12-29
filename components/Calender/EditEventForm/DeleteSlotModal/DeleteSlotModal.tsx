import {
  Input, Modal, Radio, message,
} from 'antd';
import { RadioChangeEvent } from 'antd/lib';
import React, { Dispatch, SetStateAction, useState } from 'react';
import { useMutation } from 'react-query';
import { deleteSlots } from '../../../../services/slot.utils';

function DeleteSlotModal({
  isModalOpen,
  setIsModalOpen,
  slotId,
  slotDate,
  setIsEditModalVisible,
  refetch,
  slotTypeValue,
  slotStartTime,
  slotEndTime,
}: {
  isModalOpen: boolean;
  setIsModalOpen: (value: boolean) => void;
  slotId: number;
  slotDate: string;
  slotTypeValue: string;
  setIsEditModalVisible: Dispatch<SetStateAction<boolean>>;
  refetch: () => void;
  slotStartTime: string;
  slotEndTime: string;
}) {
  const [value, setValue] = useState<string>('Only this');
  const [reason, setReason] = useState<string | undefined>(undefined);
  const [reasonError, setReasonError] = useState<boolean>(false);
  const [thisAndFollowing, setThisAndFollowing] = useState<boolean>(false);
  const { mutate, isLoading } = useMutation(
    ({
      slotId: sId,
      deleteTill,
      slotDate: sDate,
      slotStartTime: sStartTime,
      slotEndTime: sEndTime,
    }: {
      slotId: number;
      deleteTill: string;
      slotDate: string;
      slotStartTime: string;
      slotEndTime: string;
    }) => deleteSlots({
      slotId: sId,
      deleteTill,
      slotDate: sDate,
      slotStartTime: sStartTime,
      slotEndTime: sEndTime,
      reason,
    }),
    {
      onSuccess: () => {
        message.success({
          content: 'Slot deleted successfully!',
          style: {
            marginTop: '55px',
          },
        });
        refetch();
        setIsModalOpen(false);
        setIsEditModalVisible(false);
      },
      onError: (error: any) => {
        if (error?.response?.data?.message === 'Reason is required!') {
          setThisAndFollowing(true);
        } else {
          message.error({
            content: error?.response?.data?.message,
            style: {
              width: 600,
              margin: 'auto',
              textAlign: 'center',
              marginTop: '55px',
            },
          });
        }
      },
    },
  );

  const handleOk = () => {
    if (thisAndFollowing && !reason) {
      setReasonError(true);
    } else {
      mutate({
        deleteTill: value,
        slotId,
        slotDate,
        slotStartTime,
        slotEndTime,
      });
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const onChange = (e: RadioChangeEvent) => {
    setValue(e.target.value);
  };

  return (
    <div className="w-full">
      <Modal
        centered
        className="deleteModal"
        title="Delete Slot"
        closable
        open={isModalOpen}
        onOk={handleOk}
        okButtonProps={{ disabled: isLoading, loading: isLoading }}
        onCancel={handleCancel}
      >
        {thisAndFollowing && (
          <div className="w-full h-full flex flex-col justify-center items-center mb-2">
            <Input.TextArea
              className="mt-2 max-h-[200px]"
              placeholder="Please provide a reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            {reasonError

              && (
                <div className="flex w-full h-full justify-start text-start pl-2 ">
                  <p className="flex justify-start text-red-600 mt-1">Please add a reason!</p>
                </div>
              )}
          </div>
        )}
        <Radio.Group
          onChange={onChange}
          className="flex flex-col"
          value={value}
        >
          <Radio value="Only this">Only this</Radio>
          {slotTypeValue === 'MEETING'
            || slotTypeValue === 'INTERVIEW' ? null : (
            // eslint-disable-next-line react/jsx-indent
            <Radio value="This & followings">This & following</Radio>
          )}
        </Radio.Group>
      </Modal>
    </div>
  );
}
export default DeleteSlotModal;
