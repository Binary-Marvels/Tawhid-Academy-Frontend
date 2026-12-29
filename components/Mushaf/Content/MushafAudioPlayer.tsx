/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable jsx-a11y/media-has-caption */
import React, { useEffect, useRef, useState } from 'react';
import { Button, Image, message } from 'antd';
import { PauseOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';
import { MushafAudioTrack } from '../../../interface/mushaf.interface';
import { getChapterAudio } from '../../../services/mushaf';
import { ICON_BUTTON } from '../../../utils/mushaf.constants';
import useMushafStore from '../../../store/mushafStore';
import { stopWordAudio } from '../../../utils/mushafWordAudio';

const CONTROL_BUTTON = `${ICON_BUTTON} !text-black hover:!text-black`;
const SKIP_SECONDS = 10;
const KEY_SEEK_SECONDS = 5;

// one verse in the surah recording: its time range and each word's [position, startMs, endMs]
type VerseTiming = {
  verse_key: string;
  timestamp_from: number;
  timestamp_to: number;
  segments: number[][];
};

// the verse being recited at `ms` (timings are sorted, so a binary search is enough)
const findVerse = (timings: VerseTiming[], ms: number) => {
  let low = 0;
  let high = timings.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (ms < timings[mid].timestamp_from) high = mid - 1;
    else if (ms >= timings[mid].timestamp_to) low = mid + 1;
    else return timings[mid];
  }
  return undefined;
};

// the word being recited at `ms`; between two words the last one stays highlighted
const findWordPosition = (verse: VerseTiming, ms: number) => {
  let position: number | null = null;
  verse.segments.forEach((segment) => {
    const [wordPosition, start] = segment;
    if (segment.length >= 3 && start <= ms) position = wordPosition;
  });
  return position;
};

const formatTime = (seconds: number) => {
  const total = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
};

// how far playback may jump between two checks and still count as continuous (ms)
const MAX_CONTINUOUS_STEP = 3000;
// a verse counts as heard from its start if continuous playback began this close to it (ms)
const VERSE_START_TOLERANCE = 750;

