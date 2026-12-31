/* eslint-disable react/no-unstable-nested-components */
import React, { useState } from 'react';
import { Button, Dropdown } from 'antd';
import {
  CaretRightFilled, CheckOutlined, DownOutlined, InfoCircleOutlined, PauseOutlined,
  SettingOutlined, UpOutlined,
} from '@ant-design/icons';
import SurahName from './SurahName';
import { MushafReadingMode } from '../../../interface/mushaf.interface';
import useMushafTranslations from '../../../hooks/useMushafTranslations';
import useMushafStore, { selectReadingTranslationId } from '../../../store/mushafStore';
import useMushafAudioButton from '../../../hooks/useMushafAudioButton';

const PILL_BUTTON = '!h-[30px] !flex !items-center !gap-0 !px-[14px] !py-[6px] !bg-white !border-[1px] !border-solid !border-[#E2E8F0] hover:!border-[#E2E8F0] !rounded-full !shadow-none !text-[14px] !leading-[16px] !font-bold !text-[#F1AB16] hover:!text-[#F1AB16]';

const modeButton = (isActive: boolean) => `!flex-1 !h-[30px] !flex !items-center !justify-center !gap-0 !px-[14px] !border-[1px] !border-solid !rounded-full !shadow-none !text-[14px] !leading-[16px] !font-bold ${
  isActive
    ? '!bg-[#F1AB16] hover:!bg-[#F1AB16] !border-[#F1AB16] hover:!border-[#F1AB16] !text-white hover:!text-white'
    : '!bg-white hover:!bg-white !border-[#E2E8F0] hover:!border-[#E2E8F0] !text-[#F1AB16] hover:!text-[#F1AB16]'
}`;

