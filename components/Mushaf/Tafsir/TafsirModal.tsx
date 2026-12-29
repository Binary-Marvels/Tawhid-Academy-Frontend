import React, { useEffect, useState } from 'react';
import { Modal } from 'antd';
import {
  MushafAudioTrack, MushafSelectedWord, MushafSurah, MushafVerse,
} from '../../../interface/mushaf.interface';
import TafsirContent from './TafsirContent';
import MushafAudioPlayer from '../Content/MushafAudioPlayer';
import TafsirTop, { TafsirHeader } from './TafsirTop';
import { stopWordAudio } from '../../../utils/mushafWordAudio';
import useMushafStore from '../../../store/mushafStore';

function TafsirModal({
  open,
  onClose,
  surahs,
  surahId,
  onSelectSurah,
  verses,
  verseId,
  onChangeVerse,
  word,
  onChangeWord,
  completedVerseKeys,
}: {
  open: boolean;
  onClose: () => void;
  surahs: MushafSurah[];
  surahId: number;
  onSelectSurah: (id: number) => void;
  verses: MushafVerse[];
  verseId: number;
  onChangeVerse: (id: number) => void;
  word: MushafSelectedWord | null;
  onChangeWord: (word: MushafSelectedWord | null) => void;
  completedVerseKeys: string[];
}) {
  const verseIndex = verses.findIndex((item) => item.id === verseId);
  const verse = verses[verseIndex];
  const [audioTrack, setAudioTrack] = useState<MushafAudioTrack | null>(null);
  // another verse or surah in the tafsir stops the audio
  useEffect(() => {
    setAudioTrack(null);
  }, [verseId]);
  // however the modal closes (its x, Esc, the mask or the page closing it), its
  // recitation and a word being recited stop. The player is paused directly: a closed
  // antd Modal stops re-rendering its content, so clearing the track alone left the
  // (hidden) player playing.
  const stopTafsirAudio = () => {
    const { activeAudio } = useMushafStore.getState();
    if (activeAudio?.scope === 'tafsir') activeAudio.pause();
    stopWordAudio();
    setAudioTrack(null);
  };
  useEffect(() => {
    if (!open) stopTafsirAudio();
  }, [open]);
  const closeModal = () => {
    stopTafsirAudio();
    onClose();
  };

  return (
    <Modal
      rootClassName="mushaf-scrollbar"
      open={open}
      onCancel={closeModal}
      centered
      footer={null}
      width={1065}
      closable={false}
      style={{ maxWidth: '95vw' }}
      styles={{
        content: { borderRadius: '12px', padding: 0, overflow: 'hidden' },
        body: { padding: 0 },
      }}
    >
      <div
        className="w-full flex flex-col overflow-hidden"
        style={{ height: 'min(85vh, 900px)', maxHeight: 'calc(100vh - 48px)' }}
      >
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          <div className="sticky top-0 z-20 flex flex-col bg-white pt-[35px] px-[24px] mobile:pt-[20px] mobile:px-[12px]">
            <TafsirHeader
              onClose={closeModal}
              surahs={surahs}
              surahId={surahId}
              onSelectSurah={onSelectSurah}
              verses={verses}
              verseIndex={verseIndex}
              onChangeVerse={onChangeVerse}
            />
          </div>
          <div className={`flex flex-col gap-[10px] px-[24px] pb-[25px] mobile:px-[12px] mobile:pb-[16px] ${
            verse ? 'pt-[20px]' : ''
          }`}
          >
            <TafsirTop
              verses={verses}
              verseIndex={verseIndex}
              word={word}
              onChangeWord={onChangeWord}
              onPlay={setAudioTrack}
              quranVerse={verse?.quranVerse}
              isCompleted={!!verse && completedVerseKeys.includes(verse.verseKey)}
            />
            {/* the real tafsir of the verse shown above */}
            <TafsirContent verseKey={verse?.verseKey} />
          </div>
        </div>
        {audioTrack && (
          <div className="shrink-0 bg-white px-[24px] mobile:px-[12px]">
            <MushafAudioPlayer
              track={audioTrack}
              embedded
              scope="tafsir"
              onClose={() => setAudioTrack(null)}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}

export default TafsirModal;
