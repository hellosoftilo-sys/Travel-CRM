'use server';

import { serverFetch } from '@/lib/serverFetch';

export interface CloudinaryUploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  uploadPreset?: string;
  uploadUrl: string;
  allowedFormats: string[];
  maxBytes: number;
}

export async function getCountryImageUploadSignatureAction(params: {
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
}): Promise<{
  success: boolean;
  message?: string;
  data?: CloudinaryUploadSignature;
}> {
  const res = await serverFetch.post('/admin/media/upload-signature', {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      scope: 'countries',
      fileName: params.fileName,
      mimeType: params.mimeType,
      fileSize: params.fileSize,
    }),
  });

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    return {
      success: false,
      message:
        body?.message || 'Unable to authorize Cloudinary photo upload',
    };
  }

  return {
    success: true,
    data: body as CloudinaryUploadSignature,
  };
}
