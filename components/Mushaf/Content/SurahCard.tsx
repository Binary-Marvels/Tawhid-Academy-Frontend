/* eslint-disable max-len */
import React, { useMemo } from 'react';
import { Spin } from 'antd';
import {
  ArabicStyle, MushafSelectedWord, MushafTranslationLine, QuranVerse, QuranWord,
} from '../../../interface/mushaf.interface';
import useMushafStore from '../../../store/mushafStore';
import { settingFontSize, verseElementId } from '../../../utils/mushaf.constants';
import QuranText from './QuranText';

// keep pages 1–2 centered for madani and only page 1 centered for indopak,
const LINES_PER_PAGE = 15;
const isShortPage = (page: number) => page <= 2;
const isCenteredPage = (page: number, style: ArabicStyle) => (
  style === 'IndoPak' ? page === 1 : isShortPage(page)
);

// set font size, line height, and line width for each font size level, following quran.com's desktop layout.
const READING_LAYOUT: Record<ArabicStyle, [number, number, number][]> = {
  Uthmani: [
    [2.9, 6.1, 52], [3, 6.1, 54], [3.2, 6.1, 56], [3.5, 6.1, 61], [3.7, 6.1, 64.5],
    [4.4, 9.28, 77], [5.16, 12.46, 90.6], [5.9, 15.64, 103.8],
    [6.62, 18.82, 116.6], [9.54, 22, 168.2],
  ],
  Tajweed: [
    [2.9, 6.1, 52], [3, 6.1, 54], [3.2, 6.1, 56], [3.5, 6.1, 61], [3.7, 6.1, 64.5],
    [4.45, 9.28, 77.9], [5.16, 12.46, 90.6], [5.9, 15.64, 103.8],
    [6.62, 18.82, 116.6], [9.54, 22, 168.2],
  ],
  IndoPak: [
    [3.2, 6, 58], [3.5, 6, 64], [4, 6.1, 76], [4.2, 6, 75], [4.3, 5.68, 76],
    [5, 8.34, 87.4], [5.64, 11.01, 97.9], [6.3, 13.67, 108.8],
    [6.98, 16.34, 120.2], [9.66, 19, 165.9],
  ],
};

type MushafLine = {
  key: string;
  page: number;
  lineNumber: number;
  parts: { verse: QuranVerse; words: QuranWord[] }[];
};

// group words by page + line, so lines break where the printed mushaf breaks them
const toMushafLines = (verses: QuranVerse[]) => {
  const lines: MushafLine[] = [];
  verses.forEach((verse) => verse.words.forEach((word) => {
    const key = `${word.page_number}-${word.line_number}`;
    let line = lines[lines.length - 1];
    if (line?.key !== key) {
      line = {
        key, page: word.page_number, lineNumber: word.line_number, parts: [],
      };
      lines.push(line);
    }
    let part = line.parts[line.parts.length - 1];
    if (part?.verse.id !== verse.id) {
      part = { verse, words: [] };
      line.parts.push(part);
    }
    part.words.push(word);
  }));
  return lines;
};

