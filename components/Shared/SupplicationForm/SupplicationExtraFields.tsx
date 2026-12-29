/* eslint-disable jsx-a11y/media-has-caption */
/* eslint-disable react/require-default-props */
import React, { useEffect, useMemo, useRef } from 'react';
import {
 Button, Form, Input, message,
} from 'antd';
import { DeleteOutlined, SoundOutlined, UploadOutlined } from '@ant-design/icons';

// Subtitle, transliteration and audio for Dua's and Kalma's (shown on the lesson screen).
// Used by the Add and Edit forms of both.

const LABEL_STYLE: React.CSSProperties = {
  fontSize: '17px',
  fontWeight: 400,
  color: '#000',
  opacity: 0.9,
};

const MAX_AUDIO_MB = 20;

function SupplicationExtraFields({
  audioFile,
  onAudioChange,
  existingAudioUrl,
  onRemoveExisting,
  subtitlePlaceholder = 'e.g. Kalima-e-Tayyiba',
}: {
  audioFile: File | null;
  onAudioChange: (file: File | null) => void;
  // saved audio (edit form); hidden once removed
  existingAudioUrl?: string | null;
  onRemoveExisting?: () => void;
  subtitlePlaceholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const newAudioUrl = useMemo(
    () => (audioFile ? URL.createObjectURL(audioFile) : null),
    [audioFile],
  );
  useEffect(() => () => {
    if (newAudioUrl) URL.revokeObjectURL(newAudioUrl);
  }, [newAudioUrl]);

  const playUrl = newAudioUrl || existingAudioUrl || null;

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      message.error('Only audio files are allowed (MP3, WAV, M4A, AAC, OGG)');
      return;
    }
    if (file.size > MAX_AUDIO_MB * 1024 * 1024) {
      message.error(`Audio must be smaller than ${MAX_AUDIO_MB} MB`);
      return;
    }
    onAudioChange(file);
  };

  const remove = () => {
    if (audioFile) onAudioChange(null);
    else onRemoveExisting?.();
  };

  return (
    <>
      <div className="flex flex-wrap gap-[20px]">
        <Form.Item
          label={<span style={LABEL_STYLE}>Subtitle (optional)</span>}
          name="subtitle"
          className="flex-1 min-w-[260px] mobile:w-full !mb-0"
        >
          <Input
            placeholder={subtitlePlaceholder}
            maxLength={120}
            style={{
 background: '#FFF', border: '1px solid #D5D7E0', borderRadius: 5, height: 52,
}}
          />
        </Form.Item>
        <Form.Item
          label={<span style={LABEL_STYLE}>Audio (optional)</span>}
          className="flex-1 min-w-[260px] mobile:w-full !mb-0"
        >
          <input
            ref={inputRef}
            type="file"
            accept="audio/*"
            style={{ display: 'none' }}
            onChange={pick}
          />
          {playUrl ? (
            <div className="flex items-center gap-2 h-[52px]">
              <audio controls src={playUrl} className="flex-1 min-w-0 h-[40px]" />
              <Button icon={<UploadOutlined />} onClick={() => inputRef.current?.click()} title="Replace audio" />
              <Button danger icon={<DeleteOutlined />} onClick={remove} title="Remove audio" />
            </div>
          ) : (
            <Button
              icon={<SoundOutlined />}
              onClick={() => inputRef.current?.click()}
              className="!h-[52px] w-full !rounded-[5px]"
              style={{ borderStyle: 'dashed', borderColor: '#979797' }}
            >
              Upload audio recitation
            </Button>
          )}
        </Form.Item>
      </div>
      <Form.Item
        label={<span style={LABEL_STYLE}>Transliteration (optional)</span>}
        name="transliteration"
        className="!mb-0"
      >
        <Input.TextArea
          placeholder="e.g. La ilaha illallahu Muhammadur Rasulullah"
          rows={3}
          style={{ resize: 'none', fontSize: '16px' }}
        />
      </Form.Item>
    </>
  );
}

export default SupplicationExtraFields;
