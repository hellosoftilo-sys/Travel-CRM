'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Receipt, Search, Wallet, XCircle } from 'lucide-react';
import { voidPaymentAction } from '@/services/payments/payments.service';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { StatCard } from '@/components/ui/StatCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { formatCurrency, formatDate } from '@/lib/utils';
import type {
  FinanceOverview,
  PaymentRecord,
  StaffRole,
} from '@/types/api';

export function FinancesDashboardClient({
  overview,
  payments,
  userRole,
}: {
  overview: FinanceOverview;
  payments: PaymentRecord[];
  userRole: StaffRole;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<'RECEIVABLES' | 'LEDGER'>(
    'RECEIVABLES',
  );
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [voidTargetId, setVoidTargetId] = useState<string | null>(null);
  const [voidReason, setVoidReason] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isOwner = userRole === 'OWNER_ADMIN';
  const query = search.trim().toLowerCase();

  const filteredReceivables = overview.receivables.filter((row) => {
    if (statusFilter !== 'ALL' && row.paymentStatus !== statusFilter) {
      return false;
    }
    if (!query) return true;
    return (
      row.customerName.toLowerCase().includes(query) ||
      (row.customerPhone || '').toLowerCase().includes(query) ||
      (row.trackingCode || '').toLowerCase().includes(query) ||
      (row.destination || '').toLowerCase().includes(query) ||
      (row.activeQuoteNumber || '').toLowerCase().includes(query)
    );
  });

  const filteredPayments = payments.filter((p) => {
    if (
      statusFilter === 'CONFIRMED' ||
      statusFilter === 'VOID'
    ) {
      if (p.status !== statusFilter) return false;
    }
    if (!query) return true;
    return (
      p.receiptNumber.toLowerCase().includes(query) ||
      (p.lead?.customerName || '').toLowerCase().includes(query) ||
      (p.reference || '').toLowerCase().includes(query) ||
      (p.note || '').toLowerCase().includes(query)
    );
  });

  const methodEntries = Object.entries(overview.byMethod || {}).filter(
    ([, val]) => Number(val) > 0,
  );

  const handleConfirmVoid = (payment: PaymentRecord) => {
    if (!voidReason.trim()) {
      setErrorMsg('Void reason is required.');
      return;
    }
    setErrorMsg(null);
    startTransition(async () => {
      const res = await voidPaymentAction(
        payment.id,
        voidReason.trim(),
        payment.leadId,
      );
      if (!res.success) {
        setErrorMsg(res.message);
        return;
      }
      setVoidTargetId(null);
      setVoidReason('');
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Agreed Billed"
          value={formatCurrency(overview.totals.totalBilled)}
          subtitle={`${overview.receivables.length} billed files`}
          trend="neutral"
          iconName="quotes"
        />
        <StatCard
          title="Total Cash Collected"
          value={formatCurrency(overview.totals.totalCollected)}
          subtitle={`${overview.totals.confirmedPaymentsCount} payments`}
          trend="up"
          iconName="revenue"
        />
        <StatCard
          title="Remaining Due (Receivable)"
          value={formatCurrency(overview.totals.totalDue)}
          subtitle={`${overview.totals.partialFilesCount + overview.totals.unpaidFilesCount} files with due`}
          trend={overview.totals.totalDue > 0 ? 'warning' : 'up'}
          iconName="followups"
        />
        <StatCard
          title="This Month Collected"
          value={formatCurrency(overview.totals.monthCollected)}
          subtitle={`Today: ${formatCurrency(overview.totals.todayCollected)}`}
          trend="up"
          iconName="revenue"
        />
      </div>

      {/* Method Breakdown */}
      {methodEntries.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 mr-2">
            <Wallet className="h-3.5 w-3.5 text-[#1E1B4B]" />
            Collections by Method:
          </span>
          {methodEntries.map(([method, total]) => (
            <span
              key={method}
              className="rounded-lg bg-slate-50 px-3 py-1 text-xs font-medium text-slate-800 tabular-nums"
            >
              {method.replace(/_/g, ' ')}:{' '}
              <strong className="text-[#1E1B4B]">{formatCurrency(total)}</strong>
            </span>
          ))}
        </div>
      )}

      {/* Main Card with Switcher & Search */}
      <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('RECEIVABLES');
                  setStatusFilter('ALL');
                }}
                className={`w-full rounded-xl px-4 py-2 text-xs font-semibold transition sm:w-auto ${
                  activeTab === 'RECEIVABLES'
                    ? 'bg-[#1E1B4B] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                Customer Due Balances ({overview.receivables.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('LEDGER');
                  setStatusFilter('ALL');
                }}
                className={`w-full rounded-xl px-4 py-2 text-xs font-semibold transition sm:w-auto ${
                  activeTab === 'LEDGER'
                    ? 'bg-[#1E1B4B] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                Installment Payment History ({payments.length})
              </button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customer, receipt #, ref..."
                  className="h-9 w-full bg-slate-50 pl-9 text-xs"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 w-full rounded-xl bg-slate-50 px-3 text-xs font-medium text-slate-800 ring-1 ring-inset ring-slate-200/80 sm:w-auto"
              >
                <option value="ALL">All Status</option>
                {activeTab === 'RECEIVABLES' ? (
                  <>
                    <option value="PARTIAL">Partial Due</option>
                    <option value="UNPAID">Unpaid</option>
                    <option value="PAID">Fully Paid</option>
                  </>
                ) : (
                  <>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="VOID">Voided</option>
                  </>
                )}
              </select>
            </div>
          </div>
          {errorMsg && (
            <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {errorMsg}
            </p>
          )}
        </CardHeader>

        <CardContent className="p-0">
          {activeTab === 'RECEIVABLES' ? (
            <>
              <div className="divide-y divide-slate-200/80 md:hidden">
                {filteredReceivables.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-500">
                    No billed customer records match your filter.
                  </div>
                ) : (
                  filteredReceivables.map((row) => (
                    <div key={row.leadId} className="space-y-2.5 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900">
                            {row.customerName}
                          </div>
                          <div className="text-xs text-slate-600">
                            {row.trackingCode ? `#${row.trackingCode} · ` : ''}
                            {row.destination || 'Trip / Visa'}
                          </div>
                        </div>
                        <StatusBadge status={row.paymentStatus} />
                      </div>

                      <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs tabular-nums">
                        <div>
                          <span className="block text-[10px] uppercase text-slate-500">Billed</span>
                          <strong className="text-slate-900">
                            {formatCurrency(row.totalBilled, row.currency)}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase text-slate-500">Paid</span>
                          <strong className="text-emerald-700">
                            {formatCurrency(row.totalPaid, row.currency)}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase text-slate-500">Due</span>
                          <strong className={row.dueAmount > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                            {formatCurrency(row.dueAmount, row.currency)}
                          </strong>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500">
                          {row.activeQuoteNumber
                            ? `${row.activeQuoteNumber} (Rev #${row.activeRevision})`
                            : '—'}
                        </span>
                        <Link
                          href={`/dashboard/leads/${row.leadId}`}
                          className="inline-flex items-center rounded-lg bg-[#EEF2FF] px-3 py-1.5 font-semibold text-[#1E1B4B]"
                        >
                          Collect / View →
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-100/70 text-xs font-semibold text-slate-700">
                  <tr>
                    <th className="py-3 pl-5 pr-3">Customer &amp; File</th>
                    <th className="px-3 py-3">Bill Ref</th>
                    <th className="px-3 py-3 text-right">Agreed Bill</th>
                    <th className="px-3 py-3 text-right">Paid</th>
                    <th className="px-3 py-3 text-right">Remaining Due</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="py-3 pl-3 pr-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReceivables.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                        No billed customer records match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredReceivables.map((row, index) => (
                      <tr
                        key={row.leadId}
                        className={`border-b border-slate-200/80 transition hover:bg-[#EEF2FF]/45 ${
                          index % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'
                        }`}
                      >
                        <td className="py-3 pl-5 pr-3">
                          <div className="font-semibold text-slate-900">
                            {row.customerName}
                          </div>
                          <div className="text-xs text-slate-600">
                            {row.trackingCode ? `#${row.trackingCode} · ` : ''}
                            {row.destination || 'Trip / Visa'}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-700">
                          {row.activeQuoteNumber
                            ? `${row.activeQuoteNumber} (Rev #${row.activeRevision})`
                            : '—'}
                        </td>
                        <td className="px-3 py-3 text-right font-semibold text-slate-900 tabular-nums">
                          {formatCurrency(row.totalBilled, row.currency)}
                        </td>
                        <td className="px-3 py-3 text-right font-semibold text-emerald-700 tabular-nums">
                          {formatCurrency(row.totalPaid, row.currency)}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-bold tabular-nums ${
                            row.dueAmount > 0 ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {formatCurrency(row.dueAmount, row.currency)}
                        </td>
                        <td className="px-3 py-3">
                          <StatusBadge status={row.paymentStatus} />
                        </td>
                        <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                          <Link
                            href={`/dashboard/leads/${row.leadId}`}
                            className="inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold text-[#1E1B4B] hover:bg-[#EEF2FF]"
                          >
                            Collect / View →
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            </>
          ) : (
            <>
              <div className="divide-y divide-slate-200/80 md:hidden">
                {filteredPayments.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-500">
                    No payment records found.
                  </div>
                ) : (
                  filteredPayments.map((p) => {
                    const isVoid = p.status === 'VOID';
                    return (
                      <div key={p.id} className="space-y-2.5 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-mono text-xs font-bold text-[#1E1B4B]">
                              {p.receiptNumber} · {formatDate(p.paidAt)}
                            </div>
                            <Link
                              href={`/dashboard/leads/${p.leadId}`}
                              className="mt-0.5 block truncate font-semibold text-slate-900"
                            >
                              {p.lead?.customerName || 'Customer'}
                            </Link>
                          </div>
                          <StatusBadge status={p.status} />
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-600">
                            {p.method.replace(/_/g, ' ')} {p.reference ? `· ${p.reference}` : ''}
                          </span>
                          <span
                            className={`text-sm font-bold tabular-nums ${
                              isVoid ? 'text-slate-400 line-through' : 'text-slate-900'
                            }`}
                          >
                            {formatCurrency(p.amount, p.currency)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                          {!isVoid && (
                            <a
                              href={`/api/payments/${p.id}/receipt`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button type="button" size="sm" variant="outline" className="h-8 gap-1 text-xs">
                                <Receipt className="h-3.5 w-3.5" />
                                Receipt
                              </Button>
                            </a>
                          )}
                          {!isVoid && isOwner && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setVoidTargetId(voidTargetId === p.id ? null : p.id);
                                setVoidReason('');
                              }}
                              className="h-8 gap-1 text-xs text-rose-600 hover:bg-rose-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Void
                            </Button>
                          )}
                        </div>

                        {voidTargetId === p.id && isOwner && (
                          <div className="flex items-center gap-2 pt-1">
                            <Input
                              value={voidReason}
                              onChange={(e) => setVoidReason(e.target.value)}
                              placeholder="Void reason..."
                              className="h-8 flex-1 bg-white text-xs"
                            />
                            <Button
                              type="button"
                              size="sm"
                              disabled={isPending}
                              onClick={() => handleConfirmVoid(p)}
                              className="h-8 bg-rose-600 text-xs text-white"
                            >
                              Confirm
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-100/70 text-xs font-semibold text-slate-700">
                  <tr>
                    <th className="py-3 pl-5 pr-3">Receipt &amp; Date</th>
                    <th className="px-3 py-3">Customer</th>
                    <th className="px-3 py-3">Method &amp; Ref</th>
                    <th className="px-3 py-3 text-right">Amount</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                        No payment records found.
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map((p, index) => {
                      const isVoid = p.status === 'VOID';
                      return (
                        <tr
                          key={p.id}
                          className={`border-b border-slate-200/80 transition hover:bg-[#EEF2FF]/45 ${
                            index % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'
                          }`}
                        >
                          <td className="py-3 pl-5 pr-3">
                            <div className="font-mono text-xs font-bold text-[#1E1B4B]">
                              {p.receiptNumber}
                            </div>
                            <div className="text-xs text-slate-600">
                              {formatDate(p.paidAt)}
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <Link
                              href={`/dashboard/leads/${p.leadId}`}
                              className="font-semibold text-slate-900 hover:text-[#1E1B4B] hover:underline"
                            >
                              {p.lead?.customerName || 'Customer'}
                            </Link>
                            <div className="text-xs text-slate-600">
                              By {p.recordedBy?.name || 'Staff'}
                            </div>
                          </td>
                          <td className="px-3 py-3 text-xs text-slate-700">
                            <div className="font-semibold">
                              {p.method.replace(/_/g, ' ')}
                            </div>
                            <div className="text-slate-500">
                              {p.reference || p.note || '—'}
                            </div>
                          </td>
                          <td
                            className={`px-3 py-3 text-right font-bold tabular-nums ${
                              isVoid
                                ? 'text-slate-400 line-through'
                                : 'text-slate-900'
                            }`}
                          >
                            {formatCurrency(p.amount, p.currency)}
                          </td>
                          <td className="px-3 py-3">
                            <StatusBadge status={p.status} />
                          </td>
                          <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              {!isVoid && (
                                <a
                                  href={`/api/payments/${p.id}/receipt`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="h-8 gap-1 text-xs"
                                  >
                                    <Receipt className="h-3.5 w-3.5" />
                                    Receipt
                                  </Button>
                                </a>
                              )}
                              {!isVoid && isOwner && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setVoidTargetId(
                                      voidTargetId === p.id ? null : p.id,
                                    );
                                    setVoidReason('');
                                  }}
                                  className="h-8 gap-1 text-xs text-rose-600 hover:bg-rose-50"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  Void
                                </Button>
                              )}
                            </div>
                            {voidTargetId === p.id && isOwner && (
                              <div className="mt-2 flex items-center justify-end gap-2">
                                <Input
                                  value={voidReason}
                                  onChange={(e) =>
                                    setVoidReason(e.target.value)
                                  }
                                  placeholder="Void reason..."
                                  className="h-8 w-44 bg-white text-xs"
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={isPending}
                                  onClick={() => handleConfirmVoid(p)}
                                  className="h-8 bg-rose-600 text-xs text-white"
                                >
                                  Confirm
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
