import useMushafStore from '../store/mushafStore';

/**
 * Play / pause state for a play button (verse card, surah Listen, bookmark, tafsir).
 *
 * `isMine` says whether the verse being recited belongs to this button. When it
 * does and the audio comes from this button's player (`scope`), the button
 * shows pause and pauses / resumes that player; otherwise clicking starts its
 * own audio with `start`.
 */
const useMushafAudioButton = (
  scope: string,
  isMine: (playingVerseKey: string | null) => boolean,
  start: () => void,
) => {
  const isActive = useMushafStore((state) => state.activeAudio?.scope === scope
    && isMine(state.playingVerseKey));
  const isPlaying = useMushafStore((state) => state.isAudioPlaying) && isActive;

  const onClick = () => {
    const { activeAudio } = useMushafStore.getState();
    if (isActive && activeAudio) {
      if (isPlaying) activeAudio.pause();
      else activeAudio.play();
      return;
    }
    start();
  };

  return { isPlaying, isActive, onClick };
};

export default useMushafAudioButton;
