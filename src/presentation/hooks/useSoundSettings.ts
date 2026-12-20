'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  KasSoundType,
  NavSoundStyle,
  playKasAudioEffect,
  playNavAudioEffect,
} from '@/infrastructure/services/soundEffects';

const SOUND_STORAGE_KEY = 'classhub_sound_settings_v1';

interface SoundSettings {
  muted: boolean;
  style: NavSoundStyle;
}

const DEFAULT_SETTINGS: SoundSettings = {
  muted: false,
  style: 'pop',
};

function loadSoundSettings(): SoundSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SoundSettings>;
    return {
      muted: Boolean(parsed.muted),
      style: parsed.style === 'click' ? 'click' : 'pop',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useSoundSettings() {
  const [settings, setSettings] = useState<SoundSettings>(() => loadSoundSettings());

  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const playNavSound = useCallback(() => {
    if (settings.muted) return;
    playNavAudioEffect(settings.style);
  }, [settings.muted, settings.style]);

  const playKasSound = useCallback(
    (type: KasSoundType) => {
      if (settings.muted) return;
      playKasAudioEffect(type);
    },
    [settings.muted]
  );

  const toggleMute = useCallback(() => {
    setSettings((prev) => {
      const nextMuted = !prev.muted;
      if (!nextMuted) {
        playNavAudioEffect(prev.style);
      }
      return { ...prev, muted: nextMuted };
    });
  }, []);

  const setSoundStyle = useCallback((style: NavSoundStyle) => {
    setSettings((prev) => {
      if (!prev.muted) {
        playNavAudioEffect(style);
      }
      return { ...prev, style };
    });
  }, []);

  return {
    muted: settings.muted,
    soundStyle: settings.style,
    toggleMute,
    setSoundStyle,
    playNavSound,
    playKasSound,
  };
}
