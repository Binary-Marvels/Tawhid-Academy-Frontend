import React, { useState } from 'react';
import { Button, Checkbox, Spin } from 'antd';
import {
  ArrowLeftOutlined, CloseOutlined, MinusOutlined, PlusOutlined, RightOutlined,
} from '@ant-design/icons';
import { useQuery } from 'react-query';
import { plainTranslation } from '../../../utils/mushafData';
import { getQuranVerses } from '../../../services/mushaf';
import { QuranVerse } from '../../../interface/mushaf.interface';
import useMushafStore from '../../../store/mushafStore';
import QuranText from '../Content/QuranText';
import { DEFAULT_FONT_SIZE, FONT_SIZE_MAX, FONT_SIZE_MIN } from '../../../utils/mushaf.constants';

// Settings drawer, laid out like quran.com's (sizes from quran.com, our teal as accent)
export const SETTINGS_TEXT = 'text-[#1E293B]';
export const SETTINGS_MUTED = 'text-[#666666]';
// grey surfaces: cards and the preview (#F8F9FA), the segmented control and chips (#F4F5F6)
export const SETTINGS_CARD = 'bg-[#F8F9FA] rounded-[15px]';

export const ROW_LABEL = `text-[16px] leading-[22px] font-medium ${SETTINGS_TEXT}`;

export const SETTINGS_SELECT = '!h-[36px] [&_.ant-select-selector]:!px-[12px] [&_.ant-select-selector]:!bg-[#F4F5F6] [&_.ant-select-selector]:!border-0 [&_.ant-select-selector]:!rounded-[8px] [&_.ant-select-selector]:!shadow-none [&_.ant-select-selection-item]:!text-[14px] [&_.ant-select-selection-item]:!text-[#1E293B] [&_.ant-select-arrow]:!text-[#1E293B]';

export function SettingsDivider() {
  return <span className="block w-full h-0 border-0 border-t-[1px] border-solid border-[#EBEEF0]" />;
}

// a label on the left and its control on the right
export function SettingsRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="w-full min-h-[36px] flex items-center justify-between gap-[16px]">
      <span className={ROW_LABEL}>{label}</span>
      {children}
    </div>
  );
}

