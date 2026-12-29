import React, { useEffect, useState } from 'react';
import { ARABIC_FONT } from '../../../utils/mushaf.constants';

// Quran.com's surah-name calligraphy: the font turns "001".."114" into each surah's name
const SURAH_NAMES_FONT = {
  family: 'surahnames',
  url: 'https://verses.quran.foundation/fonts/quran/surah-names/v1/sura_names.woff2',
};

// downloaded once and shared by every surah name on the page
let fontLoad: Promise<void> | null = null;
let isFontReady = false;
const loadSurahNamesFont = () => {
  if (!fontLoad) {
    const face = new FontFace(SURAH_NAMES_FONT.family, `url('${SURAH_NAMES_FONT.url}')`);
    face.display = 'block';
    fontLoad = face.load().then(() => {
      document.fonts.add(face);
      isFontReady = true;
    });
    // a failed download can be retried by the next surah name that mounts
    fontLoad.catch(() => {
      fontLoad = null;
    });
  }
  return fontLoad;
};

// the global `* { font-family }` rule beats inheritance, so the font is set inline as important
const applySurahNamesFont = (el: HTMLElement | null) => {
  el?.style.setProperty('font-family', SURAH_NAMES_FONT.family, 'important');
};

// a surah's name in the calligraphy Quran.com uses; plain arabic text until the font is ready
function SurahName({
  surahNumber,
  arabicName,
  fontSize,
  className,
}: {
  surahNumber: number;
  // shown while the font loads (and if it cannot load); also the accessible name
  arabicName: string;
  fontSize: number;
  className?: string;
}) {
  const [ready, setReady] = useState(isFontReady);

  useEffect(() => {
    if (ready) return undefined;
    let active = true;
    loadSurahNamesFont()
      .then(() => active && setReady(true))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [ready]);

  if (!ready || surahNumber < 1 || surahNumber > 114) {
    return (
      <span
        dir="rtl"
        className={`${ARABIC_FONT} font-bold tracking-[0.75px] text-[#1E293B] ${className ?? ''}`}
        style={{ fontSize: Math.round(fontSize * 0.6), lineHeight: 1.2 }}
      >
        {arabicName}
      </span>
    );
  }

  return (
    <span
      ref={applySurahNamesFont}
      role="img"
      aria-label={arabicName}
      translate="no"
      className={`inline-block font-normal text-[#1E293B] ${className ?? ''}`}
      style={{ fontSize, lineHeight: 1 }}
    >
      {String(surahNumber).padStart(3, '0')}
    </span>
  );
}

SurahName.defaultProps = {
  className: '',
};

export default SurahName;
