'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Banknote,
  Check,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Plus,
  Receipt,
  Trash2,
  Unlock,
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

interface DraftLineItem {
  packageId?: string;
  title: string;
  quantity: number;
  unitPrice: number;
  locked?: boolean;
}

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
  const computedTotalBilled = Number(
    lead.financialSummary?.totalBilled ?? latestApprovedQuote?.grandTotal ?? 0,
  );
  const computedTotalPaid = Number(
    lead.financialSummary?.totalPaid ??
      confirmedPayments.reduce((s, p) => s + Number(p.amount || 0), 0),
  );
  const computedDueAmount = Math.max(
    0,
    Number(
      lead.financialSummary?.dueAmount ??
        computedTotalBilled - computedTotalPaid,
    ),
  );
  const currency =
    lead.financialSummary?.currency ||
    latestApprovedQuote?.currency ||
    brand.defaultCurrency;

  const paymentStatusLabel =
    computedTotalBilled <= 0
      ? 'NO_BILL'
      : computedDueAmount <= 0
        ? 'PAID'
        : computedTotalPaid > 0
          ? 'PARTIAL'
          : 'UNPAID';

  // Auto-resolve initial catalog link for convenience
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

  const inquiryVisaTitle =
    resolvedVisa?.title ||
    (typeof lead.metadata?.visaServiceTitle === 'string'
      ? lead.metadata.visaServiceTitle
      : '');
  const inquiryPkgTitle =
    linkedPkg?.title ||
    (typeof lead.metadata?.packageTitle === 'string'
      ? lead.metadata.packageTitle
      : '');
  const inquiryCountryName =
    resolvedVisa?.country?.name ||
    (typeof lead.metadata?.countryName === 'string'
      ? lead.metadata.countryName
      : lead.destination || '');

  const inquiryServiceDisplay = inquiryVisaTitle
    ? `${inquiryVisaTitle}${inquiryCountryName ? ` (${inquiryCountryName})` : ''}`
    : inquiryPkgTitle
      ? `${inquiryPkgTitle}${linkedPkg?.destination ? ` (${linkedPkg.destination})` : ''}`
      : `${lead.destination || (isTourOrHajjLead ? 'Tour Package' : 'Visa Service')} — Custom Inquiry`;

  const inquiryCatalogPerUnit = resolvedVisa?.agencyServiceFee
    ? Number(resolvedVisa.agencyServiceFee)
    : linkedPkg?.basePrice
      ? Number(linkedPkg.basePrice)
      : null;

  const [allowPriceOverride, setAllowPriceOverride] = useState(false);

  const [lineItems, setLineItems] = useState<DraftLineItem[]>(() => {
    const pax = Math.max(1, lead.travelerCount || 1);
    if (resolvedVisa || inquiryVisaTitle) {
      const perUnit =
        inquiryCatalogPerUnit ??
        (lead.budget ? Math.round(Number(lead.budget) / pax) : 0);
      return [
        {
          title: inquiryServiceDisplay,
          quantity: pax,
          unitPrice: perUnit,
          locked: Boolean(inquiryCatalogPerUnit),
        },
      ];
    }
    if (linkedPkg || inquiryPkgTitle) {
      const perUnit =
        inquiryCatalogPerUnit ??
        (lead.budget ? Math.round(Number(lead.budget) / pax) : 0);
      return [
        {
          packageId: linkedPkg?.id,
          title: inquiryServiceDisplay,
          quantity: pax,
          unitPrice: perUnit,
          locked: Boolean(inquiryCatalogPerUnit),
        },
      ];
    }
    return [
      {
        title: `${lead.destination || (isTourOrHajjLead ? 'Tour Package' : 'Visa Consultancy')} Fee`,
        quantity: pax,
        unitPrice: lead.budget ? Math.round(Number(lead.budget) / pax) : 0,
        locked: false,
      },
    ];
  });

  const [discount, setDiscount] = useState<number>(0);
  const [billNotes, setBillNotes] = useState<string>('');
  const [quoteError, setQuoteError] = useState<string | null>(null);

  // Payment entry form state
  const [payAmount, setPayAmount] = useState<string>('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('CASH');
  const [payReference, setPayReference] = useState<string>('');
  const [payNote, setPayNote] = useState<string>('');
  const [payDate, setPayDate] = useState<string>(
    () => new Date().toISOString().split('T')[0],
  );
  const [payError, setPayError] = useState<string | null>(null);

  // Inline Void state
  const [voidTargetId, setVoidTargetId] = useState<string | null>(null);
  const [voidReason, setVoidReason] = useState<string>('');

  const addLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      { title: '', quantity: 1, unitPrice: 0, locked: false },
    ]);
  };

  const updateLineItem = (
    idx: number,
    patch: Partial<DraftLineItem>,
  ) => {
    setLineItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    );
  };

  const removeLineItem = (idx: number) => {
    setLineItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const rawSubtotal = lineItems.reduce(
    (sum, item) =>
      sum +
      Math.max(1, Math.floor(item.quantity || 1)) *
        Math.max(0, Number(item.unitPrice) || 0),
    0,
  );
  const isDiscountTooHigh = (Number(discount) || 0) > rawSubtotal;
  const clampedDiscount = Math.max(
    0,
    Math.min(Number(discount) || 0, rawSubtotal),
  );
  const netSubtotal = Math.max(0, rawSubtotal - clampedDiscount);
  const taxRate = Number(brand.taxRate || 0);
  const estimatedTax = Math.round((netSubtotal * taxRate) / 100);
  const estimatedGrandTotal = netSubtotal + estimatedTax;

  const submitBill = (approveImmediately: boolean) => {
    setQuoteError(null);
    const cleaned = lineItems
      .map((item) => ({
        packageId: item.packageId || undefined,
        title: item.title.trim(),
        quantity: Math.max(1, Math.floor(item.quantity || 1)),
        unitPrice: Math.max(0, Number(item.unitPrice) || 0),
      }))
      .filter((item) => item.title.length > 0);

    if (cleaned.length === 0) {
      setQuoteError('Please enter at least one bill item description.');
      return;
    }
    if (cleaned.some((item) => item.unitPrice <= 0)) {
      setQuoteError('Every bill item unit price must be greater than 0.');
      return;
    }
    if (isDiscountTooHigh) {
      setQuoteError('Discount cannot exceed subtotal.');
      return;
    }

    startTransition(async () => {
      const res = await createQuotation(lead.id, {
        items: cleaned,
        discount: clampedDiscount,
        notes: billNotes.trim() || undefined,
      });

      if (!res.success || !res.data) {
        setQuoteError(res.message || 'Could not create bill.');
        return;
      }

      if (approveImmediately && isOwner && res.data.id) {
        const approveRes = await approveQuotation(res.data.id, lead.id);
        if (approveRes.success) {
          onShowToast('Bill approved — you can now record installment payments & export PDF');
        } else {
          setQuoteError(approveRes.message || 'Draft saved, but approval failed.');
        }
      } else {
        onShowToast('Bill draft saved and added to history');
      }

      router.refresh();
    });
  };

  const handleInlineApprove = (quotationId: string) => {
    setQuoteError(null);
    startTransition(async () => {
      const res = await approveQuotation(quotationId, lead.id);
      if (res.success) {
        onShowToast('Bill approved and locked — ready for payments & PDF');
        router.refresh();
      } else {
        setQuoteError(res.message || 'Failed to approve bill.');
      }
    });
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPayError(null);
    const numericAmount = Number(payAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setPayError('Enter a valid payment amount greater than 0.');
      return;
    }
    if (numericAmount > computedDueAmount) {
      setPayError(
        `Overpayment blocked: max remaining due is ${formatCurrency(computedDueAmount, currency)}.`,
      );
      return;
    }

    startTransition(async () => {
      const res = await recordLeadPayment(lead.id, {
        quotationId: latestApprovedQuote?.id,
        amount: numericAmount,
        method: payMethod,
        reference: payReference.trim() || undefined,
        note: payNote.trim() || undefined,
        paidAt: payDate ? new Date(`${payDate}T00:00:00Z`).toISOString() : undefined,
      });

      if (!res.success) {
        setPayError(res.message);
        return;
      }

      setPayAmount('');
      setPayReference('');
      setPayNote('');
      onShowToast(
        `Payment recorded (${formatCurrency(numericAmount, currency)}) · Due: ${formatCurrency(res.data?.financialSummary?.dueAmount ?? 0, currency)}`,
      );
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
      onShowToast('Payment entry voided and due balance updated');
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      {/* Top 3-Metric Financial Summary Bar */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <Card className="border-0 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">
              Total Agreed Bill
            </span>
            <StatusBadge status={paymentStatusLabel} />
          </div>
          <p className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(computedTotalBilled, currency)}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            {latestApprovedQuote
              ? `${latestApprovedQuote.quoteNumber || 'Bill'} (Rev #${latestApprovedQuote.revision})`
              : 'Approve a bill below to lock pricing'}
          </p>
        </Card>

        <Card className="border-0 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-xs font-semibold text-slate-600">
            Total Paid / Collected
          </span>
          <p className="mt-1.5 text-xl font-bold text-emerald-700 tabular-nums">
            {formatCurrency(computedTotalPaid, currency)}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            {confirmedPayments.length} confirmed installment
            {confirmedPayments.length === 1 ? '' : 's'}
          </p>
        </Card>

        <Card className="border-0 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-xs font-semibold text-slate-600">
            Remaining Balance Due
          </span>
          <p
            className={`mt-1.5 text-xl font-bold tabular-nums ${
              computedTotalBilled > 0 && computedDueAmount <= 0
                ? 'text-emerald-700'
                : computedDueAmount > 0
                  ? 'text-amber-700'
                  : 'text-slate-900'
            }`}
          >
            {formatCurrency(computedDueAmount, currency)}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            {computedTotalBilled > 0 && computedDueAmount <= 0
              ? 'All agreed installments settled'
              : computedDueAmount > 0
                ? 'Overpayments are automatically blocked'
                : 'No active balance due'}
          </p>
        </Card>
      </div>

      {/* Main 2-Column Workspace: Left = Multi-Item Bill Builder | Right = Payments + Bills */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT (5 cols): Create / Revise Bill Builder */}
        <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="h-4 w-4 text-[#0A3A23]" />
                {latestApprovedQuote ? 'Create / Revise Bill' : '1. Create Customer Bill'}
              </CardTitle>
              {lineItems.some((it) => it.locked) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#edf7f1] px-2.5 py-0.5 text-xs font-semibold text-[#0A3A23]">
                  <Lock className="h-3 w-3" />
                  Catalog Rate
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600">
              Add one or more cost items (e.g. Visa Fee, Air Ticket, Embassy Fee). Once approved, record installments on the right.
            </p>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="rounded-xl bg-[#F4F9F6] px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-slate-600">
                Selected in Inquiry:
              </span>
              <p className="mt-0.5 font-bold text-[#0A3A23]">
                {inquiryServiceDisplay}
              </p>
              <p className="mt-0.5 text-slate-600">
                {lead.travelerCount || 1} Pax
                {inquiryCatalogPerUnit !== null
                  ? ` · Standard Rate: ${formatCurrency(inquiryCatalogPerUnit, currency)} / pax`
                  : ''}
              </p>
            </div>

            {/* Multi-line items */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label className="mb-0">Bill Cost Items ({lineItems.length})</Label>
                <button
                  type="button"
                  onClick={addLineItem}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#edf7f1] px-2.5 py-1 text-xs font-semibold text-[#0A3A23] hover:bg-[#dceee3]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Cost Item
                </button>
              </div>

              {lineItems.map((item, idx) => {
                const locked = Boolean(item.locked && !allowPriceOverride);
                return (
                  <div
                    key={idx}
                    className="space-y-2 rounded-xl bg-slate-50/90 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          updateLineItem(idx, { title: e.target.value })
                        }
                        placeholder="e.g., Work Permit Fee / Air Ticket / Embassy Fee"
                        className="w-full rounded-lg bg-white px-3 py-1.5 text-sm text-slate-900 ring-1 ring-inset ring-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/25"
                      />
                      {lineItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLineItem(idx)}
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Remove line item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="mb-1 block text-slate-600">Pax / Qty</span>
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            updateLineItem(idx, {
                              quantity: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          className="h-8.5 bg-white text-xs"
                        />
                      </div>
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-slate-600">Rate ({currency})</span>
                          {item.locked && isOwner && (
                            <button
                              type="button"
                              onClick={() =>
                                setAllowPriceOverride((prev) => !prev)
                              }
                              className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#0A3A23] hover:underline"
                            >
                              {allowPriceOverride ? (
                                <>
                                  <Lock className="h-2.5 w-2.5" /> Lock
                                </>
                              ) : (
                                <>
                                  <Unlock className="h-2.5 w-2.5" /> Edit
                                </>
                              )}
                            </button>
                          )}
                        </div>
                        <Input
                          type="number"
                          min={0}
                          readOnly={locked}
                          value={item.unitPrice}
                          onChange={(e) =>
                            updateLineItem(idx, {
                              unitPrice: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className={`h-8.5 text-xs ${
                            locked
                              ? 'cursor-not-allowed bg-slate-100 text-slate-700'
                              : 'bg-white'
                          }`}
                        />
                      </div>
                      <div>
                        <span className="mb-1 block text-slate-600">Line Total</span>
                        <div className="flex h-8.5 items-center rounded-lg bg-white px-2.5 font-semibold text-slate-900 tabular-nums">
                          {formatCurrency(
                            item.quantity * item.unitPrice,
                            currency,
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label>Discount ({currency})</Label>
                <Input
                  type="number"
                  min={0}
                  max={rawSubtotal}
                  value={discount}
                  onChange={(e) =>
                    setDiscount(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="bg-slate-50/90"
                />
              </div>
              <div>
                <Label>Payment Terms / Note</Label>
                <Input
                  value={billNotes}
                  onChange={(e) => setBillNotes(e.target.value)}
                  placeholder="e.g., 50% advance, 50% on visa"
                  className="bg-slate-50/90"
                />
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl bg-slate-50/90 p-3.5 text-xs">
              <div className="flex items-center justify-between text-slate-700">
                <span>Subtotal</span>
                <span className="font-medium tabular-nums">
                  {formatCurrency(rawSubtotal, currency)}
                </span>
              </div>
              {clampedDiscount > 0 && (
                <div className="flex items-center justify-between text-[#0A3A23]">
                  <span>Discount Applied</span>
                  <span className="font-medium tabular-nums">
                    - {formatCurrency(clampedDiscount, currency)}
                  </span>
                </div>
              )}
              {taxRate > 0 && (
                <div className="flex items-center justify-between text-slate-700">
                  <span>Tax / VAT ({taxRate}%)</span>
                  <span className="font-medium tabular-nums">
                    + {formatCurrency(estimatedTax, currency)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-sm">
                <span className="font-semibold text-slate-800">
                  Total Agreed Bill (Matches PDF)
                </span>
                <strong className="text-slate-900 tabular-nums">
                  {formatCurrency(estimatedGrandTotal, currency)}
                </strong>
              </div>
            </div>

            {(quoteError || isDiscountTooHigh) && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {quoteError ||
                  `Discount cannot exceed subtotal (${formatCurrency(rawSubtotal, currency)}).`}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {isOwner ? (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={isPending || isDiscountTooHigh}
                    onClick={() => submitBill(true)}
                  >
                    {isPending ? 'Saving...' : 'Create & Approve Bill'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending || isDiscountTooHigh}
                    onClick={() => submitBill(false)}
                  >
                    Save as Draft
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isPending || isDiscountTooHigh}
                  onClick={() => submitBill(false)}
                >
                  {isPending ? 'Saving...' : '+ Submit Bill Draft for Approval'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* RIGHT (7 cols): Installment Payments + Payment History + Bills List */}
        <div className="space-y-5 lg:col-span-7">
          {/* Card 1: Record Installment Payment & Payment History */}
          <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Banknote className="h-4 w-4 text-[#0A3A23]" />
                  2. Installment Payments &amp; History ({payments.length})
                </CardTitle>
                {computedTotalBilled > 0 && (
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    Due:{' '}
                    <strong className="text-slate-900">
                      {formatCurrency(computedDueAmount, currency)}
                    </strong>
                  </span>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {!latestApprovedQuote ? (
                <div className="flex items-start gap-2.5 rounded-xl bg-amber-50/90 px-4 py-3 text-xs font-medium text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D9822B]" />
                  <span>
                    No approved bill yet. Create &amp; approve a bill on the left (or approve a draft below) before recording advance or installment payments.
                  </span>
                </div>
              ) : computedDueAmount <= 0 ? (
                <div className="flex items-center gap-2.5 rounded-xl bg-[#edf7f1] px-4 py-3 text-xs font-semibold text-[#0A3A23]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Fully Paid! All {formatCurrency(computedTotalBilled, currency)} has been collected.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleRecordPayment}
                  className="space-y-3 rounded-xl bg-[#F4F9F6] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0A3A23]">
                      + Record Advance / Installment
                    </span>
                    <button
                      type="button"
                      onClick={() => setPayAmount(String(computedDueAmount))}
                      className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#0A3A23] shadow-2xs hover:bg-emerald-50"
                    >
                      Fill Remaining Due ({formatCurrency(computedDueAmount, currency)})
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <Label htmlFor="payAmount">Amount ({currency}) *</Label>
                      <Input
                        id="payAmount"
                        type="number"
                        step="0.01"
                        min={1}
                        max={computedDueAmount}
                        required
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        placeholder={`Max ${computedDueAmount}`}
                        className="bg-white tabular-nums"
                      />
                    </div>
                    <div>
                      <Label htmlFor="payMethod">Method *</Label>
                      <select
                        id="payMethod"
                        value={payMethod}
                        onChange={(e) =>
                          setPayMethod(e.target.value as PaymentMethod)
                        }
                        className="flex h-10 w-full rounded-xl bg-white px-3 py-2 text-sm text-slate-900 ring-1 ring-inset ring-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/25"
                      >
                        {PAYMENT_METHODS.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="payDate">Payment Date</Label>
                      <Input
                        id="payDate"
                        type="date"
                        value={payDate}
                        onChange={(e) => setPayDate(e.target.value)}
                        className="bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="payRef">Reference / TrxID (Optional)</Label>
                      <Input
                        id="payRef"
                        value={payReference}
                        onChange={(e) => setPayReference(e.target.value)}
                        placeholder="e.g., bKash TRX8923 / Bank Ref"
                        className="bg-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor="payNote">Installment Note (Optional)</Label>
                      <Input
                        id="payNote"
                        value={payNote}
                        onChange={(e) => setPayNote(e.target.value)}
                        placeholder="e.g., Booking Advance / 2nd Installment"
                        className="bg-white"
                      />
                    </div>
                  </div>

                  {payError && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                      {payError}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <Button type="submit" variant="secondary" size="sm" disabled={isPending}>
                      {isPending ? 'Recording...' : 'Record Payment'}
                    </Button>
                  </div>
                </form>
              )}

              {payError && (!latestApprovedQuote || computedDueAmount <= 0) && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {payError}
                </p>
              )}

              {/* Payment History List */}
              {payments.length === 0 ? (
                <div className="rounded-xl bg-slate-50/90 p-5 text-center text-xs text-slate-600">
                  No installment payments recorded for this customer yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl bg-slate-50/70">
                  {payments.map((p) => {
                    const isVoid = p.status === 'VOID';
                    return (
                      <div key={p.id} className="space-y-2 p-3.5 text-sm">
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#0A3A23]">
                                {p.receiptNumber}
                              </span>
                              <span
                                className={`font-bold tabular-nums ${
                                  isVoid
                                    ? 'text-slate-400 line-through'
                                    : 'text-slate-900'
                                }`}
                              >
                                {formatCurrency(p.amount, p.currency)}
                              </span>
                              <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                {p.method.replace(/_/g, ' ')}
                              </span>
                              <StatusBadge status={p.status} />
                            </div>
                            <p className="text-xs text-slate-600">
                              {formatDate(p.paidAt)} · Recorded by{' '}
                              <strong className="text-slate-800">
                                {p.recordedBy?.name || 'Staff'}
                              </strong>
                              {p.reference ? ` · Ref: ${p.reference}` : ''}
                              {p.note ? ` — "${p.note}"` : ''}
                            </p>
                            {isVoid && p.voidReason && (
                              <p className="text-xs font-medium text-rose-600">
                                Voided by {p.voidedBy?.name || 'Admin'}: {p.voidReason}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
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
                                className="h-8 gap-1 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Void
                              </Button>
                            )}
                          </div>
                        </div>

                        {voidTargetId === p.id && isOwner && (
                          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-rose-50/90 p-2.5">
                            <Input
                              value={voidReason}
                              onChange={(e) => setVoidReason(e.target.value)}
                              placeholder="Reason for voiding (required for audit log)..."
                              className="h-8 flex-1 bg-white text-xs"
                            />
                            <Button
                              type="button"
                              size="sm"
                              disabled={isPending}
                              onClick={() => handleConfirmVoid(p.id)}
                              className="h-8 bg-rose-600 text-xs text-white hover:bg-rose-700"
                            >
                              Confirm Void
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Card 2: Quotations / Bill Revisions History */}
          <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="h-4 w-4 text-slate-600" />
                Bill &amp; Quotation History ({quotations.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {quotations.length > 0 ? (
                quotations.map((q) => {
                  const firstTitle =
                    q.items?.[0]?.title || q.items?.[0]?.label || 'Service Bill';
                  const extraCount = Math.max(0, (q.items?.length || 0) - 1);
                  return (
                    <div
                      key={q.id}
                      className="flex flex-col justify-between gap-3 rounded-xl bg-slate-50/90 p-3.5 text-sm transition hover:bg-slate-100/80 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {q.quoteNumber ? `${q.quoteNumber} · ` : ''}Rev #{q.revision}
                          </span>
                          <span className="font-bold text-slate-900 tabular-nums">
                            {formatCurrency(q.grandTotal, q.currency)}
                          </span>
                          <StatusBadge status={q.status} />
                        </div>
                        <p className="mt-1 truncate text-xs text-slate-600">
                          {firstTitle}
                          {extraCount > 0 ? ` (+${extraCount} more item${extraCount > 1 ? 's' : ''})` : ''}{' '}
                          · {formatDate(q.createdAt)}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {q.status === 'DRAFT' && isOwner && (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={isPending}
                            onClick={() => handleInlineApprove(q.id)}
                            className="gap-1"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve Bill
                          </Button>
                        )}
                        {q.status === 'APPROVED' && (
                          <a
                            href={`/api/quotations/${q.id}/pdf`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button size="sm" variant="secondary" className="gap-1">
                              <Download className="h-3.5 w-3.5" />
                              Bill PDF
                            </Button>
                          </a>
                        )}
                        <Link href={`/dashboard/quotations/${q.id}`}>
                          <Button variant="outline" size="sm">
                            View →
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-xl bg-slate-50/90 p-6 text-center text-xs text-slate-600">
                  No bills or quotations created yet. Build &amp; approve the first bill on the left.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