// quran.com's pill switch: one grey pill, the chosen option is a white pill inside it
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="w-full flex p-[2px] bg-[#F4F5F6] rounded-full">
      {options.map((option) => {
        const isActive = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(option)}
            className={`flex-1 h-[39px] px-[13px] border-0 rounded-full cursor-pointer text-[16px] transition-colors ${
              isActive
                ? `bg-white ${SETTINGS_TEXT} font-medium shadow-[0_1px_3px_rgba(0,0,0,0.12)]`
                : `bg-transparent ${SETTINGS_MUTED} hover:text-[#1E293B]`
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

export function SettingsCheckboxRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <SettingsRow label={label}>
      <Checkbox
        aria-label={label}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="[&_.ant-checkbox-inner]:!w-[20px] [&_.ant-checkbox-inner]:!h-[20px] [&_.ant-checkbox-inner]:!rounded-[5px] [&_.ant-checkbox-checked_.ant-checkbox-inner]:!bg-[#008484] [&_.ant-checkbox-checked_.ant-checkbox-inner]:!border-[#008484]"
      />
    </SettingsRow>
  );
}

export function PreviewBox({ fontSize }: { fontSize?: number }) {
  // verse 1:1 with the first translation chosen in Settings > Translation
  const translations = useMushafStore((state) => state.selectedTranslationIds);
  const { data: verse, isLoading, isError } = useQuery<QuranVerse | undefined>(
    ['mushaf-preview-verse', translations[0]],
    () => getQuranVerses({
      chapterId: 1, page: 1, perPage: 1, translations: translations.slice(0, 1),
    }).then((data) => data?.verses?.[0]),
    { refetchOnWindowFocus: false, staleTime: Infinity },
  );
  const previewTranslation = verse?.translations?.[0]?.text;

  return (
    <div className={`w-full flex flex-col p-[12px] ${SETTINGS_CARD}`}>
      <span className={`pb-[8px] text-[12px] leading-[16px] font-medium ${SETTINGS_MUTED}`}>Preview:</span>
      {isLoading && <Spin size="small" />}
      {isError && <span className={`text-[14px] ${SETTINGS_MUTED}`}>Could not load preview</span>}
      {verse && <QuranText verse={verse} />}
      {previewTranslation && (
        <p
          dir="auto"
          className={`m-0 pt-[8px] leading-[1.4] ${SETTINGS_TEXT}`}
          style={{ fontSize: fontSize ?? 18 }}
        >
          {plainTranslation(previewTranslation)}
        </p>
      )}
    </div>
  );
}

PreviewBox.defaultProps = {
  fontSize: undefined,
};

// a grey card with a small label, the current choice in bold and a chevron (opens a list)
export function SelectionBox({
  label,
  value,
  onClick,
}: {
  label: string;
  value: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-between gap-[12px] p-[16px] border-0 text-left cursor-pointer hover:bg-[#F1F3F5] transition-colors ${SETTINGS_CARD}`}
    >
      <span className="min-w-0 flex flex-col">
        <span className={`pb-[5px] text-[14px] leading-[19px] ${SETTINGS_MUTED}`}>{label}</span>
        <span className={`text-[16px] leading-[22px] font-bold ${SETTINGS_TEXT} break-words`}>{value}</span>
      </span>
      <RightOutlined className={`shrink-0 text-[14px] ${SETTINGS_MUTED}`} />
    </button>
  );
}

SelectionBox.defaultProps = {
  onClick: undefined,
};

const COUNTER_BUTTON = '!flex !items-center !justify-center !gap-0 !w-[32px] !h-[32px] !min-w-0 !p-0 !rounded-full !border-0 !shadow-none !bg-transparent hover:!bg-[#F4F5F6] disabled:!bg-transparent disabled:opacity-30 disabled:cursor-not-allowed';

// "Font size   −  4  +"
export function FontSizeRow({
  value,
  onChange,
}: {
  value?: number;
  onChange?: (value: number) => void;
}) {
  const [localValue, setLocalValue] = useState(DEFAULT_FONT_SIZE);
  const current = value ?? localValue;
  const change = onChange ?? setLocalValue;

  return (
    <SettingsRow label="Font size">
      <div className="flex items-center">
        <Button
          type="text"
          aria-label="Decrease font size"
          disabled={current <= FONT_SIZE_MIN}
          onClick={() => change(Math.max(FONT_SIZE_MIN, current - 1))}
          className={COUNTER_BUTTON}
        >
          <MinusOutlined className="text-[14px] text-[#1E293B]" />
        </Button>
        <span className={`min-w-[42px] text-center text-[16px] leading-[22px] ${SETTINGS_TEXT}`}>{current}</span>
        <Button
          type="text"
          aria-label="Increase font size"
          disabled={current >= FONT_SIZE_MAX}
          onClick={() => change(Math.min(FONT_SIZE_MAX, current + 1))}
          className={COUNTER_BUTTON}
        >
          <PlusOutlined className="text-[14px] text-[#1E293B]" />
        </Button>
      </div>
    </SettingsRow>
  );
}

FontSizeRow.defaultProps = {
  value: undefined,
  onChange: undefined,
};

// header of a list opened from Settings (reciters, translations): "← Title" and ×
export function SettingsListHeader({
  title,
  onBack,
  closeLabel,
}: {
  title: string;
  onBack: () => void;
  closeLabel: string;
}) {
  return (
    <div className="shrink-0 h-[54px] flex items-center justify-between gap-[12px] px-[13px] border-0 border-b-[1px] border-solid border-[#EBEEF0]">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back"
        className={`flex items-center gap-[12px] p-0 bg-transparent border-0 cursor-pointer text-[16px] leading-[22px] font-medium ${SETTINGS_TEXT}`}
      >
        <ArrowLeftOutlined className="text-[16px]" />
        {title}
      </button>
      <Button
        type="text"
        onClick={onBack}
        aria-label={closeLabel}
        icon={<CloseOutlined className="text-[15px]" />}
        className={`!flex !h-[32px] !w-[32px] !min-w-0 !items-center !justify-center !rounded-full !p-0 hover:!bg-[#F4F5F6] ${SETTINGS_TEXT}`}
      />
    </div>
  );
}

// search box at the top of those lists
export const SETTINGS_SEARCH = '!h-[40px] !shrink-0 !rounded-[10px] !border-[#EBEEF0] !bg-white !px-[12px] [&_.ant-input]:!text-[15px] [&_.ant-input]:!text-[#1E293B] [&_.ant-input-prefix]:!mr-[8px] [&_.ant-input::placeholder]:!text-[#666666]';
