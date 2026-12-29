/* eslint-disable max-len */
import React, {
 useEffect, useMemo, useRef, useState,
} from 'react';
import { message } from 'antd';
import {
  ArabicStyle,
  MushafSelectedWord,
  QuranVerse,
  QuranWord,
  QuranWordDisplayOption,
} from '../../../interface/mushaf.interface';
import useMushafStore from '../../../store/mushafStore';
import { settingFontSize } from '../../../utils/mushaf.constants';
import { playWordAudio } from '../../../utils/mushafWordAudio';

// fonts from Quran foundation)
const FONT_BASE = 'https://verses.quran.foundation/fonts/quran/hafs';

type QuranFont = { family: string; url: string };

// shows text_uthmani while a page font is still loading
const UTHMANI_FONT: QuranFont = {
  family: 'UthmanicHafs',
  url: `${FONT_BASE}/uthmanic_hafs/UthmanicHafs1Ver18.woff2`,
};

const INDOPAK_FONT: QuranFont = {
  family: 'IndoPakNastaleeq',
  url: `${FONT_BASE}/nastaleeq/indopak/indopak-nastaleeq-waqf-lazim-v4.2.1.woff2`,
};

// whether this browser draws COLRv1 colour fonts. Asked of the engine (not the browser
// name), so it is right for chrome on iOS (WebKit) and for chrome's phone emulation.
let colrV1Support: boolean | null = null;
const supportsColrV1 = () => {
  if (colrV1Support !== null) return colrV1Support;
  if (typeof window === 'undefined') return true;
  try {
    if (window.CSS?.supports?.('font-tech(color-COLRv1)')) {
      colrV1Support = true;
      return true;
    }
  } catch {
    // old browsers without font-tech(): fall through to the engine check
  }
  // no font-tech() answer: only Blink (chrome / edge / opera, not on iOS) is trusted with it
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
  colrV1Support = !isIOS && /Chrome\/|Chromium\/|Edg\//.test(ua) && !/Firefox\//.test(ua);
  return colrV1Support;
};

// load separate quran font for each page and use each word's code to display it correctly
const pageFont = (page: number, style: ArabicStyle, isV1 = false): QuranFont => {
  if (isV1) return { family: `p${page}-v1`, url: `${FONT_BASE}/v1/woff2/p${page}.woff2` };
  if (style !== 'Tajweed') {
    return { family: `p${page}-v2`, url: `${FONT_BASE}/v2/woff2/p${page}.woff2` };
  }
  // tajweed colours: COLRv1 where the browser draws it (chrome, edge, android), else
  // OT-SVG. Safari, and every browser on iPhone / iPad (all WebKit), cannot draw COLRv1
  // and showed the tajweed text in plain black on phones.
  const useColrV1 = supportsColrV1();
  return {
    family: `p${page}-v4${useColrV1 ? '' : '-svg'}`,
    url: useColrV1
      ? `${FONT_BASE}/v4/colrv1/woff2/p${page}.woff2`
      : `${FONT_BASE}/v4/ot-svg/light/woff2/p${page}.woff2`,
  };
};

// word being recited by the audio player; kept here (not in utils/) so tailwind generates it.
// background too, because text colour alone is lost on tajweed's coloured glyphs
const PLAYING_WORD = '!text-[#008484] bg-[#CCE6E6]';

const loadedFonts = new Set<string>();
const LONG_PRESS_DELAY = 450;
// keep the recited word in view, clear of the sticky header and the pinned audio player
const AUTO_SCROLL_TOP_OFFSET = 80;
const AUTO_SCROLL_BOTTOM_OFFSET = 110;
const TOUCH_TOOLTIP_DURATION = 2500;
// the part of the screen where an element can be seen: the window (less the sticky header
// and the pinned player) cut down to every scrolling box around it
const visibleArea = (el: HTMLElement) => {
  let top = AUTO_SCROLL_TOP_OFFSET;
  let bottom = window.innerHeight - AUTO_SCROLL_BOTTOM_OFFSET;
  let parent = el.parentElement;
  while (parent && parent !== document.body) {
    const { overflowY } = getComputedStyle(parent);
    if (/(auto|scroll|hidden)/.test(overflowY) && parent.scrollHeight > parent.clientHeight) {
      const box = parent.getBoundingClientRect();
      top = Math.max(top, box.top + 8);
      bottom = Math.min(bottom, box.bottom - 8);
    }
    parent = parent.parentElement;
  }
  return { top, bottom };
};

