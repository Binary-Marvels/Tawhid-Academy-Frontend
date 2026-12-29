import useMushafStore from '../store/mushafStore';

// one word recitation at a time, and never on top of a verse / surah recitation
let activeWordAudio: HTMLAudioElement | null = null;
const WORD_AUDIO_BASE_URL = 'https://audio.qurancdn.com/';

export const stopWordAudio = () => {
  activeWordAudio?.pause();
  activeWordAudio = null;
};

// plays a word (word.audio_url); pauses the mushaf / tafsir / bookmark player first
export const playWordAudio = (audioUrl: string) => {
  const { activeAudio, isAudioPlaying } = useMushafStore.getState();
  if (activeAudio && isAudioPlaying) activeAudio.pause();
  stopWordAudio();
  activeWordAudio = new Audio(new URL(audioUrl, WORD_AUDIO_BASE_URL).toString());
  return activeWordAudio.play();
};
