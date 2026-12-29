import { CheckOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, message as antdMessage } from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import { completeDua, retakeDua } from '../../../services/dua.service';

function ActionButtons({
  currentDua,
  slotId,
  refetch,
  duasRefetch,
}: {
  currentDua: any;
  // eslint-disable-next-line react/require-default-props
  slotId?: number | string;
  refetch: any;
  duasRefetch: any;
}) {
  const { mutate: completeMutate, isLoading: completeIsLoading } = useMutation(completeDua, {
    onSuccess: () => {
      refetch();
      duasRefetch();
      antdMessage.success('Dua Completed successfully');
    },
    onError: (err: { response: { data: { message: string } } }) => {
      message.error(err?.response?.data?.message || 'Failed to Complete dua');
    },
  });

  const { mutate: retakeMutate, isLoading: retakeIsLoading } = useMutation(retakeDua, {
    onSuccess: () => {
      refetch();
      duasRefetch();
      antdMessage.success('Dua Retake successfully');
    },
    onError: (err: { response: { data: { message: string } } }) => {
      message.error(err?.response?.data?.message || 'Failed to Retake dua');
    },
  });

  return (
    <div className="flex items-center justify-end gap-[10px] flex-wrap w-full tabletminSm:w-auto minTabletlg:w-full">
      {currentDua?.status === 'COMPLETED' ? (
        <Button
          icon={<SyncOutlined />}
          style={{ background: '#F04438', border: 'none' }}
          className="!text-white !rounded-[10px] !font-semibold !text-[16px] !h-[50px] !px-[22px] w-full"
          loading={retakeIsLoading}
          onClick={() => retakeMutate({
              lessonAttemptId: currentDua?.lessonAttemptId,
              slotId,
              duaAttemptId: currentDua?.duaAttemptId,
            })}
        >
          Retake
        </Button>
      ) : (
        <Button
          icon={<CheckOutlined />}
          style={{ background: '#F7941D', border: 'none' }}
          className="!text-white !rounded-[10px] !font-semibold !text-[16px] !h-[50px] !px-[22px] w-full"
          loading={completeIsLoading}
          onClick={() => completeMutate({
              duaId: currentDua?.id,
              lessonAttemptId: currentDua?.lessonAttemptId,
              slotId,
              duaAttemptId: currentDua?.duaAttemptId,
            })}
        >
          Mark as Memorised
        </Button>
      )}
    </div>
  );
}

export default ActionButtons;
