'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_MUSIC_VOLUME,
  readMusicEnabled,
  readMusicVolume,
  streamUrlWithBust,
  writeMusicEnabled,
  writeMusicVolume,
} from '@/lib/audio/backgroundMusic';

const RECONNECT_DELAY_MS = 2500;
const MAX_RECONNECT_ATTEMPTS = 12;

interface BackgroundMusicContextValue {
  playing: boolean;
  loading: boolean;
  error: string | null;
  volume: number;
  enabled: boolean;
  start: () => Promise<void>;
  stop: () => void;
  toggle: () => void;
  setVolume: (volume: number) => void;
  unlockFromUserGesture: () => void;
}

const BackgroundMusicContext = createContext<BackgroundMusicContextValue | null>(null);

export function BackgroundMusicProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const unlockedRef = useRef(false);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const startingRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolumeState] = useState(DEFAULT_MUSIC_VOLUME);
  const [enabled, setEnabled] = useState(true);

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const applyVolumeToAudio = useCallback((audio: HTMLAudioElement, vol: number, isEnabled: boolean) => {
    audio.volume = isEnabled ? Math.max(0, Math.min(1, vol)) : 0;
  }, []);

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = 'none';
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const attachStream = useCallback((audio: HTMLAudioElement) => {
    audio.src = streamUrlWithBust();
    audio.load();
  }, []);

  const scheduleReconnect = useCallback(() => {
    if (!readMusicEnabled()) return;

    clearReconnectTimer();
    reconnectAttemptsRef.current += 1;

    if (reconnectAttemptsRef.current > MAX_RECONNECT_ATTEMPTS) {
      setError('Stream unavailable — tap Play to retry.');
      setLoading(false);
      setPlaying(false);
      return;
    }

    reconnectTimerRef.current = setTimeout(() => {
      const audio = audioRef.current;
      if (!audio || !readMusicEnabled()) return;

      setLoading(true);
      attachStream(audio);
      applyVolumeToAudio(audio, readMusicVolume(), true);
      audio
        .play()
        .then(() => {
          reconnectAttemptsRef.current = 0;
          setError(null);
        })
        .catch(() => scheduleReconnect());
    }, RECONNECT_DELAY_MS);
  }, [attachStream, applyVolumeToAudio, clearReconnectTimer]);

  const start = useCallback(async () => {
    if (startingRef.current) return;
    startingRef.current = true;
    setError(null);
    setLoading(true);
    writeMusicEnabled(true);
    setEnabled(true);

    const audio = ensureAudio();
    const vol = readMusicVolume();
    setVolumeState(vol);

    const onPlaying = () => {
      reconnectAttemptsRef.current = 0;
      setPlaying(true);
      setLoading(false);
      setError(null);
    };

    const onPause = () => setPlaying(false);

    const onError = () => {
      setPlaying(false);
      scheduleReconnect();
    };

    const onStalled = () => {
      if (readMusicEnabled() && !audio.paused) {
        scheduleReconnect();
      }
    };

    const onEnded = () => {
      if (readMusicEnabled()) scheduleReconnect();
    };

    audio.removeEventListener('playing', onPlaying);
    audio.removeEventListener('pause', onPause);
    audio.removeEventListener('error', onError);
    audio.removeEventListener('stalled', onStalled);
    audio.removeEventListener('ended', onEnded);

    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audio.addEventListener('stalled', onStalled);
    audio.addEventListener('ended', onEnded);

    attachStream(audio);
    applyVolumeToAudio(audio, vol, true);

    try {
      await audio.play();
    } catch (err) {
      setLoading(false);
      setPlaying(false);
      const blocked = err instanceof DOMException && err.name === 'NotAllowedError';
      if (!blocked) {
        setError('Could not start playback. Tap Play to try again.');
      }
    } finally {
      startingRef.current = false;
    }
  }, [applyVolumeToAudio, attachStream, ensureAudio, scheduleReconnect]);

  const stop = useCallback(() => {
    clearReconnectTimer();
    reconnectAttemptsRef.current = 0;
    writeMusicEnabled(false);
    setEnabled(false);

    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }

    setPlaying(false);
    setLoading(false);
  }, [clearReconnectTimer]);

  const toggle = useCallback(() => {
    if (playing || loading) {
      stop();
    } else {
      void start();
    }
  }, [loading, playing, start, stop]);

  const setVolume = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(1, next));
      setVolumeState(clamped);
      writeMusicVolume(clamped);
      const audio = audioRef.current;
      if (audio) {
        applyVolumeToAudio(audio, clamped, readMusicEnabled());
      }
    },
    [applyVolumeToAudio]
  );

  const unlockFromUserGesture = useCallback(() => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;

    const isEnabled = readMusicEnabled();
    const vol = readMusicVolume();
    setEnabled(isEnabled);
    setVolumeState(vol);

    if (isEnabled && vol > 0) {
      void start();
    }
  }, [start]);

  useEffect(() => {
    setVolumeState(readMusicVolume());
    setEnabled(readMusicEnabled());

    const onInteract = () => unlockFromUserGesture();
    document.addEventListener('pointerdown', onInteract, { once: true, passive: true });
    document.addEventListener('keydown', onInteract, { once: true });

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'gs-volume' && e.newValue != null) {
        const vol = parseFloat(e.newValue);
        if (Number.isFinite(vol)) setVolumeState(Math.max(0, Math.min(1, vol)));
      }
      if (e.key === 'gs-sound-enabled' && e.newValue != null) {
        const next = e.newValue === 'true';
        setEnabled(next);
        if (!next) stop();
        else if (unlockedRef.current) void start();
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      document.removeEventListener('pointerdown', onInteract);
      document.removeEventListener('keydown', onInteract);
      window.removeEventListener('storage', onStorage);
      clearReconnectTimer();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
    };
  }, [clearReconnectTimer, start, stop, unlockFromUserGesture]);

  const value = useMemo(
    () => ({
      playing,
      loading,
      error,
      volume,
      enabled,
      start,
      stop,
      toggle,
      setVolume,
      unlockFromUserGesture,
    }),
    [playing, loading, error, volume, enabled, start, stop, toggle, setVolume, unlockFromUserGesture]
  );

  return (
    <BackgroundMusicContext.Provider value={value}>{children}</BackgroundMusicContext.Provider>
  );
}

export function useBackgroundMusic() {
  const ctx = useContext(BackgroundMusicContext);
  if (!ctx) {
    throw new Error('useBackgroundMusic must be used within BackgroundMusicProvider');
  }
  return ctx;
}