function SurahBanner({
  number,
  name,
  arabicName,
  description,
  translatedName,
  readingMode,
  onListen,
  onInfo,
  onReadingModeChange,
}: {
  number: number;
  name: string;
  arabicName: string;
  description?: string;
  translatedName?: string;
  readingMode: MushafReadingMode;
  onListen: () => void;
  onInfo: () => void;
  onReadingModeChange: (mode: MushafReadingMode) => void;
}) {
  const isTranslation = readingMode === 'translation';
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const setSettingsView = useMushafStore((state) => state.setSettingsView);
  const selectedTranslationIds = useMushafStore((state) => state.selectedTranslationIds);
  const { options: translationOptions } = useMushafTranslations();
  // in the order they were chosen
  const selectedTranslations = selectedTranslationIds
    .map((id) => translationOptions.find((option) => option.id === id))
    .filter((option): option is NonNullable<typeof option> => !!option);
  // the one shown in the reading view, picked from "My Translations" below
  const readingTranslationId = useMushafStore(selectReadingTranslationId);
  const setReadingTranslationId = useMushafStore((state) => state.setReadingTranslationId);
  const readingTranslation = selectedTranslations
    .find((option) => option.id === readingTranslationId) ?? selectedTranslations[0];
  const pickReadingTranslation = (id: string) => {
    setReadingTranslationId(id);
    setIsDropdownOpen(false);
  };

  const openTranslationList = () => {
    setIsDropdownOpen(false);
    setSettingsView('translations');
  };

  const translationButton = (
    <Button
      className={`!min-w-0 ${modeButton(isTranslation)}`}
      onClick={() => onReadingModeChange('translation')}
    >
      <span className="truncate">
        Translation
        {isTranslation && readingTranslation && (
          <span className="mobile:hidden">{`: ${readingTranslation.name}`}</span>
        )}
      </span>
      {isTranslation && (isDropdownOpen
        ? <UpOutlined className="pl-[6px] text-[12px]" />
        : <DownOutlined className="pl-[6px] text-[12px]" />)}
    </Button>
  );

  const translationDropdown = (
    <div className="w-full min-w-[min(280px,calc(100vw-32px))] flex flex-col p-[12px] bg-white border-[1px] border-solid border-[#E2E8F0] rounded-[10px] shadow-[0px_4px_12px_rgba(0,0,0,0.1)]">
      <span className="px-[4px] pb-[10px] text-[15px] leading-[18px] font-bold text-[#202224]">
        My Translations:
      </span>
      <div className="h-[1px] bg-[#E2E8F0]" />
      <div className="max-h-[186px] overflow-y-auto flex flex-col gap-[2px] py-[8px]">
        {selectedTranslations.length ? selectedTranslations.map((option) => {
          const isShown = option.id === readingTranslation?.id;
          return (
            <button
              key={option.id}
              type="button"
              title={option.name}
              aria-pressed={isShown}
              onClick={() => pickReadingTranslation(option.id)}
              className={`shrink-0 flex items-center justify-between gap-[8px] px-[10px] py-[8px] border-0 rounded-[8px] text-left cursor-pointer text-[14px] leading-[18px] ${
                isShown
                  ? 'bg-[#F1F5F9] font-semibold text-[#202224]'
                  : 'bg-transparent hover:bg-[#F8FAFC] font-normal text-[#475569]'
              }`}
            >
              <span className="min-w-0 truncate">{option.name}</span>
              {isShown && <CheckOutlined className="shrink-0 text-[12px] text-[#F1AB16]" />}
            </button>
          );
        }) : (
          <span className="px-[10px] py-[8px] text-[14px] leading-[18px] text-[#94A3B8]">
            No translation selected
          </span>
        )}
      </div>
      <div className="h-[1px] bg-[#E2E8F0]" />
      <Button
        type="text"
        onClick={openTranslationList}
        className="!mt-[8px] !h-[36px] !flex !items-center !justify-start !gap-0 !px-[10px] !border-0 !shadow-none !bg-transparent hover:!bg-[#F1F5F9] !text-[14px] !leading-[18px] !font-semibold !text-[#F1AB16] hover:!text-[#F1AB16]"
      >
        <SettingOutlined className="text-[16px]" />
        <span className="pl-[10px]">Select Translations</span>
      </Button>
    </div>
  );

  const withTranslationDropdown = (trigger: React.ReactElement) => (
    <Dropdown
      rootClassName="mushaf-scrollbar"
      trigger={['click']}
      placement="bottomRight"
      open={isDropdownOpen}
      onOpenChange={setIsDropdownOpen}
      popupRender={() => translationDropdown}
    >
      {trigger}
    </Dropdown>
  );

  const arabicNameBox = (
    <div className="h-[70px] shrink-0 flex items-center justify-center px-[24px] py-[10px] bg-white border-[1px] border-solid border-[#FAE2C8] rounded-[8px]">
      {/* surah name calligraphy, as on quran.com */}
      <SurahName surahNumber={number} arabicName={arabicName} fontSize={56} />
    </div>
  );

  // Pause while this surah is being recited, Listen / resume otherwise
  const audio = useMushafAudioButton('mushaf', (key) => !!key?.startsWith(`${number}:`), onListen);
  const listenButton = (
    <Button className={`!justify-center ${PILL_BUTTON}`} onClick={audio.onClick}>
      {audio.isPlaying
        ? <PauseOutlined className="text-[14px]" />
        : <CaretRightFilled className="text-[15px]" />}
      <span className="pl-[3px]">{audio.isPlaying ? 'Pause' : 'Listen'}</span>
    </Button>
  );

  const infoButton = (
    <Button className={`!justify-center ${PILL_BUTTON}`} onClick={onInfo}>
      <InfoCircleOutlined className="text-[11px]" />
      <span className="pl-[6px]">Info</span>
    </Button>
  );

  if (readingMode === 'verse') {
    const [firstTranslation, ...otherTranslations] = selectedTranslations;
    return (
      <div className="w-full flex flex-wrap items-center gap-[20px] mobile:gap-[12px] p-[20px] mobile:p-[12px] bg-[rgba(134,134,134,0.1)] border-[1px] border-solid border-[rgba(134,134,134,0.3)] rounded-[10px]">
        <div className="flex-[5] min-w-[min(100%,360px)] flex flex-wrap items-center gap-[16px]">
          {arabicNameBox}
          <div className="flex-1 min-w-[200px] mobile:min-w-0 flex flex-col gap-[8px]">
            <div className="flex flex-wrap items-baseline gap-x-[10px]">
              <span className="text-[22px] mobile:text-[18px] leading-[28px] font-bold text-[#202224]">
                {`${number}. Surah ${name}`}
              </span>
              {translatedName && (
                <span className="text-[22px] mobile:text-[18px] leading-[28px] font-normal text-[#475569]">
                  {translatedName}
                </span>
              )}
            </div>
            {description && (
              <p className="m-0 text-[16px] leading-[20px] font-normal text-[#475569]">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="flex-1 min-w-[min(100%,380px)] flex flex-wrap gap-[10px]">
          <div className="flex-1 min-w-[120px] grid">{listenButton}</div>
          <div className="flex-1 min-w-[120px] grid">{infoButton}</div>
          {withTranslationDropdown(
            <Button className={`!flex-[3] !min-w-[min(100%,280px)] !justify-between ${PILL_BUTTON} !font-normal !text-[#475569] hover:!text-[#475569]`}>
              <span className="truncate">
                {`Translation: ${firstTranslation?.name ?? 'None'}`}
              </span>
              <span className="shrink-0 flex items-center gap-[6px] pl-[8px]">
                {otherTranslations.length > 0 && `+${otherTranslations.length}`}
                {isDropdownOpen ? <UpOutlined className="text-[12px]" /> : <DownOutlined className="text-[12px]" />}
              </span>
            </Button>,
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-[15px] mobile:gap-[12px] p-[20px] mobile:p-[12px] bg-[rgba(134,134,134,0.1)] border-[1px] border-solid border-[rgba(134,134,134,0.3)] rounded-[10px]">
      {/* Top: Arabic name + title */}
      <div className="flex flex-wrap items-center gap-[12px]">
        {arabicNameBox}

        <div className="flex-1 min-w-[200px] mobile:min-w-0 flex flex-col items-start gap-[10px] mobile:gap-[6px]">
          <span className="text-[22px] mobile:text-[18px] leading-[24px] font-bold text-[#202224]">
            {`${number}. Surah ${name}`}
          </span>
          {translatedName && (
            <span className="text-[22px] mobile:text-[18px] leading-[24px] font-normal text-[#475569]">
              {translatedName}
            </span>
          )}
        </div>
      </div>

      {description && (
        <p className="m-0 text-[16px] leading-[20px] font-normal text-[#475569]">
          {description}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-[8px]">
        <div className="flex-1 min-w-[100px] grid">{listenButton}</div>
        <div className="flex-1 min-w-[100px] grid">{infoButton}</div>
        <div className="flex-[6] min-w-[min(100%,240px)] flex items-center gap-[8px]">
          <Button
            className={modeButton(!isTranslation)}
            onClick={() => onReadingModeChange('reading')}
          >
            Arabic
          </Button>
          {isTranslation ? withTranslationDropdown(translationButton) : translationButton}
        </div>
      </div>
    </div>
  );
}

SurahBanner.defaultProps = {
  description: undefined,
  translatedName: undefined,
};

export default SurahBanner;
