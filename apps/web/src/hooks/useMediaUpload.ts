'use client';
import { useCallback, useState } from 'react';
import { trpc } from '@/utils/trpc';

export type UploadResult = {
  publicUrl: string;
  key: string;
  mediaType: 'image' | 'audio';
  aspectRatio?: number;
  durationMs?: number;
};

export function useMediaUpload() {
  const [progress, setProgress] = useState<Record<string, number>>({});
  const getUrl = trpc.mutation.getUploadUrl.useMutation();

  const uploadFile = useCallback(
    async (file: File): Promise<UploadResult> => {
      const { putUrl, publicUrl, key } = await getUrl.mutateAsync({
        fileName: file.name,
        contentType: file.type,
      });

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress((p) => ({ ...p, [file.name]: e.loaded / e.total }));
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error(`Upload failed ${xhr.status}`));
        };
        xhr.onerror = () => reject(new Error('Network error'));
        xhr.open('PUT', putUrl);
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.send(file);
      });

      setProgress((p) => ({ ...p, [file.name]: 1 }));

      let aspectRatio: number | undefined;
      let durationMs: number | undefined;

      if (file.type.startsWith('image/')) {
        aspectRatio = await new Promise((res) => {
          const url = URL.createObjectURL(file);
          const img = new Image();
          img.onload = () => { res(img.naturalWidth / img.naturalHeight); URL.revokeObjectURL(url); };
          img.src = url;
        });
      } else if (file.type.startsWith('audio/')) {
        durationMs = await new Promise((res) => {
          const url = URL.createObjectURL(file);
          const audio = new Audio();
          audio.onloadedmetadata = () => { res(Math.round(audio.duration * 1000)); URL.revokeObjectURL(url); };
          audio.src = url;
        });
      }

      return { publicUrl, key, mediaType: file.type.startsWith('image/') ? 'image' : 'audio', aspectRatio, durationMs };
    },
    [getUrl]
  );

  const clearProgress = useCallback((name: string) => setProgress(p => { const n={...p}; delete n[name]; return n; }), []);

  return { uploadFile, progress, clearProgress };
}