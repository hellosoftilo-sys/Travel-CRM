'use server';

import { revalidatePath } from 'next/cache';
import { serverFetch } from '@/lib/serverFetch';
import type {
  FinanceOverview,
  LeadFinancialSummary,
  PaginatedResponse,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
} from '@/types/api';

const EMPTY_OVERVIEW: FinanceOverview = {
  totals: {
    totalBilled: 0,
    totalCollected: 0,
    totalDue: 0,
    todayCollected: 0,
    monthCollected: 0,
    confirmedPaymentsCount: 0,
    paidFilesCount: 0,
    partialFilesCount: 0,
    unpaidFilesCount: 0,
  },
  byMethod: {},
  receivables: [],
};

function formatApiError(
  body: { message?: string; details?: unknown } | null,
  fallback: string,
): string {
  if (Array.isArray(body?.details) && body.details.length > 0) {
    const joined = body.details
      .filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
      .join(' • ');
    if (joined) return `${body?.message || fallback}: ${joined}`;
  }
  return body?.message || fallback;
}

export async function getFinancesOverview(): Promise<FinanceOverview> {
  const res = await serverFetch.get('/finances/overview');
  if (!res.ok) return EMPTY_OVERVIEW;
  const raw = (await res.json().catch(() => null)) as FinanceOverview | null;
  return raw ?? EMPTY_OVERVIEW;
}

export async function getPaymentsLedger(params?: {
  page?: number;
  limit?: number;
  search?: string;
  method?: PaymentMethod;
  status?: PaymentStatus;
  leadId?: string;
}): Promise<PaginatedResponse<PaymentRecord>> {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.search) query.set('search', params.search);
  if (params?.method) query.set('method', params.method);
  if (params?.status) query.set('status', params.status);
  if (params?.leadId) query.set('leadId', params.leadId);

  const res = await serverFetch.get(
    `/payments${query.toString() ? `?${query.toString()}` : ''}`,
  );
  if (!res.ok) {
    return {
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 0 },
    };
  }
  return (await res.json()) as PaginatedResponse<PaymentRecord>;
}

export async function recordLeadPayment(
  leadId: string,
  payload: {
    quotationId?: string;
    totalCost?: number;
    amount: number;
    method: PaymentMethod;
    reference?: string;
    note?: string;
    paidAt?: string;
  },
): Promise<{
  success: boolean;
  message: string;
  data?: {
    payment: PaymentRecord;
    financialSummary: LeadFinancialSummary;
  };
}> {
  const res = await serverFetch.post(`/leads/${leadId}/payments`, {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    return {
      success: false,
      message: formatApiError(body, 'Failed to record payment'),
    };
  }

  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath('/dashboard/leads');
  revalidatePath('/dashboard/finances');
  revalidatePath('/dashboard');

  return {
    success: true,
    message: 'Payment recorded successfully',
    data: body as {
      payment: PaymentRecord;
      financialSummary: LeadFinancialSummary;
    },
  };
}

export async function voidPaymentAction(
  paymentId: string,
  reason: string,
  leadId?: string,
): Promise<{
  success: boolean;
  message: string;
}> {
  const res = await serverFetch.post(`/payments/${paymentId}/void`, {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    return {
      success: false,
      message: formatApiError(body, 'Failed to void payment'),
    };
  }

  if (leadId) revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath('/dashboard/leads');
  revalidatePath('/dashboard/finances');
  revalidatePath('/dashboard');

  return {
    success: true,
    message: 'Payment voided and balance recalculated',
  };
}
