import React, { useEffect, useRef, useState } from 'react';
import { Button, Image } from 'antd';
import { DownOutlined, UpOutlined } from '@ant-design/icons';
import SettingsDrawer from '../Settings/SettingsDrawer';
import { MushafReadingMode as ReadingMode } from '../../../interface/mushaf.interface';
import { TAJWEED_RULES } from '../../../utils/mushaf.constants';
import useMushafStore from '../../../store/mushafStore';

function MushafToolbar({
  surahNumber,
  surahName,
  pageInfo,
  readingMode,
  setReadingMode,
  isSidebarOpen,
  onToggleSidebar,
}: {
  surahNumber: number;
  surahName: string;
  pageInfo: string;
  readingMode: ReadingMode;
  setReadingMode: (mode: ReadingMode) => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}) {
  const isVerseMode = readingMode === 'verse';
  const [isTajweedOpen, setIsTajweedOpen] = useState(false);
  const tajweedButtonRef = useRef<HTMLDivElement>(null);
  const tajweedDropdownRef = useRef<HTMLDivElement>(null);
  const isTajweed = useMushafStore((state) => state.arabicStyle) === 'Tajweed';
  const setSettingsView = useMushafStore((state) => state.setSettingsView);

  useEffect(() => {
    if (!isTajweedOpen) return undefined;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (
        tajweedButtonRef.current?.contains(event.target)
        || tajweedDropdownRef.current?.contains(event.target)
      ) return;
      setIsTajweedOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [isTajweedOpen]);

  const modeButton = (isActive: boolean) => `!h-[28px] !flex !items-center !gap-0 !px-[12px] !py-[6px] !rounded-[6px] !border-0 !shadow-none !text-[14px] !leading-[16px] ${
    isActive
      ? '!bg-[#F1AB16] hover:!bg-[#F1AB16] !text-white hover:!text-white'
      : '!bg-transparent hover:!bg-transparent !text-[#475569] hover:!text-[#475569]'
  }`;

  const subModeButton = (isActive: boolean) => `!flex !items-center !gap-0 !h-auto !p-0 !border-0 !shadow-none !bg-transparent hover:!bg-transparent !text-[14px] !leading-[16px] !text-white hover:!text-white ${
    isActive ? '!font-bold' : '!font-normal !opacity-60 hover:!opacity-100'
  }`;

  const readingIcon = (isWhite: boolean) => (
    <Image
      preview={false}
      src="/assets/icons/reading.svg"
      alt=""
      className={isWhite ? 'brightness-0 invert' : ''}
    />
  );

  return (
    <div className="relative w-full min-h-[32px] flex flex-wrap items-center justify-between gap-[10px]">
      {/* Left navigation controls */}
      <div className="flex flex-wrap items-center gap-x-[15px] gap-y-[8px]">
        <div className="flex items-center gap-[8px]">
          <Button
            type="text"
            aria-label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            aria-expanded={isSidebarOpen}
            aria-controls="mushafSidebar"
            onClick={onToggleSidebar}
            className="!w-[28px] !h-[28px] !min-w-0 !p-0 !flex !items-center !justify-center !shrink-0 !border-0 !shadow-none"
          >
            <Image preview={false} src="/assets/icons/sidebar_open_close.svg" alt="" />
          </Button>
          <span className="text-[16px] leading-[16px] font-bold text-[#1E293B]">
            {`${surahNumber}. ${surahName}`}
          </span>
        </div>
        <div className="flex items-center px-[5px]">
          <Image preview={false} src="/assets/icons/page.svg" alt="" className="!block w-[20px] h-[20px]" />
          <span className="pl-[6px] text-[16px] leading-[16px] font-normal text-[#64748B]">
            {pageInfo}
          </span>
        </div>
      </div>

      {/* Right actions: reading modes, settings */}
      <div className="flex flex-wrap items-center justify-end gap-x-[10px] gap-y-[8px]">
        {isTajweed && (
          <div ref={tajweedButtonRef} className="flex items-center">
            <Button
              aria-expanded={isTajweedOpen}
              onClick={() => setIsTajweedOpen((open) => !open)}
              className="!h-[30px] !flex !items-center !gap-0 !px-[12px] !py-[6px] !bg-white !border-[1px] !border-solid !border-[#E2E8F0] hover:!border-[#E2E8F0] !rounded-[8px] !shadow-[0px_1px_5px_rgba(0,0,0,0.15)] !text-[14px] !leading-[16px] !font-normal !text-[#334155] hover:!text-[#334155]"
            >
              Tajweed colors
              {isTajweedOpen
                ? <UpOutlined className="pl-[6px] text-[12px] text-[#94A3B8]" />
                : <DownOutlined className="pl-[6px] text-[12px] text-[#94A3B8]" />}
            </Button>
          </div>
        )}
        <div className="h-[32px] flex items-center gap-[10px] p-[2px] bg-[#F1F5F9] rounded-[8px]">
          <Button type="text" onClick={() => setReadingMode('verse')} className={modeButton(isVerseMode)}>
            <Image
              preview={false}
              src="/assets/icons/verse.svg"
              alt=""
              className={isVerseMode ? '' : 'brightness-[0.35]'}
            />
            <span className="pl-[6px]">Verse by Verse</span>
          </Button>

          {isVerseMode ? (
            <Button type="text" onClick={() => setReadingMode('reading')} className={modeButton(false)}>
              {readingIcon(false)}
              <span className="pl-[4px]">Reading</span>
            </Button>
          ) : (
            <div className={modeButton(true)}>
              <Button
                type="text"
                onClick={() => setReadingMode('reading')}
                className={subModeButton(readingMode === 'reading')}
              >
                {readingIcon(true)}
                <span className="pl-[4px]">Reading</span>
              </Button>
              <span className="px-[10px]">|</span>
              <Button
                type="text"
                onClick={() => setReadingMode('translation')}
                className={subModeButton(readingMode === 'translation')}
              >
                {readingIcon(true)}
                <span className="pl-[4px]">Translation</span>
              </Button>
            </div>
          )}
        </div>

        <Button
          type="text"
          onClick={() => setSettingsView('settings')}
          className="!flex !items-center !justify-center !gap-0 !h-auto !pl-[10px] !pr-[6px] !py-[6px] !border-0 !shadow-none !bg-transparent hover:!bg-transparent"
        >
          <Image preview={false} src="/assets/icons/setting-grn.svg" alt="Settings" className="w-[18px] h-[18px]" />
        </Button>
      </div>

      {isTajweed && (
        <div
          ref={tajweedDropdownRef}
          className={`basis-full w-full overflow-hidden transition-[max-height] duration-300 ${
            isTajweedOpen ? 'max-h-[300px]' : 'max-h-0'
          }`}
        >
          <div className="pb-[4px]">
            <div className="w-full bg-white shadow-[0px_2px_4px_rgba(0,0,0,0.1)]">
              <div className="grid w-full grid-cols-4 items-center gap-x-[20px] gap-y-[8px] px-[12px] py-[8px] desktop:grid-cols-2 mobile:grid-cols-1">
                {TAJWEED_RULES.map((rule) => (
                  <div key={rule.value} className="min-h-[32px] flex items-center text-[16px] text-[#00163d]">
                    <span className="w-[19px] h-[19px] mr-[8px] shrink-0 rounded-full" style={{ background: rule.color }} />
                    {rule.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <SettingsDrawer />
    </div>
  );
}

export default MushafToolbar;
