import React, { useEffect, useMemo, useState } from 'react';
import {
  Button, Image, Select, Spin, Tabs,
} from 'antd';
import { CloseOutlined, MinusOutlined, PlusOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';
import DOMPurify from 'dompurify';
import { MushafTafsirResource, MushafVerseTafsir } from '../../../interface/mushaf.interface';
import { getSurahInfo, getTafsirs, getVerseTafsir } from '../../../services/mushaf';
import { textLang } from '../../../utils/mushafData';
import {
  DEFAULT_FONT_SIZE,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  ICON_BUTTON,
  MUSHAF_BOX,
  TAFSIR_SELECT,
} from '../../../utils/mushaf.constants';

// languages listed first in the language picker, the rest follow alphabetically
const FIRST_LANGUAGES = ['english', 'urdu', 'arabic'];
// the tafsir each language opens with (Ibn Kathir where the API has one)
const DEFAULT_TAFSIR: Record<string, number> = { english: 169, urdu: 160, arabic: 14 };
const RTL_LANGUAGES = ['arabic', 'urdu', 'persian', 'kurdish', 'pashto', 'sindhi'];
// surah info only exists in these languages (api language codes)
const SURAH_INFO_LANGUAGES: Record<string, string> = { english: 'en', urdu: 'ur', arabic: 'ar' };

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

// the api sends html; keep only formatting tags (no scripts, links, inline styles or handlers)
const sanitizeHtml = (html: string) => DOMPurify.sanitize(html, {
  ALLOWED_TAGS: ['h1', 'h2', 'h3', 'h4', 'p', 'div', 'span', 'br', 'b', 'strong', 'i', 'em', 'sup', 'sub', 'ul', 'ol', 'li', 'blockquote'],
  ALLOWED_ATTR: ['class', 'lang', 'dir'],
});

const SOURCE_BUTTON = '!h-[32px] !px-[10px] !py-[8px] !gap-0 !rounded-[5px] !shadow-none !border-[1px] !border-solid !border-[rgba(142,142,147,0.2)] hover:!border-[rgba(142,142,147,0.2)] !text-[16px] !leading-[16px] !font-normal';
const SOURCE_ACTIVE = '!bg-[#029385] hover:!bg-[#029385] !text-white hover:!text-white';
const SOURCE_IDLE = '!bg-[rgba(217,217,217,0.15)] hover:!bg-[rgba(217,217,217,0.15)] !text-[#5D5D65] hover:!text-[#5D5D65]';

// tafsir html: headings, paragraphs, and quoted arabic in the quran font
// (written out in full so tailwind generates every class)
const TAFSIR_HTML = "w-full break-words text-[#1E293B] [&_h1]:m-0 [&_h2]:m-0 [&_h3]:m-0 [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_h2]:text-[1.15em] [&_h1]:pt-[16px] [&_h2]:pt-[16px] [&_h3]:pt-[14px] [&_h1]:pb-[6px] [&_h2]:pb-[6px] [&_h3]:pb-[4px] [&_h1:first-child]:pt-0 [&_h2:first-child]:pt-0 [&_h3:first-child]:pt-0 [&_p]:my-[12px] [&_.arabic]:text-[1.15em]";

// a verse's tafsir (verseKey), or a surah's info (surahId), loaded from the api
function TafsirContent({
  verseKey,
  surahId,
  showLanguage,
  alignTabWithBadge,
}: {
  verseKey?: string;
  surahId?: number;
  showLanguage?: boolean;
  alignTabWithBadge?: boolean;
}) {
  const [fontSize, setFontSize] = useState(DEFAULT_FONT_SIZE);
  const isSurahInfo = surahId !== undefined;

  const textSize = (size: number, lineHeight: number) => ({
    fontSize: size + fontSize - DEFAULT_FONT_SIZE,
    lineHeight: `${lineHeight + fontSize - DEFAULT_FONT_SIZE}px`,
  });

  // ---- verse tafsir: the list of tafsirs, the chosen one and the verse's text
  const { data: tafsirList, isLoading: isListLoading } = useQuery(
    ['mushaf-tafsirs'],
    getTafsirs,
    { enabled: !isSurahInfo, refetchOnWindowFocus: false, staleTime: Infinity },
  );
  const tafsirs = useMemo<MushafTafsirResource[]>(() => tafsirList?.tafsirs ?? [], [tafsirList]);

  const languages = useMemo(() => {
    if (isSurahInfo) return Object.keys(SURAH_INFO_LANGUAGES);
    const rank = (language: string) => {
      const index = FIRST_LANGUAGES.indexOf(language);
      return index === -1 ? FIRST_LANGUAGES.length : index;
    };
    return [...new Set(tafsirs.map((t) => t.languageName).filter(Boolean))]
      .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  }, [tafsirs, isSurahInfo]);

  const [language, setLanguage] = useState('english');
  const [tafsirId, setTafsirId] = useState<number>(DEFAULT_TAFSIR.english);
  const sources = useMemo(
    () => tafsirs.filter((t) => t.languageName === language),
    [tafsirs, language],
  );

  // picking a language opens its default tafsir (or its first one)
  const changeLanguage = (value: string) => {
    setLanguage(value);
    if (isSurahInfo) return;
    const inLanguage = tafsirs.filter((t) => t.languageName === value);
    const preferred = inLanguage.find((t) => t.id === DEFAULT_TAFSIR[value]);
    if (preferred ?? inLanguage[0]) setTafsirId((preferred ?? inLanguage[0]).id);
  };

  // chosen tafsir missing from the list (e.g. removed upstream): use the language's first
  useEffect(() => {
    if (sources.length && !sources.some((t) => t.id === tafsirId)) setTafsirId(sources[0].id);
  }, [sources, tafsirId]);

  const verseTafsirQuery = useQuery<MushafVerseTafsir>(
    ['mushaf-tafsir', tafsirId, verseKey],
    () => getVerseTafsir(tafsirId, verseKey as string),
    {
      enabled: !isSurahInfo && !!verseKey,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
  );

  // ---- surah info
  const infoLanguage = SURAH_INFO_LANGUAGES[language] ?? 'en';
  const surahInfoQuery = useQuery(
    ['mushaf-surah-info', surahId, infoLanguage],
    () => getSurahInfo(surahId as number, infoLanguage),
    {
      enabled: isSurahInfo,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
  );

  // what is shown, whichever of the two it is
  const activeQuery = isSurahInfo ? surahInfoQuery : verseTafsirQuery;
  const rawHtml: string = activeQuery.data?.text ?? '';
  const html = useMemo(() => (rawHtml ? sanitizeHtml(rawHtml) : ''), [rawHtml]);
  const isLoading = activeQuery.isLoading || (!isSurahInfo && isListLoading);
  const tafsirName = tafsirs.find((t) => t.id === tafsirId)?.name ?? verseTafsirQuery.data?.name;
  const title = isSurahInfo ? surahInfoQuery.data?.source : tafsirName;
  const coveredVerses = (!isSurahInfo && verseTafsirQuery.data?.verses) || [];
  const isRtl = RTL_LANGUAGES.includes(language);

  const renderText = () => {
    if (!isSurahInfo && !verseKey) return null;
    if (isLoading) {
      return (
        <div className="w-full flex justify-center py-[40px]">
          <Spin />
        </div>
      );
    }
    if (activeQuery.isError || !html) {
      return (
        <p className="m-0 w-full text-[#64748B]" style={textSize(15, 21)}>
          {isSurahInfo
            ? 'Surah info is not available right now. Please try again or choose another language.'
            : `${tafsirName ?? 'This tafsir'} is not available for verse ${verseKey}. Please choose another tafsir.`}
        </p>
      );
    }
    return (
      <>
        {title && (
          <p
            dir={isRtl ? 'rtl' : 'ltr'}
            lang={textLang(language)}
            className={`m-0 w-full font-semibold text-[#1E293B] ${isRtl ? 'text-right' : ''}`}
            style={textSize(19, 21)}
          >
            {title}
          </p>
        )}
        {coveredVerses.length > 1 && (
          <p className="m-0 w-full font-medium text-[#475569]" style={textSize(14, 21)}>
            {`You are reading a tafsir for the group of verses ${coveredVerses[0]} to ${coveredVerses[coveredVerses.length - 1]}`}
          </p>
        )}
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          lang={textLang(language)}
          className={`${TAFSIR_HTML} ${isRtl ? 'text-right' : 'text-left'}`}
          style={textSize(15, 24)}
          // sanitized above with DOMPurify
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </>
    );
  };

  return (
    <div className="w-full flex flex-col gap-[25px]">
      <Tabs
        activeKey="tafsir"
        items={[{
          key: 'tafsir',
          label: (
            <span className="flex items-center gap-[5px]">
              <Image preview={false} src="/assets/icons/tafsir.svg" alt="" />
              {isSurahInfo ? 'Surah Info' : 'Tafsir'}
            </span>
          ),
        }]}
        className={`w-full ${alignTabWithBadge ? '[&_.ant-tabs-nav-list]:!ml-[49px]' : '[&_.ant-tabs-nav-list]:!ml-[12px]'} [&_.ant-tabs-nav]:!mb-0 [&_.ant-tabs-nav:before]:!border-b-[rgba(149,149,149,0.3)] [&_.ant-tabs-tab]:!px-[5px] [&_.ant-tabs-tab]:!py-[4px] [&_.ant-tabs-tab-btn]:!text-[14px] [&_.ant-tabs-tab-btn]:!leading-[16px] [&_.ant-tabs-tab-btn]:!font-normal [&_.ant-tabs-tab-active_.ant-tabs-tab-btn]:!text-[#008484] [&_.ant-tabs-ink-bar]:!bg-[#008484] [&_.ant-tabs-ink-bar]:!h-[2px]`}
      />

      {/* Controls: font size, language, source */}
      <div className="flex flex-wrap items-center gap-[17px]">
        <div className={`h-[32px] flex items-center gap-[15px] pl-[7px] pr-[8px] rounded-[5px] ${MUSHAF_BOX}`}>
          <span className="text-[16px] leading-[16px] text-[#5D5D65]">Aa</span>
          <Button
            type="text"
            aria-label="Decrease font size"
            disabled={fontSize <= FONT_SIZE_MIN}
            onClick={() => setFontSize((prev) => Math.max(FONT_SIZE_MIN, prev - 1))}
            className={`${ICON_BUTTON} disabled:opacity-40`}
          >
            <MinusOutlined className="text-[10px] !text-gray-700" />
          </Button>
          <span className="min-w-[8px] whitespace-nowrap text-center text-[16px] leading-[16px] !text-gray-600">{fontSize}</span>
          <Button
            type="text"
            aria-label="Increase font size"
            disabled={fontSize >= FONT_SIZE_MAX}
            onClick={() => setFontSize((prev) => Math.min(FONT_SIZE_MAX, prev + 1))}
            className={`${ICON_BUTTON} disabled:opacity-40`}
          >
            <PlusOutlined className="text-[10px] !text-gray-700" />
          </Button>
          <Button
            type="text"
            aria-label="Reset font size"
            onClick={() => setFontSize(DEFAULT_FONT_SIZE)}
            className={ICON_BUTTON}
          >
            <CloseOutlined className="text-[10px] !text-gray-600" />
          </Button>
        </div>

        {showLanguage && (
          <Select
            value={language}
            onChange={changeLanguage}
            placeholder="Language"
            aria-label={isSurahInfo ? 'Surah info language' : 'Tafsir language'}
            loading={!isSurahInfo && isListLoading}
            options={languages.map((item) => ({ value: item, label: capitalize(item) }))}
            popupMatchSelectWidth={false}
            className={`!min-w-[112px] ${TAFSIR_SELECT}`}
          />
        )}

        {/* surah info has a single source, shown by its title */}
        {!isSurahInfo && sources.map((item) => (
          <Button
            key={item.id}
            title={item.authorName ?? undefined}
            onClick={() => setTafsirId(item.id)}
            className={`${SOURCE_BUTTON} ${item.id === tafsirId ? SOURCE_ACTIVE : SOURCE_IDLE}`}
          >
            {item.name}
          </Button>
        ))}
      </div>

      {/* Text */}
      <div className="w-full flex flex-col items-start gap-[16px]">
        {renderText()}
      </div>
    </div>
  );
}

TafsirContent.defaultProps = {
  verseKey: undefined,
  surahId: undefined,
  showLanguage: true,
  alignTabWithBadge: true,
};

export default TafsirContent;
