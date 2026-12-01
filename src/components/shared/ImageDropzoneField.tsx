'use client';

import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { getCountryImageUploadSignatureAction } from '@/services/media/media.service';

const DEFAULT_ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic'];
const DEFAULT_MAX_BYTES = 15728640; // 15 MB

interface ImageDropzoneFieldProps {
  label?: string;
  helperText?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
}

function uploadToCloudinaryWithProgress(
  uploadUrl: string,
  formData: FormData,
  onProgress: (percent: number) => void,
): Promise<{ secureUrl: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || '{}') as {
          secure_url?: string;
          error?: { message?: string };
        };
        if (xhr.status >= 200 && xhr.status < 300 && parsed.secure_url) {
          onProgress(100);
          resolve({ secureUrl: parsed.secure_url });
          return;
        }
        reject(
          new Error(
            parsed.error?.message ||
              `Cloudinary upload failed (HTTP ${xhr.status})`,
          ),
        );
      } catch {
        reject(new Error(`Cloudinary upload failed (HTTP ${xhr.status})`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading image to Cloudinary'));
    };

    xhr.send(formData);
  });
}

/**
 * Drag-and-drop image uploader backed by signed Cloudinary uploads.
 */
export function ImageDropzoneField({
  label = 'Destination Cover Photo',
  helperText = 'Drag & drop a landscape photo (JPG, PNG, WebP, AVIF, HEIC • max 15 MB) or click to browse. Displayed on public destination cards.',
  value,
  onChange,
  onUploadingChange,
}: ImageDropzoneFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const setUploadingState = (next: boolean) => {
    setUploading(next);
    onUploadingChange?.(next);
  };

  const handleFile = async (file: File) => {
    setUploadError(null);

    const ext = file.name.includes('.')
      ? file.name.split('.').pop()?.trim().toLowerCase() || ''
      : '';

    if (ext && !DEFAULT_ALLOWED_FORMATS.includes(ext)) {
      setUploadError(
        `Unsupported format ".${ext}". Allowed: ${DEFAULT_ALLOWED_FORMATS.join(', ').toUpperCase()}.`,
      );
      return;
    }

    if (file.size > DEFAULT_MAX_BYTES) {
      setUploadError('Image exceeds the maximum 15 MB limit.');
      return;
    }

    setUploadingState(true);
    setProgress(5);

    try {
      const sigRes = await getCountryImageUploadSignatureAction({
        fileName: file.name,
        mimeType: file.type || undefined,
        fileSize: file.size,
      });

      if (!sigRes.success || !sigRes.data) {
        throw new Error(
          sigRes.message || 'Could not authorize Cloudinary upload.',
        );
      }

      const sig = sigRes.data;
      if (sig.maxBytes && file.size > sig.maxBytes) {
        const maxMb = (sig.maxBytes / (1024 * 1024))
          .toFixed(1)
          .replace(/\.0$/, '');
        throw new Error(`Image exceeds server maximum size (${maxMb} MB).`);
      }

      const body = new FormData();
      body.append('file', file);
      body.append('api_key', sig.apiKey);
      body.append('timestamp', String(sig.timestamp));
      body.append('folder', sig.folder);
      body.append('signature', sig.signature);
      if (sig.uploadPreset) {
        body.append('upload_preset', sig.uploadPreset);
      }

      const { secureUrl } = await uploadToCloudinaryWithProgress(
        sig.uploadUrl,
        body,
        setProgress,
      );
      onChange(secureUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Failed to upload image.',
      );
    } finally {
      setUploadingState(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (uploading) return;

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      void handleFile(droppedFile);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-sm font-medium text-slate-700">
          {label}
        </label>
        {value && !uploading && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setUploadError(null);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove Photo
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.avif,.heic,image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
        className="hidden"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          e.target.value = '';
          if (picked) {
            void handleFile(picked);
          }
        }}
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          if (!uploading) inputRef.current?.click();
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!isDragging) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-xl border-2 border-dashed transition-all ${
          isDragging
            ? 'border-teal-600 bg-teal-50/80 ring-2 ring-teal-500/20'
            : value
              ? 'border-slate-300 bg-slate-50 hover:border-teal-600'
              : 'border-slate-300 bg-slate-50/80 hover:border-teal-600 hover:bg-teal-50/30'
        } ${uploading ? 'cursor-wait' : 'cursor-pointer'}`}
      >
        {value ? (
          <div className="relative aspect-[16/9] max-h-64 w-full bg-slate-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Country destination cover preview"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
            <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-lg bg-slate-950/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                Drop a new image here or click to replace
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-xs">
                <ImagePlus className="h-3.5 w-3.5 text-teal-700" />
                Change Photo
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-9 text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-600/20 bg-white text-teal-700 shadow-2xs">
              <UploadCloud className="h-6 w-6" />
            </span>
            <p className="text-sm font-semibold text-slate-800">
              {isDragging
                ? 'Drop image here to upload'
                : 'Drag & drop country photo here, or click to select'}
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              {helperText}
            </p>
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/90 px-6 backdrop-blur-xs">
            <Loader2 className="h-7 w-7 animate-spin text-teal-700" />
            <p className="mt-2 text-sm font-semibold text-slate-800">
              Uploading photo to Cloudinary... {progress}%
            </p>
            <div className="mt-2.5 h-1.5 w-56 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-teal-700 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {uploadError && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {uploadError}
        </p>
      )}

      <div>
        <label className="mb-1 block text-[11px] font-medium text-slate-500">
          Or paste image URL directly (optional)
        </label>
        <input
          type="url"
          value={value}
          disabled={uploading}
          onChange={(e) => {
            setUploadError(null);
            onChange(e.target.value);
          }}
          placeholder="https://res.cloudinary.com/..."
          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
        />
      </div>
    </div>
  );
}
