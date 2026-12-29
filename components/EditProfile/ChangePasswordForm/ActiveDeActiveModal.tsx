import {
 Button, message, Modal, Popconfirm, Spin, Input,
} from 'antd';
import React, { Dispatch, SetStateAction, useState } from 'react';
import { useMutation } from 'react-query';
import moment from 'moment-timezone';
import TransferClassesModal from '../../Shared/TransferClassesModal/TransferClassesModal';
import { deleteStudentSlots } from '../../../services/slot.utils';
import { useStore } from '../../../store/store';

function ActiveDeActiveModal({
  isModalOpen,
  setIsModalOpen,
  activeDeactiveErrorMessage,
  getUserByIdData,
  confirmArchive,
}: {
  isModalOpen: boolean;
  activeDeactiveErrorMessage: string | null;
  getUserByIdData: any;
  confirmArchive?: any;
  setIsModalOpen: Dispatch<SetStateAction<boolean>>;
}) {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [newReason, setReason] = useState('');

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  // For opening the transfer class modal
  const showTransferModal = () => {
    setIsTransferModalOpen(true);
  };

  const { mutate, isLoading } = useMutation(
    ({ userId, deleteFrom, reason }:
{ userId: number; deleteFrom: string; reason: string }) => deleteStudentSlots({
        userId,
        deleteFrom,
        reason,
        timezone: selectedTimezone,
      }),
    {
      onSuccess: () => {
        message.success({
          content: 'Slot deleted successfully!',
          style: {
            marginTop: '55px',
          },
        });
        confirmArchive();
        setIsModalOpen(false);
      },
      onError: (error: any) => {
        message.error({
          content: error?.response?.data?.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );

  const confirm = () => {
    const timezone = getUserByIdData?.user?.Student?.timezone.split('-')[0]
      || getUserByIdData?.user?.Teacher?.timezone.split('-')[0]
      || getUserByIdData?.timezone.split('-')[0];
    const deleteFrom = moment().startOf('day').tz(timezone).startOf('day')
.utc()
.format();

    // Assuming 'mutate' is your deletion function and needs to be called here
    mutate({
      userId: getUserByIdData?.user?.id || getUserByIdData?.id,
      deleteFrom,
      reason: newReason,
    });
  };

  return (
    <>
      <Modal title={false} open={isModalOpen} footer={false} centered onCancel={handleCancel}>
        <Spin spinning={isLoading} className="flex justify-center items-center w-full h-full">
          <div className="flex flex-col justify-center items-center w-full">
            <h2 className="text-center pt-10">{activeDeactiveErrorMessage}</h2>
            <div className="flex w-full pt-6 justify-end items-center pr-7">
              <Popconfirm
                title={(
                  <>
                    <p>Are you sure to delete all classes?</p>
                    <Input.TextArea
                      className="mt-2"
                      placeholder="Please provide a newReason"
                      value={newReason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                  </>
                )}
                onConfirm={confirm}
                okButtonProps={{ disabled: !newReason }}
                okText="Yes"
                cancelText="No"
              >
                <Button danger type="primary">
                  Delete All Slots
                </Button>
              </Popconfirm>

              {(getUserByIdData?.role === 'TEACHER'
                || getUserByIdData?.user?.role === 'TEACHER') && (
                <Button type="primary" className="ml-2" onClick={showTransferModal}>
                  Transfer All Slots
                </Button>
              )}
            </div>
          </div>
        </Spin>
      </Modal>
      {isTransferModalOpen
        && (getUserByIdData?.user?.role === 'TEACHER'
          || getUserByIdData?.role === 'TEACHER'
          || getUserByIdData?.role === 'STUDENT'
          || getUserByIdData?.user?.role === 'STUDENT') && (
          <TransferClassesModal
            reason="true"
            teacherId={getUserByIdData?.user?.id || getUserByIdData?.id}
            teacherRole={getUserByIdData?.user?.role || getUserByIdData?.role}
            isModalOpen={isTransferModalOpen}
            setIsModalOpen={setIsTransferModalOpen}
          />
        )}
    </>
  );
}

ActiveDeActiveModal.defaultProps = {
  confirmArchive: () => {},
};

export default ActiveDeActiveModal;
