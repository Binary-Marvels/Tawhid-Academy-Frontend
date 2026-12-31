import React from 'react';
import { AlignLeftOutlined, MenuOutlined, UnorderedListOutlined } from '@ant-design/icons';
import {
  FontSizeRow, PreviewBox, ROW_LABEL, SelectionBox, SETTINGS_MUTED, SETTINGS_TEXT,
} from './SettingsShared';
import useMushafStore from '../../../store/mushafStore';
import { settingFontSize } from '../../../utils/mushaf.constants';
import { MushafTranslationLayout } from '../../../interface/mushaf.interface';

const TRANSLATION_LAYOUTS: {
  value: MushafTranslationLayout;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    value: 'lineByLine',
    label: 'Line by line',
    description: 'Start each verse on a new line',
    icon: <UnorderedListOutlined />,
  },
  {
    value: 'text',
    label: 'Text',
    description: 'Read verses as flowing text',
    icon: <AlignLeftOutlined />,
  },
  {
    value: 'justified',
    label: 'Justified',
    description: 'Align text evenly on both sides',
    icon: <MenuOutlined />,
  },
];

function TranslationTab({
  onOpenTranslationDrawer,
  translations,
}: {
  onOpenTranslationDrawer: () => void;
  translations: string;
}) {
  const translationFontSize = useMushafStore((state) => state.translationFontSize);
  const setTranslationFontSize = useMushafStore((state) => state.setTranslationFontSize);
  const translationLayout = useMushafStore((state) => state.translationLayout);
  const setTranslationLayout = useMushafStore((state) => state.setTranslationLayout);

  return (
    <>
      <PreviewBox fontSize={settingFontSize(translationFontSize, 17, 12)} />
      <SelectionBox
        label="Selected Translations"
        value={translations}
        onClick={onOpenTranslationDrawer}
      />
      <FontSizeRow value={translationFontSize} onChange={setTranslationFontSize} />

      {/* quran.com style: one card per layout, the chosen one outlined */}
      <div role="radiogroup" aria-label="Translation layout" className="w-full flex flex-col gap-[8px]">
        <span className={`pb-[4px] ${ROW_LABEL}`}>Translation layout</span>
        {TRANSLATION_LAYOUTS.map((option) => {
          const isActive = option.value === translationLayout;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => setTranslationLayout(option.value)}
              className={`w-full flex items-center justify-between gap-[12px] px-[12px] py-[10px] text-left rounded-[10px] cursor-pointer border-[1px] border-solid transition-colors ${
                isActive ? 'border-[#F1AB16] bg-[#FEF8E9]' : 'border-[#EBEEF0] bg-white hover:bg-[#F8F9FA]'
              }`}
            >
              <span className="flex items-start gap-[10px]">
                <span className={`pt-[2px] text-[14px] ${SETTINGS_MUTED}`}>{option.icon}</span>
                <span className="flex flex-col">
                  <span className={`text-[15px] leading-[20px] font-medium ${SETTINGS_TEXT}`}>{option.label}</span>
                  <span className={`text-[13px] leading-[18px] ${SETTINGS_MUTED}`}>{option.description}</span>
                </span>
              </span>
              <span
                className={`shrink-0 w-[18px] h-[18px] flex items-center justify-center rounded-full border-[1.5px] border-solid ${
                  isActive ? 'border-[#F1AB16]' : 'border-[#C4C9CF]'
                }`}
              >
                {isActive && <span className="w-[10px] h-[10px] rounded-full bg-[#F1AB16]" />}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export default TranslationTab;
