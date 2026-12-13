'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { Locale } from '@/domain/entities/classHub';
import { TRANSLATIONS } from '@/domain/services/i18n';
import { LocalStorageProfilePhotoRepository } from '@/infrastructure/repositories/localStorageClassHubRepository';
import { resizeImageToSquareDataUrl } from '@/infrastructure/services/imageResizer';

const photoRepo = new LocalStorageProfilePhotoRepository();
const listeners = new Set<() => void>();

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getServerPhoto(): string | null {
  return null;
}

export function useProfilePhoto(email: string | null) {
  const getSnapshot = useCallback(
    () => (email ? photoRepo.getPhoto(email) : null),
    [email]
  );

  const photoUrl = useSyncExternalStore(subscribe, getSnapshot, getServerPhoto);

  const uploadPhoto = useCallback(
    async (file: File, locale: Locale): Promise<{ ok: boolean; message: string }> => {
      const t = TRANSLATIONS[locale].toast;
      if (!email) {
        return { ok: false, message: t.photoFailed };
      }

      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        return { ok: false, message: t.photoInvalidType };
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        return { ok: false, message: t.photoTooLarge };
      }

      try {
        const dataUrl = await resizeImageToSquareDataUrl(file, 256, 0.85);
        const saved = photoRepo.setPhoto(email, dataUrl);
        if (!saved) {
          return { ok: false, message: t.photoStorageFull };
        }
        listeners.forEach((listener) => listener());
        return { ok: true, message: t.photoUpdated };
      } catch {
        return { ok: false, message: t.photoFailed };
      }
    },
    [email]
  );

  const removePhoto = useCallback(
    (locale: Locale): { ok: boolean; message: string } => {
      const t = TRANSLATIONS[locale].toast;
      if (email) {
        photoRepo.removePhoto(email);
        listeners.forEach((listener) => listener());
      }
      return { ok: true, message: t.photoRemoved };
    },
    [email]
  );

  return { photoUrl, uploadPhoto, removePhoto };
}
