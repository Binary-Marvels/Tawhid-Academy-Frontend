import React from 'react';
import { Select } from 'antd';
import { mushafSettings } from '../../../utils/mushafData';
import { ArabicStyle } from '../../../interface/mushaf.interface';
import useMushafStore from '../../../store/mushafStore';
import {
  FontSizeRow, PreviewBox, SegmentedControl, SETTINGS_SELECT, SelectionBox,
  SettingsCheckboxRow, SettingsRow,
} from './SettingsShared';

const ARABIC_STYLES: readonly ArabicStyle[] = ['Uthmani', 'IndoPak', 'Tajweed'];

function ArabicTab({
  onOpenReciterDrawer,
  reciter,
}: {
  onOpenReciterDrawer: () => void;
  reciter: string;
}) {
  // shared store, so the verses everywhere follow these settings
  const {
    arabicStyle, setArabicStyle, arabicFontSize, setArabicFontSize,
    uthmaniFont, setUthmaniFont, copyAsGlyphs, setCopyAsGlyphs,
  } = useMushafStore();

  return (
    <>
      <PreviewBox />

      <SegmentedControl
        ariaLabel="Arabic style"
        options={ARABIC_STYLES}
        value={arabicStyle}
        onChange={setArabicStyle}
      />

      {/* Uthmani: font style */}
      {arabicStyle === 'Uthmani' && (
        <SettingsRow label="Font style">
          <Select
            aria-label="Font style"
            value={uthmaniFont}
            onChange={setUthmaniFont}
            options={mushafSettings.fontStyles}
            popupMatchSelectWidth={false}
            className={`!w-[200px] ${SETTINGS_SELECT}`}
          />
        </SettingsRow>
      )}

      {/* off: copying a verse gives readable arabic text instead of glyph codes */}
      {arabicStyle !== 'IndoPak' && (
        <SettingsCheckboxRow
          label="Copy Verse as Glyphs"
          checked={copyAsGlyphs}
          onChange={setCopyAsGlyphs}
        />
      )}

      <FontSizeRow value={arabicFontSize} onChange={setArabicFontSize} />
      <SelectionBox label="Selected Reciter" value={reciter} onClick={onOpenReciterDrawer} />
    </>
  );
}

export default ArabicTab;