// show the complete surah in reading or translation mode
function SurahCard({
  verses,
  isLoading,
  translation,
  onWordClick,
  highlightedVerseKey,
}: {
  verses?: QuranVerse[];
  isLoading?: boolean;
  translation?: MushafTranslationLine[];
  onWordClick?: (verse: QuranVerse, word: MushafSelectedWord) => void;
  highlightedVerseKey?: string;
}) {
  const arabicStyle = useMushafStore((state) => state.arabicStyle);
  const arabicFontSize = useMushafStore((state) => state.arabicFontSize);
  const translationFontSize = useMushafStore((state) => state.translationFontSize);
  const translationLayout = useMushafStore((state) => state.translationLayout);
  // word by word text below makes words too wide for mushaf lines, so they flow like a paragraph
  const hasBelowText = useMushafStore((state) => state.wordByWordBelow.length > 0);
  const lines = useMemo(() => toMushafLines(verses ?? []), [verses]);
  const layout = READING_LAYOUT[arabicStyle];
  const step = Math.min(Math.max(arabicFontSize, 1), layout.length);
  const [fontSize, lineHeight, lineWidth] = layout[step - 1];
  const flowsAsParagraph = hasBelowText || step >= 6;
  const readableLineHeight = step >= 6 ? Math.min(lineHeight, fontSize * 1.8) : lineHeight;

  return (
    <div
      className={`mx-auto w-full ${translation ? 'max-w-[760px]' : ''} flex flex-col items-center justify-center rounded-[12px] bg-white px-[40px] pb-[20px] tablet:px-[15px]`}
    >
      {translation && (
        <div className="w-full flex items-center justify-center">
          <div
            className={`max-w-[721px] py-[5px] leading-[1.5] font-normal text-[#1E293B] ${
              translationLayout === 'justified' ? 'text-justify' : ''
            }`}
            style={{ fontSize: settingFontSize(translationFontSize, 17, 12) }}
          >
            {/* line by line: one verse per line, text / justified: one flowing paragraph */}
            {/* dir auto: urdu / arabic / persian translations read right to left;
                bdi keeps "1." in order inside right to left text */}
            {translationLayout === 'lineByLine'
              ? translation.map((line) => (
                <p key={line.number} dir="auto" className="m-0 pb-[10px]">
                  <bdi>{`${line.number}.`}</bdi>
                  {` ${line.text}`}
                </p>
              ))
              : (
                <p dir="auto" className="m-0">
                  {translation.map((line) => (
                    <React.Fragment key={line.number}>
                      <bdi>{`${line.number}.`}</bdi>
                      {` ${line.text} `}
                    </React.Fragment>
                  ))}
                </p>
              )}
          </div>
        </div>
      )}

      {!translation && isLoading && <Spin />}

      {!translation && !isLoading && verses?.length === 0 && (
        <span className="text-[16px] text-[#5D5D65]">Could not load verses</span>
      )}

      {!translation && !!lines.length && (
        <div
          dir="rtl"
          className={`mx-auto max-w-full px-[10px] text-[#0F172A] tablet:w-full ${
            flowsAsParagraph ? 'relative flex w-full flex-wrap justify-center' : ''
          } ${flowsAsParagraph && !hasBelowText ? 'gap-x-[0.15em]' : ''} ${
            arabicStyle === 'IndoPak' && !flowsAsParagraph ? 'box-border w-full' : ''
          }`}
          style={{ fontSize: `${fontSize}vh`, lineHeight: `${readableLineHeight}vh` }}
        >
          {lines.map((line, index) => {
            const nextLine = lines[index + 1];
            // a page ends where the next line is on another page, or on its last line
            const isPageEnd = nextLine
              ? nextLine.page !== line.page
              : line.lineNumber === LINES_PER_PAGE || isShortPage(line.page);
            const isCentered = isCenteredPage(line.page, arabicStyle);
            // the opening pages print every line on its own (e.g. the bismillah of al-fatihah),
            // so they keep their line breaks even when other pages flow as a paragraph
            let lineClassName = `relative mx-auto flex flex-wrap ${
              isCentered ? 'justify-center' : 'justify-between'
            }`;
            if (flowsAsParagraph) {
              lineClassName = isCentered
                ? `relative flex basis-full flex-wrap justify-center ${hasBelowText ? '' : 'gap-x-[0.15em]'}`
                : 'contents';
            }

            return (
              <React.Fragment key={line.key}>
                {/* allow each mushaf line to wrap when its selected font size needs more place */}
                <div
                  className={lineClassName}
                  style={{
                    width: flowsAsParagraph ? undefined : `min(${lineWidth}vh, 100%)`,
                  }}
                >
                  {line.parts.map(({ verse, words }) => (
                    // allow words from different verses to align together in the same quran line.
                    <span
                      key={verse.id}
                      className={`contents ${verse.verse_key === highlightedVerseKey ? '[&>span>span]:bg-[#F1F5F9]' : ''
                        }`}
                    >
                      {/* add an invisible marker so we can scroll directly to this vers */}
                      {words[0] === verse.words[0] && (
                        <span id={verseElementId(verse.verse_key)} className="absolute scroll-mt-[16px]" />
                      )}
                      <QuranText
                        verse={verse}
                        words={words}
                        inline
                        onWordClick={onWordClick && ((word) => onWordClick(verse, word))}
                      />
                    </span>
                  ))}
                </div>
                {/* show the page number and a separator line when a quran page ends */}
                {isPageEnd && (
                  <div className="-mx-[10px] basis-full pt-[6px] pb-[24px] text-center leading-normal">
                    <span className="block pb-[22px] text-[1.6vh] text-[#666]">{line.page}</span>
                    <span className="block h-[1px] w-full bg-[#ebeef0]" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SurahCard;

SurahCard.defaultProps = {
  verses: undefined,
  isLoading: false,
  translation: undefined,
  onWordClick: undefined,
  highlightedVerseKey: undefined,
};
