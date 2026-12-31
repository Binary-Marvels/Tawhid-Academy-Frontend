/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable jsx-a11y/media-has-caption */
/* eslint-disable react/require-default-props */
import React, { useEffect, useRef, useState } from 'react';
import {
  CaretRightFilled,
  CheckOutlined,
  DownOutlined,
  LeftOutlined,
  PauseOutlined,
  RightOutlined,
  SearchOutlined,
  SoundFilled,
} from '@ant-design/icons';
import {
  Button, Dropdown, Empty, Input, Spin,
} from 'antd';

// The Dua's / Kalma's lesson screen. DuaTabView and KalmaTabView load the data and
// pass it in; this only draws it.

export type DuaKalmaItem = {
  id: number;
  title: string;
  subtitle?: string | null;
  arabic: string;
  translation: string;
  transliteration?: string | null;
  audioUrl?: string | null;
  position?: number | null;
  status?: string | null;
};

const GREEN = '#067460';
const ORANGE = '#F7941D';
const ARABIC_FONT = "'Amiri', 'Scheherazade New', serif";
// Arabic starts smaller the longer it is, so long ones fit; A- / A+ move from there
const baseFontSize = (arabic: string) => {
  const { length } = (arabic || '').replace(/[\u064B-\u065F\u0670]/g, '').trim();
  if (length <= 80) return 40;
  if (length <= 200) return 32;
  return 28;
};
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const speedLabel = (s: number) => `${Number.isInteger(s) ? s.toFixed(1) : s}x`;

const ARABIC_STYLE: React.CSSProperties = { fontFamily: ARABIC_FONT, direction: 'rtl' };

// "(Sahih Muslim, Hadith 6932)" at the end of a translation is its reference
const splitReference = (translation: string) => {
  // line breaks in the saved text are from copy-paste: show one paragraph
  const text = (translation || '').replace(/[“”"]/g, '').replace(/\s*\n\s*/g, ' ').trim();
  const match = text.match(
    /^([\s\S]*?)\s*(\([^()]*(hadith|sahih|sunan|bukhari|muslim|tirmidhi|majah|dawood|dawud|mustadrak|quran|surah)[^()]*\))\s*$/i,
  );
  if (!match) return { body: text, reference: '' };
  return { body: match[1].trim(), reference: match[2].trim() };
};

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function LayersIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3 2 8l10 5 10-5-10-5Z" fill="#1E2A5A" />
      <path d="m2 12 10 5 10-5" stroke="#1E2A5A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m2 16 10 5 10-5" stroke="#1E2A5A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="34" height="28" viewBox="0 0 34 28" fill="none" aria-hidden="true">
      <path d="M2 4c4.5-1.6 9.3-1.2 14 1.6V26c-4.7-2.6-9.5-3-14-1.6V4Z" fill={ORANGE} />
      <path d="M32 4c-4.5-1.6-9.3-1.2-14 1.6V26c4.7-2.6 9.5-3 14-1.6V4Z" fill={ORANGE} />
      <path d="M2 4v20.4M32 4v20.4" stroke="#E07C0B" strokeWidth="1.5" />
    </svg>
  );
}

function AudioPlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setPlaying(false);
    setCurrent(0);
    setDuration(0);
  }, [src]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed, src]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    audio.currentTime = ratio * duration;
    setCurrent(audio.currentTime);
  };

  const progress = duration ? (current / duration) * 100 : 0;

  return (
    <div
      className="w-full flex items-center gap-4 rounded-[12px] bg-white px-4 py-[10px]"
      style={{ border: '1px solid #EEF0F2', boxShadow: '0 1px 2px rgba(16, 24, 40, 0.04)' }}
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        muted={muted}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause' : 'Play'}
        className="shrink-0 w-[42px] h-[42px] rounded-full flex items-center justify-center cursor-pointer border-0"
        style={{ background: GREEN }}
      >
        {playing ? (
          <PauseOutlined className="!text-white !text-[18px]" />
        ) : (
          <CaretRightFilled className="!text-white !text-[20px] ml-[2px]" />
        )}
      </button>
      <span className="shrink-0 text-[14px] text-[#4B5563] tabular-nums">
        {formatTime(current)}
        {' / '}
        {formatTime(duration)}
      </span>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Seek"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        onClick={seek}
        onKeyDown={(e) => {
          const audio = audioRef.current;
          if (!audio) return;
          if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.currentTime + 2, duration);
          if (e.key === 'ArrowLeft') audio.currentTime = Math.max(audio.currentTime - 2, 0);
        }}
        className="relative flex-1 h-[14px] flex items-center cursor-pointer mx-2"
      >
        <div className="w-full h-[4px] rounded-full bg-[#E5E7EB]" />
        <div
          className="absolute left-0 h-[4px] rounded-full"
          style={{ width: `${progress}%`, background: GREEN }}
        />
        <div
          className="absolute w-[12px] h-[12px] rounded-full -translate-x-1/2"
          style={{ left: `${progress}%`, background: GREEN }}
        />
      </div>
      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        aria-label={muted ? 'Unmute' : 'Mute'}
        className="shrink-0 bg-transparent border-0 cursor-pointer p-1 flex"
      >
        <SoundFilled className="!text-[20px]" style={{ color: muted ? '#9CA3AF' : '#1E2A5A' }} />
      </button>
      <Dropdown
        trigger={['click']}
        menu={{
          items: SPEEDS.map((s) => ({ key: String(s), label: speedLabel(s) })),
          selectedKeys: [String(speed)],
          onClick: ({ key }) => setSpeed(Number(key)),
        }}
      >
        <button
          type="button"
          className="shrink-0 h-[38px] px-3 rounded-[10px] bg-white flex items-center gap-2 cursor-pointer text-[14px] text-[#1F2937]"
          style={{ border: '1px solid #EEF0F2' }}
        >
          {speedLabel(speed)}
          <DownOutlined className="!text-[11px]" />
        </button>
      </Dropdown>
    </div>
  );
}