type WordDisplayText = { option: QuranWordDisplayOption; text: string };

// Quran glyph fonts draw private glyph codes, so copying them gives unreadable text.
// Each glyph carries its real text in data-copy-text; unless Settings > Copy Verse as
// Glyphs is on, a copy puts that real arabic text on the clipboard instead.
let isCopyListenerInstalled = false;
const installCopyListener = () => {
  if (isCopyListenerInstalled || typeof document === 'undefined') return;
  isCopyListenerInstalled = true;
  document.addEventListener('copy', (event) => {
    if (useMushafStore.getState().copyAsGlyphs) return;
    const selection = document.getSelection();
    if (!selection || selection.isCollapsed) return;
    const words = [...document.querySelectorAll<HTMLElement>('[data-copy-text]')].filter((el) => selection.containsNode(el, true));
    if (!words.length || !event.clipboardData) return;
    event.clipboardData.setData('text/plain', words.map((el) => el.dataset.copyText).join(' '));
    event.preventDefault();
  });
};

// each font file is downloaded and registered only once, even when many verses
// on the same page ask for it at the same time
const fontLoads = new Map<string, Promise<void>>();
const loadFont = ({ family, url }: QuranFont): Promise<void> => {
  if (loadedFonts.has(family)) return Promise.resolve();
  const running = fontLoads.get(family);
  if (running) return running;
  const face = new FontFace(family, `url('${url}')`);
  face.display = 'block';
  const load = face
    .load()
    .then(() => {
      document.fonts.add(face);
      loadedFonts.add(family);
    })
    .finally(() => fontLoads.delete(family));
  fontLoads.set(family, load);
  return load;
};

// Settings font size step (1–10) → px;
export const arabicFontSizePx = (step: number) => 18 + step * 4;

const applyFont = (el: HTMLElement | null, family?: string) => {
  if (!el) return;
  if (family) el.style.setProperty('font-family', `'${family}'`, 'important');
  else el.style.removeProperty('font-family');
};

