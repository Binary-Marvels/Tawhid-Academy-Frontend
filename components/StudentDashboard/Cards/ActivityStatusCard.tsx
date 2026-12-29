/* eslint-disable react/require-default-props */
import React from 'react';
import { Button, Image } from 'antd';
import { CheckOutlined, StarFilled } from '@ant-design/icons';
import TAG_COLORS from '../../../utils/sessionNoteTagColors';

export type ActivityCardStatus = 'COMPLETED' | 'ASSIGNED';

const STATUS_CONFIG: Record<ActivityCardStatus, {
  accent: string;
  cardBg: string;
  cardBorder: string;
  buttonBg: string;
  buttonBorder: string;
  label: string;
}> = {
  COMPLETED: {
    accent: '#13B23B',
    cardBg: 'rgba(19, 178, 59, 0.05)',
    cardBorder: 'rgba(19, 178, 59, 0.2)',
    buttonBg: 'rgba(19, 178, 59, 0.1)',
    buttonBorder: '#13B23B',
    label: 'Completed',
  },
  ASSIGNED: {
    accent: '#F79029',
    cardBg: 'rgba(247, 144, 41, 0.05)',
    cardBorder: 'rgba(142, 142, 147, 0.2)',
    buttonBg: 'rgba(247, 144, 41, 0.1)',
    buttonBorder: '#F79029',
    label: 'In Progress',
  },
};

function getTagColor(tag: string): string {
  let hash = 0;
  const key = tag.trim().toLowerCase();
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) % 1000000;
  }
  return TAG_COLORS[hash % TAG_COLORS.length];
}

function StatusIcon({ checked, color }: { checked: boolean; color: string }) {
  if (checked) {
    return (
      <div
        className="flex items-center justify-center shrink-0"
        style={{
          width: 12, height: 12, borderRadius: '50%', background: '#029385',
        }}
      >
        <CheckOutlined style={{ fontSize: 7, color: '#FFFFFF' }} />
      </div>
    );
  }
  return (
    <span
      className="w-[12px] h-[12px] rounded-full shrink-0"
      style={{ border: `1.5px solid ${color}`, background: 'transparent' }}
    />
  );
}

export interface ActivityStatusCardProps {
  title: string;
  imageSrc: string;
  points?: number;
  type?: string;
  date: string;
  status: ActivityCardStatus;
  onAction: () => void;
}

function ActivityStatusCard({
  title, imageSrc, points, type, date, status, onAction,
}: ActivityStatusCardProps) {
  const config = STATUS_CONFIG[status];
  const tagColor = type?.trim() ? getTagColor(type) : undefined;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onAction}
      onKeyDown={(e) => e.key === 'Enter' && onAction()}
      className="w-full flex flex-col rounded-[10px] p-[15px] gap-[12px] cursor-pointer"
      style={{ background: config.cardBg, border: `1px solid ${config.cardBorder}` }}
    >
      <div className="w-full flex items-start gap-[10px]">
        <div className="relative shrink-0" style={{ width: 83, height: 96 }}>
          <Image
            src={imageSrc}
            alt={title}
            preview={false}
            width="100%"
            height="100%"
            style={{ objectFit: 'cover', borderRadius: 10 }}
          />
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-[7px]">
          <h3
            className="m-0 line-clamp-2 font-semibold text-[14px] leading-[18px] text-black"
            style={{ fontFamily: 'Roboto, sans-serif' }}
          >
            {title}
          </h3>
          <div className="flex items-center gap-1 shrink-0">
            <StarFilled style={{ color: '#FBB540', fontSize: 12 }} />
            <span className="text-[12px] leading-[14px] text-black whitespace-nowrap">
              {points ?? 0}
              {' '}
              Points
            </span>
          </div>
          {type && tagColor && (
            <span
              className="rounded-[5px] px-[8px] py-[3px] text-[10px] leading-[12px] text-center shrink-0 self-start"
              style={{
                background: `${tagColor}1F`,
                border: `0.5px solid ${tagColor}`,
                color: tagColor,
              }}
            >
              {type}
            </span>
          )}
        </div>
      </div>

      <div className="w-full flex flex-col gap-[8px]">
        <div className="flex items-center gap-[5px]">
          <StatusIcon checked={status === 'COMPLETED'} color={config.accent} />
          <span className="text-[12px] leading-[14px] text-black">{config.label}</span>
        </div>
        {status === 'COMPLETED' && (
          <div className="flex items-center gap-[5px]">
            <Image
              src="/assets/icons/calndr.svg"
              alt="date"
              width={11}
              height={12}
              preview={false}
              style={{ display: 'block' }}
            />
            <span className="text-[10px] leading-[16px] text-black truncate">{date}</span>
          </div>
        )}
      </div>

      <Button
        onClick={(e) => {
          e.stopPropagation();
          onAction();
        }}
        className="w-full !h-[25px] !rounded-[5px] !flex !items-center !justify-center !gap-[5px] !text-[12px] !font-medium !shadow-none"
        style={{
          background: config.buttonBg,
          border: `0.5px solid ${config.buttonBorder}`,
          color: config.accent,
        }}
      >
        View Activity
      </Button>
    </div>
  );
}

export default ActivityStatusCard;
