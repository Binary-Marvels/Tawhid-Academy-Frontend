import React, { useRef } from 'react';
import {
  Drawer, Input, Radio, Spin,
} from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { SETTINGS_SEARCH, SettingsListHeader } from './SettingsShared';
import useIntersectionObserver from '../../../hooks/useIntersectionObserver';

function ReciterDrawer({
  open,
  reciters,
  hasMore,
  isLoadingMore,
  onLoadMore,
  selectedOptionId,
  search,
  onSearchChange,
  onClose,
  onSelect,
}: {
  open: boolean;
  reciters: any[];
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  selectedOptionId: number;
  search: string;
  onSearchChange: (value: string) => void;
  onClose: () => void;
  onSelect: (reciterId: number) => void;
}) {
  const loadMoreRef = useRef<HTMLDivElement>(null);
  useIntersectionObserver({
    target: loadMoreRef,
    onIntersect: onLoadMore,
    enabled: open && hasMore && !isLoadingMore,
    threshold: 0,
  });

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="right"
      closable={false}
      width="100%"
      mask={false}
      getContainer={false}
      rootStyle={{ position: 'absolute' }}
      zIndex={10}
      styles={{
        wrapper: { boxShadow: 'none' },
        content: { borderRadius: 0, padding: 0, overflow: 'hidden' },
        body: { padding: 0 },
      }}
    >
      <div className="h-full flex flex-col bg-white">
        <SettingsListHeader title="Reciter" onBack={onClose} closeLabel="Close reciter selection" />

        <div className="shrink-0 px-[13px] pt-[12px] pb-[8px]">
          <Input
            prefix={<SearchOutlined className="text-[16px] text-[#666666]" />}
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search Reciter"
            aria-label="Search reciters"
            allowClear
            className={SETTINGS_SEARCH}
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-[13px] pb-[16px]">
          <Radio.Group
            value={selectedOptionId}
            onChange={(event) => onSelect(event.target.value)}
            className="!flex !w-full !flex-col"
          >
            {!reciters.length && !isLoadingMore && (
              <span className="pt-[8px] text-[15px] text-[#666666]">No reciters found</span>
            )}
            {reciters.map((option) => (
              <Radio
                key={option.id}
                value={option.id}
                className="!m-0 !flex !w-full !items-center !py-[9px] [&_.ant-radio+span]:!flex-1 [&_.ant-radio+span]:!min-w-0 [&_.ant-radio+span]:!pl-[10px] [&_.ant-radio+span]:!pr-0 [&_.ant-radio-checked_.ant-radio-inner]:!border-[#008484] [&_.ant-radio-checked_.ant-radio-inner]:!bg-[#008484]"
              >
                <span className="flex w-full min-w-0 items-center justify-between gap-[10px]">
                  <span className="min-w-0 flex-1 truncate text-[15px] leading-[20px] text-[#1E293B]">
                    {option.name}
                  </span>
                  <span className="flex shrink-0 items-center gap-[6px]">
                    {option.beta && (
                      <span className="rounded-full bg-[#FFF4E5] px-[9px] py-[3px] text-[12px] leading-[16px] text-[#9A5B00]">
                        Beta
                      </span>
                    )}
                    <span className="rounded-full bg-[#F4F5F6] px-[10px] py-[3px] text-[12px] leading-[16px] text-[#666666]">
                      {option.style?.name}
                    </span>
                  </span>
                </span>
              </Radio>
            ))}
          </Radio.Group>
          <div ref={loadMoreRef} className="w-full min-h-[1px] flex justify-center">
            {isLoadingMore && <Spin />}
          </div>
        </div>
      </div>
    </Drawer>
  );
}

export default ReciterDrawer;
