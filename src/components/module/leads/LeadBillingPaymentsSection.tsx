'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Download,
  Edit3,
  Plus,
  Receipt,
  XCircle,
} from 'lucide-react';
import {
  approveQuotation,
  createQuotation,
} from '@/services/quotations/quotations.service';
import {
  recordLeadPayment,
  voidPaymentAction,
} from '@/services/payments/payments.service';
import { isPackageCategory } from '@/config/brand.config';
import { useBrand } from '@/components/providers/BrandProvider';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { formatCurrency, formatDate } from '@/lib/utils';
import type {
  Lead,
  PaymentMethod,
  StaffRole,
  TourPackage,
  VisaService,
} from '@/types/api';

const PAYMENT_METHODS: Array<{ value: PaymentMethod; label: string }> = [
  { value: 'CASH', label: 'Cash' },
  { value: 'BKASH', label: 'bKash' },
  { value: 'NAGAD', label: 'Nagad' },
  { value: 'ROCKET', label: 'Rocket' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'CARD', label: 'Card / POS' },
  { value: 'OTHER', label: 'Other' },
];

export function LeadBillingPaymentsSection({
  lead,
  packages,
  visaServices,
  userRole,
  onShowToast,
}: {
  lead: Lead;
  packages: TourPackage[];
  visaServices: VisaService[];
  userRole: StaffRole;
  onShowToast: (msg: string) => void;
}) {
  const router = useRouter();
  const brand = useBrand();
  const [isPending, startTransition] = useTransition();

  const isOwner = userRole === 'OWNER_ADMIN';
  const isTourOrHajjLead = isPackageCategory(lead.category);
  const quotations = lead.quotations || [];
  const payments = lead.payments || [];

  const approvedQuotes = quotations.filter((q) => q.status === 'APPROVED');
  const latestApprovedQuote = approvedQuotes[0];
  const confirmedPayments = payments.filter((p) => p.status === 'CONFIRMED');

  // Linked catalog info from Inquiry (never re-selected here)
  const linkedVisaId =
    typeof lead.visaServiceId === 'string' && lead.visaServiceId
      ? lead.visaServiceId
      : typeof lead.metadata?.visaServiceId === 'string'
        ? lead.metadata.visaServiceId
        : '';
  const linkedPackageId =
    typeof lead.metadata?.packageId === 'string' ? lead.metadata.packageId : '';
  const resolvedVisa =
    lead.visaService ||
    (linkedVisaId ? visaServices.find((v) => v.id === linkedVisaId) : undefined);
  const linkedPkg = linkedPackageId
    ? packages.find((p) => p.id === linkedPackageId)
    : undefined;

  const inquiryTitle =
    resolvedVisa?.title ||
    (typeof lead.metadata?.visaServiceTitle === 'string'
      ? lead.metadata.visaServiceTitle
      : '') ||
    linkedPkg?.title ||
    (typeof lead.metadata?.packageTitle === 'string'
      ? lead.metadata.packageTitle
      : '') ||
    `${lead.destination || (isTourOrHajjLead ? 'Tour' : 'Visa')} Service`;

  const paxCount = Math.max(1, lead.travelerCount || 1);
  const catalogTotal =
    resolvedVisa?.agencyServiceFee !== null &&
    resolvedVisa?.agencyServiceFee !== undefined
      ? Number(resolvedVisa.agencyServiceFee) * paxCount
      : linkedPkg?.basePrice
        ? Number(linkedPkg.basePrice) * paxCount
        : Number(lead.budget || 0);

  const billedFromQuote = Number(
    lead.financialSummary?.totalBilled ?? latestApprovedQuote?.grandTotal ?? 0,
  );
  const effectiveTotalCost =
    billedFromQuote > 0 ? billedFromQuote : catalogTotal;
  const totalPaid = Number(
    lead.financialSummary?.totalPaid ??
      confirmedPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
  );
  const remainingDue = Math.max(0, effectiveTotalCost - totalPaid);
  const currency =
    lead.financialSummary?.currency ||
    latestApprovedQuote?.currency ||
    resolvedVisa?.currency ||
    brand.defaultCurrency;

  const paymentStatusBadge =
    effectiveTotalCost <= 0
      ? 'NO_BILL'
      : remainingDue <= 0
        ? 'PAID'
        : totalPaid > 0
          ? 'PARTIAL'
          : 'UNPAID';

  // Payment entry form state
  const [customTotalInput, setCustomTotalInput] = useState<string>(
    effectiveTotalCost > 0 ? String(effectiveTotalCost) : '',
  );
  const [payAmount, setPayAmount] = useState<string>('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('CASH');
  const [payReference, setPayReference] = useState<string>('');
  const [payNote, setPayNote] = useState<string>('');
  const [payDate, setPayDate] = useState<string>(
    () => new Date().toISOString().split('T')[0],
  );
  const [payError, setPayError] = useState<string | null>(null);

  // Optional admin total adjustment
  const [isEditingCost, setIsEditingCost] = useState(false);
  const [adjustedCost, setAdjustedCost] = useState<string>(
    String(effectiveTotalCost || ''),
  );
  const [adjustDiscount, setAdjustDiscount] = useState<string>('0');

  // Inline Void state
  const [voidTargetId, setVoidTargetId] = useState<string | null>(null);
  const [voidReason, setVoidReason] = useState<string>('');

  const parsedCustomTotal =
    effectiveTotalCost > 0
      ? effectiveTotalCost
      : Math.max(0, Number(customTotalInput) || 0);
  const maxAllowedPay = Math.max(0, parsedCustomTotal - totalPaid);

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPayError(null);

    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setPayError('Enter a payment amount greater than 0.');
      return;
    }
    if (effectiveTotalCost <= 0 && (!Number.isFinite(Number(customTotalInput)) || Number(customTotalInput) <= 0)) {
      setPayError('Enter Total Cost first before recording payment.');
      return;
    }
    if (amt > maxAllowedPay) {
      setPayError(
        `Overpayment blocked: remaining due is ${formatCurrency(maxAllowedPay, currency)}.`,
      );
      return;
    }

    startTransition(async () => {
      const res = await recordLeadPayment(lead.id, {
        quotationId: latestApprovedQuote?.id,
        ...(effectiveTotalCost <= 0 && Number(customTotalInput) > 0
          ? { totalCost: Number(customTotalInput) }
          : {}),
        amount: amt,
        method: payMethod,
        reference: payReference.trim() || undefined,
        note: payNote.trim() || undefined,
        paidAt: payDate
          ? new Date(`${payDate}T00:00:00Z`).toISOString()
          : undefined,
      });

      if (!res.success) {
        setPayError(res.message);
        return;
      }

      setPayAmount('');
      setPayReference('');
      setPayNote('');
      onShowToast(
        `Payment recorded (${formatCurrency(amt, currency)}) · Due: ${formatCurrency(res.data?.financialSummary?.dueAmount ?? 0, currency)}`,
      );
      router.refresh();
    });
  };

  const handleSaveAdjustedCost = (e: React.FormEvent) => {
    e.preventDefault();
    setPayError(null);
    const totalNum = Number(adjustedCost);
    const discNum = Math.max(0, Number(adjustDiscount) || 0);
    if (!Number.isFinite(totalNum) || totalNum <= 0) {
      setPayError('Total Cost must be greater than 0.');
      return;
    }
    if (totalNum - discNum < totalPaid) {
      setPayError(
        `Adjusted total (${formatCurrency(totalNum - discNum, currency)}) cannot be less than already paid (${formatCurrency(totalPaid, currency)}).`,
      );
      return;
    }

    startTransition(async () => {
      const created = await createQuotation(lead.id, {
        items: [
          {
            packageId: linkedPkg?.id,
            title: inquiryTitle,
            quantity: 1,
            unitPrice: totalNum,
          },
        ],
        discount: discNum,
      });

      if (!created.success || !created.data?.id) {
        setPayError(created.message || 'Could not update total cost.');
        return;
      }

      const approved = await approveQuotation(created.data.id, lead.id);
      if (!approved.success) {
        setPayError(approved.message || 'Could not confirm updated total.');
        return;
      }

      setIsEditingCost(false);
      onShowToast('Total Cost updated successfully');
      router.refresh();
    });
  };

  const handleConfirmVoid = (paymentId: string) => {
    if (!voidReason.trim()) {
      setPayError('Void reason is required.');
      return;
    }
    setPayError(null);
    startTransition(async () => {
      const res = await voidPaymentAction(paymentId, voidReason.trim(), lead.id);
      if (!res.success) {
        setPayError(res.message);
        return;
      }
      setVoidTargetId(null);
      setVoidReason('');
      onShowToast('Payment voided and due updated');
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      {/* 1. Minimal 3-Card Financial Summary */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <Card className="border-0 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Total Cost
            </span>
            <div className="flex items-center gap-2">
              {isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setAdjustedCost(String(effectiveTotalCost || ''));
                    setAdjustDiscount('0');
                    setIsEditingCost((v) => !v);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E1B4B] hover:underline"
                >
                  <Edit3 className="h-3 w-3" />
                  {isEditingCost ? 'Cancel' : 'Edit'}
                </button>
              )}
              {latestApprovedQuote && (
                <a
                  href={`/api/quotations/${latestApprovedQuote.id}/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-[#1E1B4B] hover:underline"
                  title="Download full billing & payment statement PDF"
                >
                  <Download className="h-3 w-3" />
                  Statement
                </a>
              )}
            </div>
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
            {effectiveTotalCost > 0
              ? formatCurrency(effectiveTotalCost, currency)
              : 'Not Set'}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-600">
            {inquiryTitle} · {paxCount} Pax
          </p>
        </Card>

        <Card className="border-0 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600">Paid</span>
            <StatusBadge status={paymentStatusBadge} />
          </div>
          <p className="mt-1.5 text-xl font-bold text-emerald-700 tabular-nums">
            {formatCurrency(totalPaid, currency)}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            {confirmedPayments.length} installment
            {confirmedPayments.length === 1 ? '' : 's'}
          </p>
        </Card>

        <Card className="border-0 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-xs font-semibold text-slate-600">Due</span>
          <p
            className={`mt-1.5 text-xl font-bold tabular-nums ${
              effectiveTotalCost > 0 && remainingDue <= 0
                ? 'text-emerald-700'
                : remainingDue > 0
                  ? 'text-amber-700'
                  : 'text-slate-900'
            }`}
          >
            {formatCurrency(remainingDue, currency)}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            {effectiveTotalCost > 0 && remainingDue <= 0
              ? 'All payments settled'
              : 'Overpayments blocked automatically'}
          </p>
        </Card>
      </div>

      {/* Inline Admin Total Cost Adjuster (only shown if Edit clicked) */}
      {isEditingCost && isOwner && (
        <Card className="border-0 bg-[#F5F7FF] shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <CardContent className="p-4">
            <form
              onSubmit={handleSaveAdjustedCost}
              className="flex flex-wrap items-end gap-3"
            >
              <div className="min-w-[160px] flex-1">
                <Label>Agreed Total Cost ({currency}) *</Label>
                <Input
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  value={adjustedCost}
                  onChange={(e) => setAdjustedCost(e.target.value)}
                  className="bg-white"
                />
              </div>
              <div className="min-w-[140px]">
                <Label>Discount ({currency})</Label>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={adjustDiscount}
                  onChange={(e) => setAdjustDiscount(e.target.value)}
                  className="bg-white"
                />
              </div>
              <Button type="submit" variant="secondary" size="sm" disabled={isPending}>
                {isPending ? 'Saving...' : 'Update Total Cost'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* 2. Minimal Payment Entry Card */}
      {effectiveTotalCost > 0 && remainingDue <= 0 ? (
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#EEF2FF] px-4 py-3 text-sm font-semibold text-[#1E1B4B]">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          <span>
            Fully Paid ({formatCurrency(totalPaid, currency)} /{' '}
            {formatCurrency(effectiveTotalCost, currency)}). Download any invoice below.
          </span>
        </div>
      ) : (
        <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Plus className="h-4 w-4 text-[#1E1B4B]" />
                Take Payment &amp; Generate Invoice
              </CardTitle>
              {maxAllowedPay > 0 && (
                <button
                  type="button"
                  onClick={() => setPayAmount(String(maxAllowedPay))}
                  className="rounded-lg bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#1E1B4B] hover:bg-[#E0E7FF]"
                >
                  Fill Remaining Due ({formatCurrency(maxAllowedPay, currency)})
                </button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRecordPayment} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {effectiveTotalCost <= 0 && (
                  <div>
                    <Label htmlFor="customTotal">Total Cost ({currency}) *</Label>
                    <Input
                      id="customTotal"
                      type="number"
                      min={1}
                      step="0.01"
                      required
                      value={customTotalInput}
                      onChange={(e) => setCustomTotalInput(e.target.value)}
                      placeholder="e.g., 15000"
                      className="bg-slate-50/90 tabular-nums"
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="payAmount">Pay Amount ({currency}) *</Label>
                  <Input
                    id="payAmount"
                    type="number"
                    min={1}
                    max={maxAllowedPay > 0 ? maxAllowedPay : undefined}
                    step="0.01"
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder={
                      maxAllowedPay > 0 ? `Max ${maxAllowedPay}` : 'Amount'
                    }
                    className="bg-slate-50/90 tabular-nums"
                  />
                </div>

                <div>
                  <Label htmlFor="payMethod">Method</Label>
                  <select
                    id="payMethod"
                    value={payMethod}
                    onChange={(e) =>
                      setPayMethod(e.target.value as PaymentMethod)
                    }
                    className="flex h-10 w-full rounded-xl bg-slate-50/90 px-3 py-2 text-sm text-slate-900 ring-1 ring-inset ring-slate-200/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E1B4B]/25"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="payDate">Date</Label>
                  <Input
                    id="payDate"
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="bg-slate-50/90"
                  />
                </div>

                <div>
                  <Label htmlFor="payRef">Reference / TrxID</Label>
                  <Input
                    id="payRef"
                    value={payReference}
                    onChange={(e) => setPayReference(e.target.value)}
                    placeholder="Optional TrxID"
                    className="bg-slate-50/90"
                  />
                </div>

                <div
                  className={
                    effectiveTotalCost <= 0 ? 'lg:col-span-5' : 'lg:col-span-1'
                  }
                >
                  <Label htmlFor="payNote">Note</Label>
                  <Input
                    id="payNote"
                    value={payNote}
                    onChange={(e) => setPayNote(e.target.value)}
                    placeholder="Advance / 2nd installment"
                    className="bg-slate-50/90"
                  />
                </div>
              </div>

              {payError && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {payError}
                </p>
              )}

              <div className="flex justify-end">
                <Button type="submit" variant="secondary" size="sm" disabled={isPending}>
                  {isPending ? 'Saving...' : 'Take Payment & Save Invoice'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {payError && effectiveTotalCost > 0 && remainingDue <= 0 && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {payError}
        </p>
      )}

      {/* 3. Minimal Payment History & Invoices Table */}
      <Card className="overflow-hidden border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Payment History &amp; Invoices ({payments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {payments.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-slate-500">
              No payments recorded yet. Take the first payment above to generate an invoice.
            </div>
          ) : (
            <>
              {/* Mobile Payment Cards */}
              <div className="divide-y divide-slate-200/80 md:hidden">
                {payments.map((p) => {
                  const isVoid = p.status === 'VOID';
                  return (
                    <div key={p.id} className="space-y-2.5 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-mono text-xs font-bold text-[#1E1B4B]">
                            {p.receiptNumber}
                          </div>
                          <div className="text-xs text-slate-600">
                            {formatDate(p.paidAt)} · {p.recordedBy?.name || 'Staff'}
                          </div>
                        </div>
                        <StatusBadge status={p.status} />
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="text-slate-700">
                          <span className="font-semibold">
                            {p.method.replace(/_/g, ' ')}
                          </span>
                          {p.reference ? ` · ${p.reference}` : ''}
                          {p.note ? <div className="text-slate-500">{p.note}</div> : null}
                          {isVoid && p.voidReason ? (
                            <div className="font-medium text-rose-600">
                              Voided: {p.voidReason}
                            </div>
                          ) : null}
                        </div>
                        <span
                          className={`shrink-0 text-sm font-bold tabular-nums ${
                            isVoid
                              ? 'text-slate-400 line-through'
                              : 'text-slate-900'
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
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1 text-xs"
                            >
                              <Receipt className="h-3.5 w-3.5" />
                              Invoice PDF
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
                            onClick={() => handleConfirmVoid(p.id)}
                            className="h-8 bg-rose-600 text-xs text-white hover:bg-rose-700"
                          >
                            Confirm
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-100/70 text-xs font-semibold text-slate-700">
                  <tr>
                    <th className="py-2.5 pl-5 pr-3">Invoice #</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Method &amp; Note</th>
                    <th className="px-3 py-2.5 text-right">Paid</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p, index) => {
                    const isVoid = p.status === 'VOID';
                    return (
                      <tr
                        key={p.id}
                        className={`border-b border-slate-200/80 ${
                          index % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'
                        }`}
                      >
                        <td className="py-3 pl-5 pr-3 font-mono text-xs font-bold text-[#1E1B4B]">
                          {p.receiptNumber}
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-700 whitespace-nowrap">
                          <div>{formatDate(p.paidAt)}</div>
                          <div className="text-slate-500">
                            {p.recordedBy?.name || 'Staff'}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-700">
                          <span className="font-semibold">
                            {p.method.replace(/_/g, ' ')}
                          </span>
                          {p.reference ? ` · ${p.reference}` : ''}
                          {p.note ? (
                            <div className="text-slate-500">{p.note}</div>
                          ) : null}
                          {isVoid && p.voidReason ? (
                            <div className="font-medium text-rose-600">
                              Voided: {p.voidReason}
                            </div>
                          ) : null}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-bold tabular-nums whitespace-nowrap ${
                            isVoid
                              ? 'text-slate-400 line-through'
                              : 'text-slate-900'
                          }`}
                        >
                          {formatCurrency(p.amount, p.currency)}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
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
                                  Invoice PDF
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
                                onChange={(e) => setVoidReason(e.target.value)}
                                placeholder="Void reason..."
                                className="h-8 w-44 bg-white text-xs"
                              />
                              <Button
                                type="button"
                                size="sm"
                                disabled={isPending}
                                onClick={() => handleConfirmVoid(p.id)}
                                className="h-8 bg-rose-600 text-xs text-white hover:bg-rose-700"
                              >
                                Confirm
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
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