function MushafAudioPlayer({
  track,
  onClose,
  embedded = false,
  onVerseComplete,
  scope = 'mushaf',
}: {
  track: MushafAudioTrack;
  onClose: () => void;
  embedded?: boolean;
  // called once a verse has been recited from its start to its end without skipping
  onVerseComplete?: (verseKey: string) => void;
  // which play buttons control this player: 'mushaf', 'bookmarks' or 'tafsir'
  scope?: string;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState<{ left: number; width: number }>();
  const [isPinned, setIsPinned] = useState(true);

  const reciterId = useMushafStore((state) => state.reciterId);
  const { data } = useQuery(
    ['mushaf-audio', track.chapter, reciterId],
    () => getChapterAudio(track.chapter, reciterId),
    { refetchOnWindowFocus: false, staleTime: Infinity },
  );
  const audioUrl = data?.audio_file?.audio_url;
  const timings: VerseTiming[] = data?.audio_file?.timestamps ?? [];
  const setPlayingWord = useMushafStore((state) => state.setPlayingWord);
  const lastVerseKey = useRef<string | null>(null);
  // verse-only (e.g. a bookmark): play just that verse; time and bar cover only it
  const verseRange = track.verseOnly
    ? timings.find((timing) => timing.verse_key === track.verseKey)
    : undefined;
  const rangeStart = verseRange ? verseRange.timestamp_from / 1000 : 0;
  const rangeEnd = verseRange ? verseRange.timestamp_to / 1000 : duration;
  // switching reciter mid-recitation carries on from the verse being recited
  const resumeVerseKey = useRef<string | null>(null);
  const isFirstReciter = useRef(true);
  useEffect(() => {
    if (isFirstReciter.current) {
      isFirstReciter.current = false;
      return;
    }
    resumeVerseKey.current = useMushafStore.getState().playingVerseKey;
  }, [reciterId]);

  // highlight the word at the audio's current position (like quran.com)
  // ---- verse completion: a verse is complete when playback ran through it from start to end
  const onVerseCompleteRef = useRef(onVerseComplete);
  onVerseCompleteRef.current = onVerseComplete;
  const continuousFrom = useRef<number | null>(null); // where uninterrupted playback began (ms)
  const lastMs = useRef<number | null>(null);
  const resetContinuity = () => {
    continuousFrom.current = null;
    lastMs.current = null;
  };
  const trackCompletion = (nowMs: number) => {
    const previous = lastMs.current;
    lastMs.current = nowMs;
    if (previous === null || continuousFrom.current === null
      || nowMs < previous || nowMs - previous > MAX_CONTINUOUS_STEP) {
      // first check, or a jump (seek / skip): continuity starts again here
      continuousFrom.current = nowMs;
      return;
    }
    timings
      .filter((timing) => timing.timestamp_to > previous && timing.timestamp_to <= nowMs)
      .filter((timing) => (
        timing.timestamp_from >= (continuousFrom.current ?? 0) - VERSE_START_TOLERANCE
      ))
      .forEach((timing) => onVerseCompleteRef.current?.(timing.verse_key));
  };

  const syncHighlight = () => {
    const audio = audioRef.current;
    if (!audio || !timings.length) return;
    if (!audio.paused || audio.ended) trackCompletion(audio.currentTime * 1000);
    if (verseRange && audio.currentTime * 1000 >= verseRange.timestamp_to) {
      // verse-only: stop at the end of the verse
      if (!audio.paused) audio.pause();
      setPlayingWord(null, null);
      return;
    }
    const verse = findVerse(timings, audio.currentTime * 1000);
    if (!verse) {
      setPlayingWord(null, null);
      return;
    }
    setPlayingWord(verse.verse_key, findWordPosition(verse, audio.currentTime * 1000));
    // (QuranText scrolls the recited word into view)
    lastVerseKey.current = verse.verse_key;
  };

  // timeupdate only fires ~4 times a second, too slow for short words
  useEffect(() => {
    if (!isPlaying) return undefined;
    let frame = requestAnimationFrame(function tick() {
      syncHighlight();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, timings]);

  // nothing is highlighted once the player is closed
  useEffect(() => () => setPlayingWord(null, null), []);

  const showError = () => {
    setIsPlaying(false);
    message.error('Could not play this audio');
  };

  // a verse's play button starts the surah recording at that verse
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    const startVerseKey = resumeVerseKey.current ?? track.verseKey;
    resumeVerseKey.current = null;
    const start = timings.find((timing) => timing.verse_key === startVerseKey);
    // a hair inside the verse, so float rounding never lands on the previous one
    audio.currentTime = start ? start.timestamp_from / 1000 + 0.01 : 0;
    // its play button shows pause straight away, even while the audio still buffers
    if (start) setPlayingWord(start.verse_key, null);
    lastVerseKey.current = null;
    audio.play().catch(showError);
    // every play click is a new track object, so pressing a verse again (e.g. the first
    // ayah after the recitation moved past it) starts it again
  }, [audioUrl, track]);

  // what the player shows: the whole surah, or only the verse in verse-only mode
  const shownDuration = Math.max(rangeEnd - rangeStart, 0);
  const [dragTime, setDragTime] = useState<number | null>(null);
  const playbackTime = Math.min(Math.max(currentTime - rangeStart, 0), shownDuration);
  const shownTime = dragTime ?? playbackTime;

  const play = () => {
    const audio = audioRef.current;
    if (!audio) return;
    // verse-only: after the verse finished (or outside it), play it again from its start
    if (verseRange && (audio.currentTime < rangeStart || audio.currentTime >= rangeEnd - 0.05)) {
      audio.currentTime = rangeStart + 0.01;
      setPlayingWord(verseRange.verse_key, null);
    }
    audio.play().catch(showError);
  };
  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) play();
    else audio.pause();
  };

  // ---- one player at a time, controlled from the verse / surah / bookmark play buttons
  const playerId = useRef(`audio-${Math.random().toString(36).slice(2)}`).current;
  const playRef = useRef(play);
  playRef.current = play;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const becomeActive = () => {
    // a word being recited stops when the verse / surah recitation starts
    stopWordAudio();
    const store = useMushafStore.getState();
    store.setActiveAudio({
      id: playerId,
      scope,
      play: () => playRef.current(),
      pause: () => audioRef.current?.pause(),
    });
    store.setIsAudioPlaying(true);
  };
  const stoppedPlaying = () => {
    const store = useMushafStore.getState();
    if (store.activeAudio?.id === playerId) store.setIsAudioPlaying(false);
  };
  useEffect(() => {
    // kept here: the ref is already cleared when the cleanup below runs on unmount
    const audioElement = audioRef.current;
    const unsubscribe = useMushafStore.subscribe((state, prev) => {
      const audio = audioRef.current;
      // another player started: this one pauses
      if (state.activeAudio && state.activeAudio.id !== playerId && audio && !audio.paused) {
        audio.pause();
      }
      // navigating away (tab, surah, page, ...): stop and close
      if (state.audioStopRequest !== prev.audioStopRequest) {
        audio?.pause();
        onCloseRef.current();
      }
    });
    return () => {
      unsubscribe();
      // removed (closed, modal closed, page left): never keep sounding in the background
      audioElement?.pause();
      const store = useMushafStore.getState();
      if (store.activeAudio?.id === playerId) {
        store.setActiveAudio(null);
        store.setIsAudioPlaying(false);
      }
    };
  }, []);

  // seconds on the shown scale (from the verse's start in verse-only mode)
  const seekTo = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !shownDuration) return;
    audio.currentTime = rangeStart + Math.min(Math.max(seconds, 0), shownDuration);
    setCurrentTime(audio.currentTime);
  };

  const timeFromPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    if (!width) return 0;
    const ratio = Math.min(Math.max((event.clientX - left) / width, 0), 1);
    return ratio * shownDuration;
  };

  // press and hold anywhere on the bar (mouse, touch or pen), then drag; release to seek
  const dragStart = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!shownDuration || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragTime(timeFromPointer(event));
  };

  const dragMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragTime === null) return;
    setDragTime(timeFromPointer(event));
  };

  const dragEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragTime === null) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    seekTo(timeFromPointer(event));
    setDragTime(null);
  };

  const dragCancel = () => setDragTime(null);

  const seekFromKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') seekTo(shownTime + KEY_SEEK_SECONDS);
    if (event.key === 'ArrowLeft') seekTo(shownTime - KEY_SEEK_SECONDS);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setIsMuted(audio.muted);
  };

  const progress = shownDuration ? (shownTime / shownDuration) * 100 : 0;
  let playerLayoutClass = 'w-full h-full';
  if (!embedded && isPinned) playerLayoutClass = 'fixed bottom-0 z-50';

  useEffect(() => {
    if (embedded) return undefined;
    const anchor = document.getElementById('mushafAudioPlayerAnchor');
    if (!(anchor instanceof Element)) return undefined;

    const updatePosition = () => {
      const { left, width, bottom } = anchor.getBoundingClientRect();
      setPosition({ left, width });
      setIsPinned(bottom > window.innerHeight);
    };

    updatePosition();
    const observer = new ResizeObserver(updatePosition);
    observer.observe(anchor);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [embedded]);

  return (
    // shrink-0: the slot keeps its height while the player is pinned (fixed), otherwise a flex
    // parent squeezes it to 0, which moves it, unpins the player, and so on (blinking)
    <div id={embedded ? undefined : 'mushafAudioPlayerAnchor'} className={`w-full ${embedded ? '' : 'h-[90px] shrink-0'}`}>
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
          // fallback when animation frames are paused (background tab)
          syncHighlight();
        }}
        onSeeking={resetContinuity}
        onSeeked={syncHighlight}
        onPlay={() => {
          setIsPlaying(true);
          becomeActive();
        }}
        onPause={() => {
          setIsPlaying(false);
          stoppedPlaying();
        }}
        onEnded={(e) => {
          stoppedPlaying();
          // the last verse can end at (or just past) the end of the file
          trackCompletion(e.currentTarget.duration * 1000 + 1000);
          setIsPlaying(false);
          setPlayingWord(null, null);
        }}
        onError={showError}
      />

      <div
        className={`flex flex-col items-center justify-center gap-[15px] pt-[10px] pb-[20px] px-[5px] bg-white ${playerLayoutClass}`}
        style={!embedded && isPinned ? position : undefined}
      >
        {/* Time + progress (click or arrow keys to seek) */}
        <div className="w-full flex items-center justify-between gap-[16px] px-[11px]">
          <span className="shrink-0 text-[17px] leading-[18px] font-bold text-[#1E293B]">
            {formatTime(shownTime)}
          </span>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Audio progress"
            aria-valuemin={0}
            aria-valuemax={Math.floor(shownDuration)}
            aria-valuenow={Math.floor(shownTime)}
            aria-valuetext={`${formatTime(shownTime)} of ${formatTime(shownDuration)}`}
            onPointerDown={dragStart}
            onPointerMove={dragMove}
            onPointerUp={dragEnd}
            onPointerCancel={dragCancel}
            onKeyDown={seekFromKey}
            style={{ touchAction: 'none' }}
            className="relative flex-1 h-[16px] cursor-pointer select-none"
          >
            <span className="absolute left-0 right-0 top-[6px] h-[4px] rounded-full bg-[#1E293B] opacity-70" />
            <span
              className="absolute left-0 top-[6px] h-[4px] rounded-full bg-[#008484] opacity-70"
              style={{ width: `${progress}%` }}
            />
            <span
              className="absolute top-[0.5px] w-[15px] h-[15px] -ml-[7.5px] rounded-full bg-[#008484]"
              style={{ left: `${progress}%` }}
            />
          </div>
          <span className="shrink-0 text-[17px] leading-[18px] font-bold text-[#1E293B]">
            {formatTime(shownDuration)}
          </span>
        </div>

        {/* controls: mute, back 10s, play/pause, forward 10s, close */}
        <div className="h-[25px] flex items-center gap-[50px] mobile:gap-[24px]">
          <Button
            type="text"
            className={`${CONTROL_BUTTON} ${isMuted ? 'opacity-40' : ''}`}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            onClick={toggleMute}
          >
            <Image preview={false} src="/assets/icons/voice.svg" alt="" />
          </Button>
          <Button
            type="text"
            className={CONTROL_BUTTON}
            aria-label={`Back ${SKIP_SECONDS} seconds`}
            onClick={() => seekTo(shownTime - SKIP_SECONDS)}
          >
            <Image preview={false} src="/assets/icons/backward.svg" alt="" />
          </Button>
          <Button
            type="text"
            className={CONTROL_BUTTON}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            disabled={!audioUrl}
            onClick={togglePlay}
          >
            {isPlaying ? (
              <PauseOutlined className="text-[24px]" />
            ) : (
              <Image preview={false} src="/assets/icons/play-btn.svg" alt="" />
            )}
          </Button>
          <Button
            type="text"
            className={CONTROL_BUTTON}
            aria-label={`Forward ${SKIP_SECONDS} seconds`}
            onClick={() => seekTo(shownTime + SKIP_SECONDS)}
          >
            <Image preview={false} src="/assets/icons/forward.svg" alt="" />
          </Button>
          <Button type="text" className={CONTROL_BUTTON} aria-label="Close" onClick={onClose}>
            <Image preview={false} src="/assets/icons/crosss.svg" alt="" />
          </Button>
        </div>
      </div>
    </div>
  );
}

MushafAudioPlayer.defaultProps = {
  embedded: false,
  onVerseComplete: undefined,
  scope: 'mushaf',
};

export default MushafAudioPlayer;
