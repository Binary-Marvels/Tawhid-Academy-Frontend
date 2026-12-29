import React, { useEffect, useRef, useState } from 'react';
import { Button, Tooltip, message } from 'antd';
import { CheckOutlined, CopyOutlined } from '@ant-design/icons';
import { ICON_BUTTON } from '../../../utils/mushaf.constants';
import { plainTranslation } from '../../../utils/mushafData';
import useMushafStore from '../../../store/mushafStore';
import { QuranVerse } from '../../../interface/mushaf.interface';

// the verse's arabic as it should be copied: Settings > Copy Verse as Glyphs gives the
// quran font glyph codes (V1 / V2, as chosen in Font style), otherwise readable text
const arabicForCopy = (verse: QuranVerse) => {
  const { arabicStyle, uthmaniFont, copyAsGlyphs } = useMushafStore.getState();
  const words = verse.words ?? [];
  if (arabicStyle === 'IndoPak') {
    return verse.text_indopak || words.map((word) => word.text_indopak ?? word.text_uthmani).join(' ');
  }
  if (copyAsGlyphs && words.length) {
    const useV1 = uthmaniFont === 'V1' && words.every((word) => word.code_v1);
    return words.map((word) => (useV1 ? word.code_v1 : word.code_v2)).join(' ');
  }
  return verse.text_uthmani || words.map((word) => word.text_uthmani).join(' ');
};

// arabic, then the translations chosen in Settings (in that order), then the verse key
const verseCopyText = (verse: QuranVerse) => {
  const { selectedTranslationIds } = useMushafStore.getState();
  const translations = selectedTranslationIds
    .map((id) => verse.translations?.find((item) => String(item.resource_id) === id))
    .filter((item): item is NonNullable<typeof item> => !!item)
    .map((item) => `${plainTranslation(item.text)}\n— ${item.resource_name}`);
  return [arabicForCopy(verse), ...translations, `[${verse.verse_key}]`].join('\n\n');
};

const writeClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // older browsers / no clipboard permission: copy through a hidden textarea
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  }
};

// copy button next to bookmark on a verse, like quran.com
function CopyVerseButton({ verse }: { verse?: QuranVerse }) {
  const [isCopied, setIsCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  if (!verse) return null;

  const copyVerse = async () => {
    const copied = await writeClipboard(verseCopyText(verse));
    if (!copied) {
      message.error('Could not copy the verse');
      return;
    }
    message.success(`Verse ${verse.verse_key} copied`);
    setIsCopied(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <Tooltip title={isCopied ? 'Copied' : 'Copy'}>
      <Button
        type="text"
        className={ICON_BUTTON}
        aria-label={`Copy verse ${verse.verse_key}`}
        onClick={copyVerse}
      >
        {isCopied
          ? <CheckOutlined className="text-[14px] text-[#008484]" />
          : <CopyOutlined className="text-[14px] text-[#868686]" />}
      </Button>
    </Tooltip>
  );
}

CopyVerseButton.defaultProps = {
  verse: undefined,
};

export default CopyVerseButton;
