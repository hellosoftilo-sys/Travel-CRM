'use server';

import { revalidatePath } from 'next/cache';
import { serverFetch } from '@/lib/serverFetch';
import { Quotation } from '@/types/api';

export async function getLeadQuotations(leadId: string): Promise<Quotation[]> {
  const res = await serverFetch.get(`/leads/${leadId}/quotations`);
  if (!res.ok) return [];
  return (await res.json()) as Quotation[];
}

export async function getSingleQuotation(
  id: string,
): Promise<Quotation | null> {
  const res = await serverFetch.get(`/quotations/${id}`);
  if (!res.ok) return null;
  return (await res.json()) as Quotation;
}

export async function createQuotation(
  leadId: string,
  payload: {
    items: Array<{
      packageId?: string;
      title?: string;
      label?: string;
      description?: string;
      quantity: number;
      unitPrice: number;
    }>;
    discount?: number;
    taxRate?: number;
    currency?: string;
    validUntil?: string;
    terms?: string;
    termsAndConditions?: string;
    notes?: string;
  },
): Promise<{ success: boolean; message: string; data?: Quotation }> {
  const normalizedPayload = {
    ...payload,
    items: payload.items.map((item) => ({
      packageId: item.packageId || undefined,
      title: (item.title || item.label || '').trim(),
      description: item.description?.trim() || undefined,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  };

  const res = await serverFetch.post(`/leads/${leadId}/quotations`, {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(normalizedPayload),
  });

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const details = Array.isArray(body?.details)
      ? body.details.filter((d: unknown) => typeof d === 'string').join(' • ')
      : '';
    return {
      success: false,
      message: details
        ? `${body?.message || 'Failed to create quotation'}: ${details}`
        : body?.message || 'Failed to create quotation',
    };
  }

  const created = (
    body && typeof body === 'object' && 'data' in body && body.data
      ? body.data
      : body
  ) as Quotation;

  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath('/dashboard/finances');
  revalidatePath('/dashboard');

  return {
    success: true,
    message: 'Bill/quotation created with server-verified pricing',
    data: created,
  };
}

export async function approveQuotation(
  quotationId: string,
  leadId?: string,
): Promise<{ success: boolean; message: string; data?: Quotation }> {
  const res = await serverFetch.post(`/quotations/${quotationId}/approve`);
  const body = await res.json().catch(() => null);

  if (!res.ok) {
    return {
      success: false,
      message: body?.message || 'Failed to approve quotation',
    };
  }

  const approved = (
    body && typeof body === 'object' && 'data' in body && body.data
      ? body.data
      : body
  ) as Quotation;

  revalidatePath(`/dashboard/quotations/${quotationId}`);
  if (leadId) {
    revalidatePath(`/dashboard/leads/${leadId}`);
  }
  revalidatePath('/dashboard/leads');
  revalidatePath('/dashboard/finances');
  revalidatePath('/dashboard');

  return {
    success: true,
    message: 'Quotation approved and locked for PDF export',
    data: approved,
  };
}