// shows a verse in the style and size chosen in the settings drawer
function QuranText({
  verse,
  words,
  inline,
  onWordClick,
  selectWordOnClick,
  fontSizePx,
  className,
}: {
  verse: QuranVerse;
  words?: QuranWord[];
  inline?: boolean;
  onWordClick?: (word: MushafSelectedWord) => void;
  selectWordOnClick?: boolean;
  // overrides the Settings size, e.g. on bookmark cards
  fontSizePx?: number;
  className?: string;
}) {
  const arabicStyle = useMushafStore((state) => state.arabicStyle);
  const arabicFontSize = useMushafStore((state) => state.arabicFontSize);
  const wordByWordFontSize = useMushafStore((state) => state.wordByWordFontSize);
  const wordByWordLanguage = useMushafStore((state) => state.wordByWordLanguage);
  const wordByWordOnClick = useMushafStore((state) => state.wordByWordOnClick);
  const wordByWordOnHold = useMushafStore((state) => state.wordByWordOnHold);
  const wordByWordBelow = useMushafStore((state) => state.wordByWordBelow);
  const uthmaniFont = useMushafStore((state) => state.uthmaniFont);
  // King Fahad Complex V1 (Settings > Font style), when the words carry v1 glyphs
  const isV1 = arabicStyle === 'Uthmani'
    && uthmaniFont === 'V1'
    && !!verse?.words?.length
    && verse.words.every((word) => word.code_v1 && word.v1_page);
  // the word being recited by the audio player, only for this verse (others don't re-render)
  const playingWordPosition = useMushafStore((state) => (state.playingVerseKey === verse?.verse_key ? state.playingWordPosition : null));
  const playingWordRef = useRef<HTMLSpanElement | null>(null);
  const [readyFonts, setReadyFonts] = useState('');
  const [tooltipWordId, setTooltipWordId] = useState<number>();
  const longPressTimer = useRef<ReturnType<typeof setTimeout>>();
  const tooltipTimer = useRef<ReturnType<typeof setTimeout>>();
  const longPressTriggered = useRef(false);

  const fonts = useMemo(() => {
    if (arabicStyle === 'IndoPak') return [INDOPAK_FONT];
    const pages = Array?.from(
      new Set(verse?.words?.map((word) => (isV1 ? (word?.v1_page as number) : word?.page_number))),
    );
    return pages?.map((page) => pageFont(page, arabicStyle, isV1));
  }, [arabicStyle, verse, isV1]);

  const fontsKey = fonts.map((font) => font.family).join(',');
  const isReady = readyFonts === fontsKey;

  useEffect(() => {
    let isActive = true;
    if (arabicStyle !== 'IndoPak') loadFont(UTHMANI_FONT).catch(() => {});
    Promise.all(fonts.map(loadFont))
      .then(() => isActive && setReadyFonts(fontsKey))
      .catch(() => isActive && setReadyFonts(''));
    return () => {
      isActive = false;
    };
  }, [arabicStyle, fonts, fontsKey]);

  useEffect(installCopyListener, []);

  // follow the recitation: scroll the recited word into view when it leaves what is visible
  // (the window and the verse list's own scroll box, which the window check alone missed)
  useEffect(() => {
    const el = playingWordRef.current;
    if (playingWordPosition === null || !el) return;
    const { top, bottom } = el.getBoundingClientRect();
    const area = visibleArea(el);
    const isVisible = top >= area.top && bottom <= area.bottom;
    if (!isVisible) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [playingWordPosition]);

  useEffect(
    () => () => {
      if (longPressTimer.current) clearTimeout(longPressTimer.current);
      if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
    },
    [],
  );

  // page fonts only have glyph codes (v1 / v2) until they load, show the plain text
  const wordText = (word: QuranWord) => {
    // text_indopak_nastaleeq is written for the IndoPak font (as on quran.com): its verse end is
    // the font's own ayah-number glyph. text_indopak ends verses with a plain digit, which this
    // font has no glyph for, so the ayah numbers were blank
    if (arabicStyle === 'IndoPak') {
      return word.text_indopak_nastaleeq ?? word.text_indopak ?? word.text_uthmani;
    }
    if (!isReady) return word.text_uthmani;
    return isV1 ? word.code_v1 : word.code_v2;
  };
  const wordFont = (word: QuranWord) => {
    if (arabicStyle === 'IndoPak') return isReady ? INDOPAK_FONT.family : undefined;
    if (!isReady) return UTHMANI_FONT.family;
    return pageFont(isV1 ? (word.v1_page as number) : word.page_number, arabicStyle, isV1).family;
  };
  // real text for copying, only needed while glyph codes are shown
  const copyText = (word: QuranWord) => {
    // the IndoPak ayah-number glyph is a private code too: copy the plain IndoPak text
    if (arabicStyle === 'IndoPak') return word.text_indopak ?? word.text_uthmani;
    return isReady ? word.text_uthmani : undefined;
  };

  const wordCount = verse?.words?.filter((word) => word?.char_type_name === 'word')?.length;
  const selectWord = (position: number) => onWordClick?.({ position, total: wordCount });

  const selectedLanguage = wordByWordLanguage === 'اردو' ? 'urdu' : wordByWordLanguage.toLowerCase();
  // transliteration is always latin script (the api labels it english), the
  // translation must be in the chosen language (the verses are fetched in it)
  const getDisplayText = (word: QuranWord, option: 'Translation' | 'Transliteration') => {
    if (option === 'Transliteration') return word.transliteration?.text ?? null;
    const value = word.translation;
    return value?.language_name?.toLowerCase() === selectedLanguage ? value.text : null;
  };

  const recitePlayWord = (word: QuranWord) => {
    if (!word.audio_url) {
      message.error('Word audio is not available');
      return;
    }

    // pauses a verse recitation that is playing, so only the word is heard
    playWordAudio(word.audio_url).catch(() => message.error('Could not play this word audio'));
  };

  // click only recites the word the tooltip's ••• opens the word in Tafsir
  const isRecitationOn = wordByWordOnClick.includes('Recitation');
  const handleWordClick = (word: QuranWord) => {
    if (isRecitationOn) recitePlayWord(word);
  };

  const getTooltipItems = (word: QuranWord) => wordByWordOnHold
      .map((option) => ({ option, text: getDisplayText(word, option) }))
      .filter((item): item is WordDisplayText => Boolean(item.text));

  const showTooltip = (word: QuranWord) => {
    if (!selectWordOnClick && (getTooltipItems(word).length || onWordClick)) {
      setTooltipWordId(word.id);
    }
  };

  const startLongPress = (word: QuranWord) => {
    longPressTriggered.current = false;
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    longPressTimer.current = setTimeout(() => {
      longPressTriggered.current = true;
      showTooltip(word);
      if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
      tooltipTimer.current = setTimeout(() => setTooltipWordId(undefined), TOUCH_TOOLTIP_DURATION);
    }, LONG_PRESS_DELAY);
  };

  const endLongPress = () => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    if (longPressTriggered.current) {
      setTimeout(() => {
        longPressTriggered.current = false;
      }, 500);
    }
  };

  // every style renders word by word, so click / hover / below-word work in all of them
  const hasBelowText = wordByWordBelow.length > 0;
  const wordTextStyle = {
    fontSize: settingFontSize(wordByWordFontSize, 14, 10),
    lineHeight: 1.4,
  };
  // in a mushaf line each word is a flex item of the line, so no spaces between words
  const isLine = !!words;
  const content = (words ?? verse.words)?.map((word) => {
    const belowTexts = wordByWordBelow
      ?.map((option) => ({ option, text: getDisplayText(word, option) }))
      ?.filter((item): item is WordDisplayText => Boolean(item?.text));

    if (word?.char_type_name !== 'word') {
      return (
        <span key={word?.id} className={hasBelowText ? 'inline-block align-top text-center' : ''}>
          <span ref={(el) => applyFont(el, wordFont(word))} data-copy-text={copyText(word)}>
            {wordText(word)}
            {!isLine && ' '}
          </span>
          {belowTexts.map(({ option, text }) => (
            <span key={option} className="mt-[2px] block text-[#5D5D65]" style={wordTextStyle}>
              {text?.replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)])}
            </span>
          ))}
        </span>
      );
    }

    const tooltipTexts = getTooltipItems(word);
    const isInteractive = isRecitationOn;
    const isPlayingWord = playingWordPosition !== null && word?.position === playingWordPosition;
    const isTooltipVisible = tooltipWordId === word?.id
      && !selectWordOnClick
      && (tooltipTexts?.length > 0 || !!onWordClick);

    return (
      <span
        key={word?.id}
        className={`relative text-inherit rounded-[6px] transition-colors duration-150 ${
          belowTexts?.length ? 'align-top mx-[4px] text-center' : 'align-baseline'
        } ${isInteractive || selectWordOnClick ? 'cursor-pointer hover:text-[#008484]' : ''} ${
          isPlayingWord ? PLAYING_WORD : ''
        }`}
        aria-current={isPlayingWord ? 'true' : undefined}
        ref={isPlayingWord ? playingWordRef : undefined}
        style={{
          display: belowTexts?.length ? 'inline-block' : 'inline',
        }}
        role="button"
        tabIndex={0}
        onClick={() => {
          if (longPressTriggered.current) {
            longPressTriggered.current = false;
            return;
          }
          // tafsir selects the word (its details) and, with On Click: Recitation, recites it too
          if (selectWordOnClick) selectWord(word?.position);
          if (isInteractive) handleWordClick(word);
        }}
        onKeyDown={(event) => {
          if (
            (isInteractive || selectWordOnClick)
            && (event?.key === 'Enter' || event?.key === ' ')
          ) {
            event.preventDefault();
            if (selectWordOnClick) selectWord(word?.position);
            if (isInteractive) handleWordClick(word);
          }
        }}
        onMouseEnter={selectWordOnClick ? undefined : () => showTooltip(word)}
        onMouseLeave={selectWordOnClick ? undefined : () => setTooltipWordId(undefined)}
        onFocus={selectWordOnClick ? undefined : () => showTooltip(word)}
        onBlur={selectWordOnClick ? undefined : () => setTooltipWordId(undefined)}
        onTouchStart={selectWordOnClick ? undefined : () => startLongPress(word)}
        onTouchEnd={selectWordOnClick ? undefined : endLongPress}
        onTouchMove={selectWordOnClick ? undefined : endLongPress}
        onTouchCancel={selectWordOnClick ? undefined : endLongPress}
      >
        {/* font goes on the glyph span: global `* { font-family }` beats inheritance */}
        <span ref={(el) => applyFont(el, wordFont(word))} data-copy-text={copyText(word)}>
          {wordText(word)}
          {!isLine && ' '}
        </span>
        {!!belowTexts?.length && (
          <span className="mt-[2px] block text-[#5D5D65]" dir="auto" style={wordTextStyle}>
            {belowTexts?.map(({ option, text }) => (
              <span key={`${word?.id}-${option}`} className="block">
                {text}
              </span>
            ))}
          </span>
        )}
        {isTooltipVisible && (
          <span
            role="tooltip"
            dir="ltr"
            className="absolute left-1/2 bottom-full z-20 flex min-w-max -translate-x-1/2 items-stretch gap-[6px] pb-[6px] text-[16px] leading-[1.4] text-white"
          >
            {onWordClick && (
              <button
                type="button"
                aria-label="Open word in Tafsir"
                onTouchStart={(event) => event.stopPropagation()}
                onKeyDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  setTooltipWordId(undefined);
                  selectWord(word?.position);
                }}
                className="flex items-center rounded-[6px] border-0 bg-[#0F172A] px-[10px] text-[18px] font-bold leading-none text-white cursor-pointer shadow-md"
              >
                •••
              </button>
            )}
            {!!tooltipTexts?.length && (
              <span
                className="flex flex-col rounded-[6px] bg-[#0F172A] px-[10px] py-[6px] shadow-md"
                style={wordTextStyle}
              >
                {tooltipTexts.map(({ option, text }) => (
                  <span key={`${word?.id}-tooltip-${option}`} dir="auto">
                    {text}
                  </span>
                ))}
              </span>
            )}
          </span>
        )}
      </span>
    );
  });

  // remove the verse wrapper's layout box so all words can align together in one mushaf line
  if (inline) return <span className={isLine ? 'contents' : undefined}>{content}</span>;

  // bookmark API returns plain text fields, no per-word data
  const hasWords = !!(words ?? verse.words)?.length;
  if (!hasWords) {
    const isIndoPak = arabicStyle === 'IndoPak';
    const plainText = isIndoPak
      ? verse?.text_indopak
      : (verse?.text_qpc_hafs ?? verse?.text_uthmani);
    const plain = (
      <span ref={(el) => applyFont(el, isIndoPak ? INDOPAK_FONT.family : UTHMANI_FONT.family)}>
        {plainText}
      </span>
    );
    if (inline) return plain;
    return (
      <p
        dir="rtl"
        className={`m-0 text-right leading-[1.6] text-[#0F172A] ${className ?? ''}`}
        style={{ fontSize: fontSizePx ?? arabicFontSizePx(arabicFontSize) }}
      >
        {plain}
      </p>
    );
  }

  if (inline) return <span className={isLine ? 'contents' : undefined}>{content}</span>;

  return (
    <p
      dir="rtl"
      className={`m-0 text-right leading-[1.6] text-[#0F172A] ${className ?? ''}`}
      style={{ fontSize: fontSizePx ?? arabicFontSizePx(arabicFontSize) }}
    >
      {content}
    </p>
  );
}

QuranText.defaultProps = {
  words: undefined,
  inline: false,
  className: undefined,
  onWordClick: undefined,
  selectWordOnClick: false,
  fontSizePx: undefined,
};

export default QuranText;
