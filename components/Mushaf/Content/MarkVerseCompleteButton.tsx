import React, { useState } from 'react';
import { Button, Popconfirm } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import useMushafStore from '../../../store/mushafStore';

// "Mark as completed" on a verse not read yet, in a teacher's session only.
// Completing cannot be undone, so it asks first.
function MarkVerseCompleteButton({ verseKey }: { verseKey: string }) {
  const markVerseComplete = useMushafStore((state) => state.markVerseComplete);
  const [isSaving, setIsSaving] = useState(false);

  if (!markVerseComplete) return null;

  const markComplete = async () => {
    setIsSaving(true);
    try {
      await markVerseComplete(verseKey);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Popconfirm
      title={`Mark verse ${verseKey} as completed?`}
      description={(
        <span className="block max-w-[260px]">
          {Number(verseKey.split(':')[1]) > 1
            && 'Earlier verses of this surah that are not completed yet are marked too. '}
          The student&apos;s progress is updated. This cannot be undone.
        </span>
      )}
      okText="Mark completed"
      cancelText="Cancel"
      okButtonProps={{ className: '!bg-[#F1AB16]' }}
      onConfirm={markComplete}
    >
      <Button
        type="text"
        loading={isSaving}
        aria-label={`Mark verse ${verseKey} as completed`}
        icon={<CheckCircleOutlined className="text-[13px]" />}
        className="!h-[24px] !px-[8px] !flex !items-center !gap-[4px] !rounded-full !border !border-solid !border-[#F1AB16] !bg-white hover:!bg-[#FDF3DC] !text-[12px] !leading-[14px] !font-medium !text-[#F1AB16] !shadow-none"
      >
        Mark as completed
      </Button>
    </Popconfirm>
  );
}

export default MarkVerseCompleteButton;
