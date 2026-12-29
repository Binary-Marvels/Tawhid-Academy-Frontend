/* eslint-disable react/require-default-props */
import React from 'react';
import { Button, Image } from 'antd';
import { CaretRightOutlined, ReadOutlined, StarFilled } from '@ant-design/icons';

export type DuaCardStatus = 'COMPLETED' | 'ASSIGNED';

const STATUS_CONFIG: Record<DuaCardStatus, {
  accent: string;
  cardBg: string;
  cardBorder: string;
  badgeBg: string;
  badgeBorder: string;
  buttonBg: string;
  buttonBorder: string;
  label: string;
  buttonLabel: string;
  topIcon: React.ReactNode;
}> = {
  COMPLETED: {
    accent: '#13B23B',
    cardBg: 'rgba(19, 178, 59, 0.05)',
    cardBorder: 'rgba(19, 178, 59, 0.2)',
    badgeBg: 'rgba(19, 178, 59, 0.15)',
    badgeBorder: '#13B23B',
    buttonBg: 'rgba(19, 178, 59, 0.1)',
    buttonBorder: '#13B23B',
    label: 'Completed',
    buttonLabel: 'Read',
    topIcon: (
      <Image src="/assets/icons/completed.svg" alt="Completed" width={22} height={22} preview={false} />
    ),
  },
  ASSIGNED: {
    accent: '#FFB725',
    cardBg: 'rgba(255, 183, 37, 0.07)',
    cardBorder: 'rgba(255, 183, 37, 0.3)',
    badgeBg: 'rgba(255, 183, 37, 0.15)',
    badgeBorder: '#FFB725',
    buttonBg: 'rgba(255, 183, 37, 0.1)',
    buttonBorder: '#FFB725',
    label: 'In Progress',
    buttonLabel: 'Learn',
    topIcon: (
      <Image src="/assets/icons/pause.svg" alt="In Progress" width={18} height={18} preview={false} />
    ),
  },
};

export interface DuaStatusCardProps {
  title: string;
  imageSrc: string;
  points?: number;
  date: string;
  status: DuaCardStatus;
  onAction: () => void;
}

function DuaStatusCard({
  title, imageSrc, points, date, status, onAction,
}: DuaStatusCardProps) {
  const config = STATUS_CONFIG[status];
  const ActionIcon = status === 'COMPLETED' ? ReadOutlined : CaretRightOutlined;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onAction}
      onKeyDown={(e) => e.key === 'Enter' && onAction()}
      className="relative w-full flex flex-col rounded-[10px] overflow-hidden cursor-pointer"
      style={{ background: config.cardBg, border: `1px solid ${config.cardBorder}` }}
    >
      {config.topIcon && (
        <div className="absolute top-2 left-2 z-10">
          {config.topIcon}
        </div>
      )}

      <div className="relative w-full h-[135px] shrink-0">
        <Image
          src={imageSrc}
          alt={title}
          preview={false}
          width="100%"
          height="100%"
          style={{ objectFit: 'cover' }}
        />
      </div>

      <div className="flex flex-col gap-[10px] px-[15px] pt-[10px] pb-[15px]">
        <h3
          className="m-0 truncate font-semibold text-[14px] leading-[18px] text-black"
          style={{ fontFamily: 'Roboto, sans-serif' }}
        >
          {title}
        </h3>

        <div className="w-full flex items-center justify-between gap-[7px]">
          <div className="flex items-center gap-1 shrink-0">
            <StarFilled style={{ color: '#FBB540', fontSize: 12 }} />
            <span className="text-[12px] leading-[14px] text-black whitespace-nowrap">
              {points ?? 0}
              {' '}
              Points
            </span>
          </div>

          <span
            className="rounded-[5px] px-[5px] py-[3px] text-[10px] leading-[12px] shrink-0"
            style={{
              background: config.badgeBg,
              border: `0.5px solid ${config.badgeBorder}`,
              color: config.accent,
            }}
          >
            {config.label}
          </span>
        </div>

        {status === 'COMPLETED' && (
          <div className="w-full flex items-center gap-[5px]">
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

        <Button
          onClick={(e) => {
            e.stopPropagation();
            onAction();
          }}
          icon={<ActionIcon style={{ fontSize: 12 }} />}
          className="w-full !h-[25px] !rounded-[5px] !flex !items-center !justify-center !gap-[5px] !text-[12px] !font-medium !shadow-none"
          style={{
            background: config.buttonBg,
            border: `0.5px solid ${config.buttonBorder}`,
            color: config.accent,
          }}
        >
          {config.buttonLabel}
        </Button>
      </div>
    </div>
  );
}

export default DuaStatusCard;