function DuaKalmaView({
  kind,
  items,
  total,
  selectedId,
  onSelect,
  searchText,
  onSearchChange,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  actionButton,
}: {
  kind: 'dua' | 'kalma';
  items: DuaKalmaItem[];
  total: number;
  selectedId?: number;
  onSelect: (id: number) => void;
  searchText: string;
  onSearchChange: (value: string) => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  fetchNextPage: () => void;
  actionButton?: React.ReactNode;
}) {
  const label = kind === 'dua' ? "Dua's" : "Kalma's";
  const [zoom, setZoom] = useState<number>(0);
  const goNextAfterLoad = useRef(false);

  const index = items.findIndex((item) => item.id === selectedId);
  const selected = index >= 0 ? items[index] : undefined;
  const number = selected ? selected.position ?? index + 1 : 0;
  const fontSize = Math.min(Math.max(baseFontSize(selected?.arabic || '') + zoom, 20), 80);
  const cardScrollRef = useRef<HTMLDivElement>(null);

  // each one starts at the top of its card
  useEffect(() => {
    cardScrollRef.current?.scrollTo({ top: 0 });
  }, [selectedId]);

  // "next" on the last loaded one loads the next page first
  useEffect(() => {
    if (goNextAfterLoad.current && !isFetchingNextPage && items[index + 1]) {
      goNextAfterLoad.current = false;
      onSelect(items[index + 1].id);
    }
  }, [items.length, isFetchingNextPage]);

  const goPrev = () => {
    if (index > 0) onSelect(items[index - 1].id);
  };
  const goNext = () => {
    if (items[index + 1]) onSelect(items[index + 1].id);
    else if (hasNextPage && !isFetchingNextPage) {
      goNextAfterLoad.current = true;
      fetchNextPage();
    }
  };

  const { body, reference } = splitReference(selected?.translation || '');

  const navButton = (
    onClick: () => void,
    disabled: boolean,
    icon: React.ReactNode,
    title: string,
  ) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className="w-[52px] h-[52px] rounded-full bg-white flex items-center justify-center border-0"
      style={{
        boxShadow: '0 2px 8px rgba(16, 24, 40, 0.08)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        color: disabled ? '#9CA3AF' : '#1E2A5A',
      }}
    >
      {icon}
    </button>
  );

  return (
    // the tab has no set height, so fit the screen under the tabs: long ones then
    // scroll inside their card instead of making the page longer
    <div className="w-full h-full tabletminSm:h-[calc(100vh-170px)] tabletminSm:min-h-[560px] flex flex-col gap-3 overflow-hidden">
      <img
        src="/assets/images/dua-kalma/banner.webp"
        alt="Bismillah"
        className="w-full shrink-0 rounded-[10px] object-cover object-center"
        style={{ height: '90px' }}
      />

      <div className="flex-1 min-h-0 overflow-y-auto tabletminSm:overflow-hidden flex flex-col tabletminSm:flex-row gap-4">
        {/* list */}
        <div
          className="w-full tabletminSm:w-[300px] minTabletlg:w-[430px] shrink-0 flex flex-col gap-[10px] bg-white rounded-[12px] p-[22px] overflow-y-auto"
          style={{ border: '1px solid #F1F2F4' }}
        >
          <div className="flex items-center gap-3 shrink-0">
            <LayersIcon />
            <span className="text-[16px] font-semibold text-[#111827]">
              {`All ${label} (${total})`}
            </span>
          </div>
          <Input
            allowClear
            value={searchText}
            onChange={(e) => onSearchChange(e.target.value)}
            prefix={<SearchOutlined className="text-[#9CA3AF]" />}
            placeholder={`Search ${kind} by title`}
            className="shrink-0 !h-[40px] !rounded-[10px]"
          />
          {!items.length && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={`No ${label} found`} />
          )}
          {items.map((item, i) => {
            const isActive = item.id === selectedId;
            const isDone = item.status === 'COMPLETED';
            return (
              <button
                type="button"
                key={item.id}
                id={`${kind}-item-${item.id}`}
                onClick={() => onSelect(item.id)}
                className="w-full shrink-0 min-h-[62px] rounded-[10px] px-[14px] py-[10px] flex items-center gap-[14px] cursor-pointer text-left"
                style={{
                  background: isActive ? '#EAF8F3' : '#FFFFFF',
                  border: `1.5px solid ${isActive ? '#43C6A5' : '#EEF0F2'}`,
                }}
              >
                <span
                  className="shrink-0 w-[38px] h-[38px] rounded-full flex items-center justify-center text-white text-[19px] font-semibold"
                  style={{ background: isActive || isDone ? GREEN : ORANGE }}
                  title={isDone ? 'Memorised' : undefined}
                >
                  {isDone ? <CheckOutlined /> : item.position ?? i + 1}
                </span>
                <span className="flex flex-col gap-[3px] min-w-0 flex-1">
                  <span className="truncate text-[15px] font-medium text-[#111827]">
                    {item.title}
                  </span>
                  <span
                    className="truncate text-[14px] text-[#6B7280]"
                    style={{ ...ARABIC_STYLE, textAlign: 'left' }}
                  >
                    {item.arabic}
                  </span>
                </span>
                <RightOutlined className="shrink-0 !text-[14px] !text-[#1E2A5A]" />
              </button>
            );
          })}
          {hasNextPage && (
            <Button
              loading={isFetchingNextPage}
              onClick={() => fetchNextPage()}
              className="w-full shrink-0 !h-[42px] !rounded-[10px] !font-semibold"
              style={{ border: `1px solid ${GREEN}`, color: GREEN }}
            >
              {isFetchingNextPage ? 'Loading...' : 'Load More'}
            </Button>
          )}
        </div>

        {/* detail */}
        <div
          className="flex-1 min-w-0 flex flex-col gap-4 bg-white rounded-[12px] p-4 tabletminSm:min-h-0 tabletminSm:overflow-hidden"
          style={{ border: '1px solid #F1F2F4' }}
        >
          {!selected ? (
            <div className="flex-1 flex justify-center items-center">
              {isFetchingNextPage ? <Spin /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <span
                  className="shrink-0 w-[50px] h-[50px] rounded-full flex items-center justify-center text-white text-[22px] font-semibold"
                  style={{ background: GREEN }}
                >
                  {number}
                </span>
                <div className="flex flex-col min-w-[200px] flex-1">
                  <h2 className="m-0 text-[21px] font-semibold text-[#111827] leading-tight break-words">
                    {selected.title}
                  </h2>
                  {selected.subtitle && (
                    <span className="text-[15px] text-[#6B7280] mt-1">{`(${selected.subtitle})`}</span>
                  )}
                </div>
                <div className="flex items-center gap-4 ml-auto">
                  <span
                    className="shrink-0 h-[38px] px-5 rounded-full flex items-center text-[17px] font-semibold"
                    style={{ background: '#E3F6EE', color: GREEN }}
                  >
                    {`${number} / ${total}`}
                  </span>
                  {navButton(goPrev, index <= 0, <LeftOutlined />, 'Previous')}
                  {navButton(
                  goNext,
                  !items[index + 1] && !hasNextPage,
                  isFetchingNextPage && goNextAfterLoad.current ? <Spin size="small" /> : <RightOutlined />,
                  'Next',
                )}
                </div>
              </div>

              <div
                className="flex rounded-[14px] overflow-hidden shrink-0 tabletminSm:shrink tabletminSm:min-h-0"
                style={{ background: '#FDF8EF' }}
              >
                {/* the picture keeps the design's size and sits at the top */}
                <img
                  src="/assets/images/dua-kalma/kid-praying.webp"
                  alt=""
                  className="hidden lgDesktopMin:block shrink-0 self-start w-[440px] h-auto"
                />

                <div className="flex-1 min-w-0 flex flex-col minTabletlg:flex-row gap-4 p-4 lgDesktopMin:pl-0 tabletminSm:min-h-0">
                  <div
                    className="relative flex-1 min-w-0 flex flex-col rounded-[14px] tabletminSm:min-h-0"
                    style={{ background: '#FFFBF3', border: '1.5px solid #F6C77A' }}
                  >
                    <img
                      src="/assets/images/dua-kalma/ornament.webp"
                      alt=""
                      className="absolute left-1/2 -translate-x-1/2 -top-[14px] h-[28px] z-10"
                    />
                    {/* only this part scrolls when a long one does not fit */}
                    <div
                      ref={cardScrollRef}
                      className="flex flex-col gap-3 px-6 pt-8 pb-5 tabletminSm:min-h-0 tabletminSm:overflow-y-auto"
                    >
                      <p
                        className="m-0 text-center font-bold text-[#111827] break-words"
                        style={{ ...ARABIC_STYLE, fontSize: `${fontSize}px`, lineHeight: 1.7 }}
                      >
                        {selected.arabic}
                      </p>

                      {selected.audioUrl && <AudioPlayer src={selected.audioUrl} />}

                      {selected.transliteration && (
                      <div className="flex items-center gap-4 rounded-[12px] px-3 py-3" style={{ background: '#FBF5EA' }}>
                        <span
                          className="shrink-0 w-[44px] h-[44px] rounded-full flex items-center justify-center"
                          style={{ background: '#E3F6EE' }}
                        >
                          <SoundFilled className="!text-[22px]" style={{ color: GREEN }} />
                        </span>
                        <div className="flex flex-col gap-1 min-w-0">
                          <span className="text-[15px] font-semibold" style={{ color: ORANGE }}>
                            Transliteration
                          </span>
                          <span className="text-[15px] text-[#1F2937] break-words">
                            {selected.transliteration}
                          </span>
                        </div>
                      </div>
                    )}

                      {(body || reference) && (
                      <div className="flex items-start gap-4 rounded-[12px] px-3 py-3" style={{ background: '#FBF5EA' }}>
                        <span className="shrink-0 w-[44px] h-[44px] flex items-center justify-center">
                          <BookIcon />
                        </span>
                        <div className="flex flex-col gap-1 min-w-0">
                          <span className="text-[15px] font-semibold" style={{ color: ORANGE }}>
                            Translation
                          </span>
                          {body && (
                            <span className="text-[15px] text-[#1F2937] break-words">
                              {body}
                            </span>
                          )}
                          {reference && (
                            <span className="text-[15px] text-[#6B7280]">{reference}</span>
                          )}
                        </div>
                      </div>
                    )}
                    </div>
                  </div>

                  <div className="shrink-0 minTabletlg:w-[240px] flex minTabletlg:flex-col items-center minTabletlg:items-stretch gap-4 flex-wrap minTabletlg:flex-nowrap minTabletlg:min-h-0">
                    <div
                      className="flex items-center justify-between bg-white rounded-[12px] px-2 h-[50px] minTabletlg:self-end w-[168px]"
                      style={{ border: '1px solid #EEF0F2', boxShadow: '0 1px 2px rgba(16, 24, 40, 0.04)' }}
                    >
                      {[
                        { text: 'A-', title: 'Smaller text', onClick: () => setZoom((z) => Math.max(z - 4, 20 - baseFontSize(selected.arabic))) },
                        { text: 'A', title: 'Normal text size', onClick: () => setZoom(0) },
                        { text: 'A+', title: 'Bigger text', onClick: () => setZoom((z) => Math.min(z + 4, 80 - baseFontSize(selected.arabic))) },
                      ].map((b) => (
                        <button
                          key={b.text}
                          type="button"
                          title={b.title}
                          aria-label={b.title}
                          onClick={b.onClick}
                          className="flex-1 h-[38px] bg-transparent border-0 cursor-pointer text-[16px] font-semibold text-[#111827] rounded-[8px] hover:bg-[#F3F4F6]"
                        >
                          {b.text}
                        </button>
                      ))}
                    </div>
                    {/* always in view, right under the text size buttons */}
                    {actionButton}
                    <img
                      src="/assets/images/dua-kalma/quran-stand.webp"
                      alt=""
                      className="hidden minTabletlg:block w-full min-h-0 object-contain object-top"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default DuaKalmaView;
