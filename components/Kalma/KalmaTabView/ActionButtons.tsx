import { CheckOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, message as antdMessage } from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import { completeKalma, retakeKalma } from '../../../services/kalma.service';

function ActionButtons({
  currentKalma,
  slotId,
  refetch,
  kalmasRefetch,
}: {
  currentKalma: any;
  // eslint-disable-next-line react/require-default-props
  slotId?: number | string;
  refetch: any;
  kalmasRefetch: any;
}) {
  const { mutate: completeMutate, isLoading: completeIsLoading } = useMutation(completeKalma, {
    onSuccess: () => {
      refetch();
      kalmasRefetch();
      antdMessage.success('Kalma Completed successfully');
    },
    onError: (err: { response: { data: { message: string } } }) => {
      message.error(err?.response?.data?.message || 'Failed to Complete kalma');
    },
  });

  const { mutate: retakeMutate, isLoading: retakeIsLoading } = useMutation(retakeKalma, {
    onSuccess: () => {
      refetch();
      kalmasRefetch();
      antdMessage.success('Kalma Retake successfully');
    },
    onError: (err: { response: { data: { message: string } } }) => {
      message.error(err?.response?.data?.message || 'Failed to Retake kalma');
    },
  });

  return (
    <div className="flex items-center justify-end gap-[10px] flex-wrap w-full tabletminSm:w-auto minTabletlg:w-full">
      {currentKalma?.status === 'COMPLETED' ? (
        <Button
          icon={<SyncOutlined />}
          style={{ background: '#F04438', border: 'none' }}
          className="!text-white !rounded-[10px] !font-semibold !text-[16px] !h-[50px] !px-[22px] w-full"
          loading={retakeIsLoading}
          onClick={() => retakeMutate({
              lessonAttemptId: currentKalma?.lessonAttemptId,
              slotId,
              kalmaAttemptId: currentKalma?.kalmaAttemptId,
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
              kalmaId: currentKalma?.id,
              lessonAttemptId: currentKalma?.lessonAttemptId,
              slotId,
              kalmaAttemptId: currentKalma?.kalmaAttemptId,
            })}
        >
          Mark as Memorised
        </Button>
      )}
    </div>
  );
}

export default ActionButtons;
