import React from 'react';
import { Button, Select } from 'antd';
import { CheckOutlined } from '@ant-design/icons';
import { mushafSettings } from '../../../utils/mushafData';
import useMushafStore from '../../../store/mushafStore';
import {
  FontSizeRow, PreviewBox, SETTINGS_MUTED, SETTINGS_SELECT, SETTINGS_TEXT, SettingsDivider,
} from './SettingsShared';
import { settingFontSize } from '../../../utils/mushaf.constants';

const NOTE_TEXT = `m-0 text-[13px] leading-[18px] italic ${SETTINGS_MUTED}`;
const GROUP_LABEL = `text-[15px] leading-[20px] font-semibold ${SETTINGS_TEXT}`;

function OptionChips<T extends string>({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: readonly T[];
  selected: readonly T[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="w-full flex flex-col gap-[10px]">
      <span className={GROUP_LABEL}>{label}</span>
      <div className="flex flex-wrap items-center gap-[8px]">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <Button
              key={option}
              onClick={() => onChange(option)}
              aria-pressed={isSelected}
              className={`!h-[30px] !flex !items-center !gap-[6px] !px-[12px] !rounded-full !shadow-none !border-0 !text-[14px] !leading-[18px] ${
                isSelected
                  ? '!bg-[#008484] hover:!bg-[#008484] !text-white hover:!text-white !font-medium'
                  : '!bg-[#F4F5F6] hover:!bg-[#EBEEF0] !text-[#1E293B] hover:!text-[#1E293B] !font-normal'
              }`}
            >
              {isSelected && <CheckOutlined className="text-[12px]" />}
              {option}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

function WordByWordTab() {
  const wordByWordLanguage = useMushafStore((state) => state.wordByWordLanguage);
  const wordByWordOnClick = useMushafStore((state) => state.wordByWordOnClick);
  const wordByWordOnHold = useMushafStore((state) => state.wordByWordOnHold);
  const wordByWordBelow = useMushafStore((state) => state.wordByWordBelow);
  const wordByWordFontSize = useMushafStore((state) => state.wordByWordFontSize);
  const setWordByWordLanguage = useMushafStore((state) => state.setWordByWordLanguage);
  const setWordByWordOnClick = useMushafStore((state) => state.setWordByWordOnClick);
  const setWordByWordOnHold = useMushafStore((state) => state.setWordByWordOnHold);
  const setWordByWordBelow = useMushafStore((state) => state.setWordByWordBelow);
  const setWordByWordFontSize = useMushafStore((state) => state.setWordByWordFontSize);

  const toggleOption = <T extends string>(
    selected: T[],
    option: T,
    update: (value: T[]) => void,
  ) => {
    update(selected.includes(option)
      ? selected.filter((item) => item !== option)
      : [...selected, option]);
  };

  return (
    <>
      <PreviewBox fontSize={settingFontSize(wordByWordFontSize, 14, 10)} />

      {/* Word by word language */}
      <div className="w-full flex items-center justify-between gap-[16px]">
        <span className={`text-[18px] leading-[24px] font-bold ${SETTINGS_TEXT}`}>Word By Word</span>
        <Select
          aria-label="Word by word language"
          value={wordByWordLanguage}
          options={mushafSettings.wbwLanguages.map((item) => ({ value: item, label: item }))}
          onChange={setWordByWordLanguage}
          popupMatchSelectWidth={false}
          className={`!min-w-[77px] ${SETTINGS_SELECT}`}
        />
      </div>

      <div className="w-full flex flex-col gap-[8px] -mt-[8px]">
        <p className={NOTE_TEXT}>{mushafSettings.wbwSourceNote}</p>
        <p className={NOTE_TEXT}>{mushafSettings.recitationSourceNote}</p>
      </div>

      <SettingsDivider />

      <OptionChips
        label="On Click:"
        options={mushafSettings.onClickOptions}
        selected={wordByWordOnClick}
        onChange={(option) => toggleOption(wordByWordOnClick, option, setWordByWordOnClick)}
      />
      <OptionChips
        label="On hold/hover:"
        options={mushafSettings.wordDisplayOptions}
        selected={wordByWordOnHold}
        onChange={(option) => toggleOption(wordByWordOnHold, option, setWordByWordOnHold)}
      />
      <OptionChips
        label="Below word:"
        options={mushafSettings.wordDisplayOptions}
        selected={wordByWordBelow}
        onChange={(option) => toggleOption(wordByWordBelow, option, setWordByWordBelow)}
      />

      <FontSizeRow value={wordByWordFontSize} onChange={setWordByWordFontSize} />
    </>
  );
}

export default WordByWordTab;
