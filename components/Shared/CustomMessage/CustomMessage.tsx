/* eslint-disable consistent-return */
/* eslint-disable no-plusplus */
import { Button } from 'antd';
import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

type MessageType = 'error' | 'success' | 'warning' | 'info';

interface MessageItem {
  id: number;
  type: MessageType;
  content: string;
  duration: number; // ms
}

type Listener = (items: MessageItem[]) => void;

let items: MessageItem[] = [];
let listeners: Listener[] = [];
let uid = 0;

function emit() {
  listeners.forEach((l) => l(items));
}

function push(type: MessageType, content: string, duration = 4000) {
  const id = ++uid;
  items = [...items, {
 id, type, content: content || 'Something went wrong.', duration,
}];
  emit();
  return id;
}

function dismiss(id: number) {
  items = items.filter((i) => i.id !== id);
  emit();
}

/** Static API — mirrors antd's `message.error/success/warning/info` */
export const customMessage = {
  error: (content: string, duration?: number) => push('error', content, duration),
  success: (content: string, duration?: number) => push('success', content, duration),
  warning: (content: string, duration?: number) => push('warning', content, duration),
  info: (content: string, duration?: number) => push('info', content, duration),
  destroy: (id?: number) => {
    if (id) dismiss(id);
    else {
      items = [];
      emit();
    }
  },
};

// ---- Icons (inline SVG, no external icon package required) ----------------

const iconPaths: Record<MessageType, React.ReactNode> = {
  error: (
    <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7">
      <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.12" />
      <path
        d="M15 9l-6 6M9 9l6 6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  ),
  success: (
    <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7">
      <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.12" />
      <path
        d="M8 12.5l2.5 2.5L16 9.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  warning: (
    <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7">
      <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.12" />
      <path d="M12 8v5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="16.2" r="1.1" fill="currentColor" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7">
      <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.12" />
      <path d="M12 11v5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="7.8" r="1.1" fill="currentColor" />
    </svg>
  ),
};

// Colors keyed to the app's palette (teal brand, red/orange/green accents
// already used in the dashboard's status badges & icons).
const theme: Record<MessageType, { text: string; bg: string; ring: string; bar: string }> = {
  error: {
 text: 'text-rose-600', bg: 'bg-rose-50', ring: 'ring-rose-100', bar: 'bg-rose-500',
},
  success: {
 text: 'text-teal-600', bg: 'bg-teal-50', ring: 'ring-teal-100', bar: 'bg-teal-500',
},
  warning: {
    text: 'text-amber-600',
    bg: 'bg-amber-50',
    ring: 'ring-amber-100',
    bar: 'bg-amber-500',
  },
  info: {
 text: 'text-sky-600', bg: 'bg-sky-50', ring: 'ring-sky-100', bar: 'bg-sky-500',
},
};

const titles: Record<MessageType, string> = {
  error: 'Something went wrong',
  success: 'Success',
  warning: 'Warning',
  info: 'Notice',
};

function MessageCard({ item }: { item: MessageItem }) {
  const [closing, setClosing] = useState(false);
  const c = theme[item.type];

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(() => dismiss(item.id), 180);
  }, [item.id]);

  useEffect(() => {
    if (item.duration <= 0) return;
    const t = setTimeout(close, item.duration);
    return () => clearTimeout(t);
  }, [item.duration, close]);

  return (
    <div
      className={`pointer-events-auto w-[380px] max-w-[90vw] rounded-2xl bg-white shadow-2xl ring-1 ${c.ring} overflow-hidden transition-all duration-200 ${
        closing ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
      }`}
      role="alert"
    >
      <div className="flex items-start gap-3 px-5 pt-5 pb-4">
        <div className={`shrink-0 ${c.text}`}>{iconPaths[item.type]}</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900">{titles[item.type]}</p>
          <p className="mt-1 text-sm text-gray-600 break-words">{item.content}</p>
        </div>
        <Button
          onClick={close}
          aria-label="Close"
          className="shrink-0 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </Button>
      </div>
      {item.duration > 0 && (
        <div className="h-1 w-full bg-gray-100">
          <div
            className={`h-full ${c.bar} animate-[shrink_linear_forwards]`}
            style={{ animationDuration: `${item.duration}ms` }}
          />
        </div>
      )}
    </div>
  );
}

/** Mount once near the app root. Renders every active message centered on screen. */
export function CustomMessagePortal() {
  const [list, setList] = useState<MessageItem[]>(items);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const listener: Listener = (next) => setList([...next]);
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  if (!mounted) return null;

  return createPortal(
    <>
      <style>{`@keyframes shrink { from { width: 100%; } to { width: 0%; } }`}</style>
      <div className="pointer-events-none fixed inset-0 z-[9999] flex items-center justify-center">
        {/* dim backdrop only when a message is showing, click-through disabled while visible */}
        {list.length > 0 && (
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] transition-opacity" />
        )}
        <div className="relative flex flex-col gap-3">
          {list.map((item) => (
            <MessageCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </>,
    document.body,
  );
}
