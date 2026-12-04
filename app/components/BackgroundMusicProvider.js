'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export const BACKGROUND_MUSIC_PREFERENCE_KEY = 'secret-santa-music-preference';

const BackgroundMusicContext = createContext(null);

export function useBackgroundMusic() {
  const music = useContext(BackgroundMusicContext);
  if (!music) {
    throw new Error('useBackgroundMusic must be used within BackgroundMusicProvider.');
  }
  return music;
}

export default function BackgroundMusicProvider({ children }) {
  const audioRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [needsUserGesture, setNeedsUserGesture] = useState(true);

  const enableMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return false;

    window.localStorage.setItem(BACKGROUND_MUSIC_PREFERENCE_KEY, 'enabled');
    audio.muted = false;
    setIsMuted(false);
    try {
      await audio.play();
      setNeedsUserGesture(false);
      return true;
    } catch {
      setNeedsUserGesture(true);
      return false;
    }
  }, []);

  const disableMusic = useCallback(() => {
    window.localStorage.setItem(BACKGROUND_MUSIC_PREFERENCE_KEY, 'disabled');
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.muted = true;
    }
    setIsMuted(true);
    setIsPlaying(false);
    setNeedsUserGesture(true);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    let isActive = true;
    const handlePlay = () => {
      if (!isActive) return;
      setIsPlaying(true);
      setNeedsUserGesture(false);
    };
    const handlePause = () => {
      if (isActive) {
        setIsPlaying(false);
        setNeedsUserGesture(true);
      }
    };

    audio.volume = 0.5;
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    const musicPreference = window.localStorage.getItem(BACKGROUND_MUSIC_PREFERENCE_KEY);
    if (musicPreference === 'enabled') {
      void enableMusic();
    } else if (musicPreference === 'disabled') {
      audio.muted = true;
      setIsMuted(true);
    }

    return () => {
      isActive = false;
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.pause();
    };
  }, [enableMusic]);

  const toggleMusic = useCallback(async () => {
    if (isPlaying && !isMuted) {
      disableMusic();
      return;
    }

    await enableMusic();
  }, [disableMusic, enableMusic, isMuted, isPlaying]);

  const label = needsUserGesture && !isPlaying
    ? 'Start background music'
    : isMuted
      ? 'Unmute background music'
      : 'Mute background music';

  return (
    <BackgroundMusicContext.Provider
      value={{ isMuted, isPlaying, needsUserGesture, label, enableMusic, disableMusic, toggleMusic }}
    >
      <audio ref={audioRef} src="/bgm.mp3" loop preload="auto" aria-hidden="true" />
      {children}
    </BackgroundMusicContext.Provider>
  );
}
