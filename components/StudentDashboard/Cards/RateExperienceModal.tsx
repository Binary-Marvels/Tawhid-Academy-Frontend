// RateExperienceModal.tsx
import React, { useState, useEffect } from 'react';
import {
 Modal, Button, Input, message,
} from 'antd';
import { useMutation } from 'react-query';
import { systemRating } from '../../../services/rating';

const { TextArea } = Input;

const RATINGS = [
  { emoji: '😔', label: 'Bad', value: 'BAD' },
  { emoji: '😊', label: 'Good', value: 'GOOD' },
  { emoji: '😍', label: 'Love it', value: 'LOVE_IT' },
];

interface RateExperienceModalProps {
  open: boolean;
  onClose: () => void;
}

export default function RateExperienceModal({ open, onClose }: RateExperienceModalProps) {
  const [selected, setSelected] = useState<string>('');
  const [feedback, setFeedback] = useState('');

  const { mutate, isLoading } = useMutation(
    // eslint-disable-next-line max-len, @typescript-eslint/no-shadow
    ({ selected, feedback }: { selected: string; feedback: string }) => systemRating(selected, feedback),
    {
      onSuccess: (response: any) => {
        const responseMessage = response?.message || 'Submitted successfully';
        message.success({
          content: responseMessage,
          style: { marginTop: '55px' },
        });
        setSelected('');
        setFeedback('');
        onClose();
      },
      onError: (err: { response: { data: { message: string } } }) => {
        const errorMessage = err?.response?.data?.message || 'An error occurred';
        message.error({
          content: errorMessage,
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

  // Reset state whenever the modal is closed
  useEffect(() => {
    if (!open) {
      setSelected('');
      setFeedback('');
    }
  }, [open]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={520}
      centered
      closable={false}
      style={{ maxWidth: '95vw' }}
      styles={{
        body: { padding: '28px 24px' },
        content: { borderRadius: '12px', padding: 0 },
      }}
    >
      {/* Header */}
      <div className="flex flex-col items-center gap-2 w-full mb-6">
        <span className="font-medium text-[18px] text-black text-center">
          How is Your Tawhid Academy Experience
        </span>
        <span className="text-[12px] text-black opacity-70 text-center">
          Share your feedback about Tawhid Academy platform
        </span>
      </div>

      {/* Emoji Ratings */}
      <div className="flex justify-center items-center gap-3 w-full">
        {RATINGS.map((r) => {
          const isActive = selected === r.value;
          return (
            <Button
              key={r.label}
              onClick={() => setSelected(r.value)}
              className="flex flex-row items-center bg-white rounded-[5px] cursor-pointer px-[9px] py-[8px] gap-[7px]"
              style={{
                width: '110px',
                height: '32px',
                border: isActive ? '1px solid #F1AB16' : '1px solid #D1D1D6',
                background: isActive ? 'rgba(19,116,81,0.08)' : '#FFFFFF',
              }}
            >
              <span className="text-[16px] leading-[16px]">{r.emoji}</span>
              <span className="font-roboto font-medium text-[16px] leading-[16px] text-black">
                {r.label}
              </span>
            </Button>
          );
        })}
      </div>

      {/* Feedback TextArea */}
      <div className="w-full mt-4">
        <TextArea
          value={feedback}
          showCount
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Write your feedback..."
          className="w-full !resize-none outline-none h-[120px] bg-transparent text-[13px] text-black opacity-75"
          style={{ resize: 'none' }}
        />
      </div>

      {/* Buttons */}
      <div className="flex flex-row gap-4 mt-6">
        <Button
          onClick={onClose}
          className="flex-1 !h-[40px] !rounded-[6px] font-medium text-[14px]"
        >
          Cancel
        </Button>

        <Button
          className="flex-1 rounded-[6px] transition-all duration-200"
          style={{
            height: '40px',
            background: selected && feedback.trim() ? '#F1AB16' : '#A0A0A0',
            border: 'none',
          }}
          onClick={() => mutate({ selected, feedback })}
          disabled={isLoading || !selected || !feedback.trim()}
        >
          <span className="text-white font-medium text-[14px]">Submit Review</span>
        </Button>
      </div>
    </Modal>
  );
}
