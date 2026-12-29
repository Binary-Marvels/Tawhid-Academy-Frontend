import { MushafTajweedColor } from '../interface/mushaf.interface';

// quran.com's KFGQPC Uthmanic Hafs, for quran text shown without the page fonts (globals.css)
export const ARABIC_FONT = 'qc-uthmani';

export const ICON_BUTTON = '!flex !items-center !justify-center !gap-0 !h-auto !w-auto !min-w-0 !p-0 !border-0 !shadow-none !bg-transparent hover:!bg-transparent disabled:!bg-transparent';

export const MUSHAF_BOX = 'bg-[rgba(217,217,217,0.15)] border-[1px] border-solid border-[rgba(142,142,147,0.2)]';

export const DIVIDER = 'block w-full h-0 border-0 border-t-[1px] border-solid border-[#959595] opacity-30';

export const TAFSIR_SELECT = '!h-[32px] [&_.ant-select-selector]:!px-[10px] [&_.ant-select-selector]:!bg-[rgba(217,217,217,0.15)] [&_.ant-select-selector]:!border-[rgba(142,142,147,0.2)] [&_.ant-select-selector]:!rounded-[5px] [&_.ant-select-selector]:!shadow-none [&_.ant-select-selection-item]:!text-[16px] [&_.ant-select-selection-placeholder]:!text-[16px] [&_.ant-select-selection-item]:!text-[#5D5D65] [&_.ant-select-selection-placeholder]:!text-[#5D5D65] [&_.ant-select-arrow]:!text-[#5D5D65]';

export const VERSE_HIGHLIGHT = 'bg-[#F1F5F9]';

// elementt id of a verse card or reading text, so the verse tab can scroll to it
export const verseElementId = (verseKey: string) => `mushaf-verse-${verseKey}`;

export const TOTAL_JUZS = 30;
export const TOTAL_PAGES = 604;
export const TOTAL_INDOPAK_PAGES = 610;
export const TOTAL_SURAHS = 114;
export const TOTAL_AYAHS = 6236;

export const FONT_SIZE_MIN = 1;
export const FONT_SIZE_MAX = 10;
export const DEFAULT_FONT_SIZE = 5;

export const settingFontSize = (
  step: number,
  defaultSize: number,
  minimum: number,
) => Math.max(minimum, defaultSize + (step - DEFAULT_FONT_SIZE) * 2);

// used correct quran.com layout id for each arabic style to display page and line numbers correctly
export const MUSHAF_LAYOUT = { Uthmani: 19, Tajweed: 19, IndoPak: 6 } as const;

// tajweed rules legend, labels, order and colors
export const TAJWEED_RULES: MushafTajweedColor[] = [
  { value: 'edgham', label: 'Silent letter', color: '#a5a5a5' },
  { value: 'mad-2', label: 'Normal madd (2)', color: '#ce9e00' },
  { value: 'mad-2-4-6', label: 'Separated madd (2/4/6)', color: '#ff7b00' },
  { value: 'mad-4-5', label: 'Connected madd (4/5)', color: '#f40000' },
  { value: 'mad-6', label: 'Necessary madd (6)', color: '#b50000' },
  { value: 'ekhfa', label: 'Ghunna/ikhfa’', color: '#09b000' },
  { value: 'qalqala', label: 'Qalqala (echo)', color: '#2fadff' },
  { value: 'tafkhim', label: 'Tafkhim (heavy)', color: '#3f48e6' },
];

// ayah status tag colors (student progress table and bookmark cards)
export const AYAH_STATUS_COLORS = {
  Completed: { color: '#13B23B', borderColor: '#13B23B', backgroundColor: 'rgba(19, 178, 59, 0.1)' },
  'In Progress': { color: '#FF8D28', borderColor: '#FF8D28', backgroundColor: 'rgba(255, 141, 40, 0.1)' },
  'Not Started': { color: '#868686', borderColor: '#868686', backgroundColor: 'rgba(134, 134, 134, 0.1)' },
};
