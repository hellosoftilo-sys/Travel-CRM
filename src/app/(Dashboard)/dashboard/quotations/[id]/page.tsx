import { notFound } from 'next/navigation';
import { getSingleQuotation } from '@/services/quotations/quotations.service';
import { requireStaffSession } from '@/services/auth/getMe';
import { ManagementPageHeader } from '@/components/shared/ManagementPageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { QuotationActionsClient } from '@/components/module/quotations/QuotationActionsClient';
import { formatCurrency, formatDate } from '@/lib/utils';

export const instant = false;

export default async function QuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [quotation, user] = await Promise.all([
    getSingleQuotation(id),
    requireStaffSession(),
  ]);

  if (!quotation) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ManagementPageHeader
        title={`Quotation Revision #${quotation.revision} — ${quotation.lead?.customerName || 'Customer'}`}
        description={`Created on ${formatDate(quotation.createdAt)} by ${quotation.createdBy?.name || 'Staff'}`}
        actionLabel={
          quotation.leadId ? '← Back to Lead Workspace' : '← Dashboard'
        }
        actionHref={
          quotation.leadId
            ? `/dashboard/leads/${quotation.leadId}`
            : '/dashboard'
        }
      >
        <QuotationActionsClient quotation={quotation} userRole={user.role} />
      </ManagementPageHeader>

      <Card>
        <CardHeader className="flex flex-col gap-2 border-b border-stone-100 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg">
              Itemized Pricing Breakdown (Server-Verified)
            </CardTitle>
            <p className="text-xs text-stone-500 mt-1">
              Valid Until: {formatDate(quotation.validUntil)}
            </p>
          </div>
          <StatusBadge status={quotation.status} />
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
              <tr>
                <th className="py-2.5">Description</th>
                <th className="py-2.5 text-right">Qty</th>
                <th className="py-2.5 text-right">Unit Price</th>
                <th className="py-2.5 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {quotation.items.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td className="py-3 font-medium text-slate-900">
                    <div>{item.title || item.label || 'Bill Item'}</div>
                    {item.description && (
                      <div className="text-xs text-stone-500">{item.description}</div>
                    )}
                  </td>
                  <td className="py-3 text-right tabular-nums">{item.quantity}</td>
                  <td className="py-3 text-right tabular-nums">
                    {formatCurrency(item.unitPrice, quotation.currency)}
                  </td>
                  <td className="py-3 text-right font-semibold tabular-nums">
                    {formatCurrency(item.totalPrice ?? item.total ?? 0, quotation.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-sm border-t border-stone-200 pt-4">
              <div className="flex justify-between">
                <span className="text-stone-500">Subtotal:</span>
                <span className="tabular-nums">
                  {formatCurrency(quotation.subtotal, quotation.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Discount:</span>
                <span className="tabular-nums">
                  - {formatCurrency(quotation.discount, quotation.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">
                  Tax ({Number(quotation.taxRate ?? 0)}%):
                </span>
                <span className="tabular-nums">
                  {formatCurrency(quotation.taxAmount, quotation.currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-extrabold text-slate-900">
                <span>Grand Total:</span>
                <span className="tabular-nums">
                  {formatCurrency(quotation.grandTotal, quotation.currency)}
                </span>
              </div>
              {quotation.payments && quotation.payments.length > 0 && (() => {
                const confirmed = quotation.payments.filter(
                  (p) => p.status === 'CONFIRMED',
                );
                const paid = confirmed.reduce(
                  (s, p) => s + Number(p.amount || 0),
                  0,
                );
                const due = Math.max(0, Number(quotation.grandTotal || 0) - paid);
                return (
                  <>
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Paid ({confirmed.length}x):</span>
                      <span className="tabular-nums">
                        {formatCurrency(paid, quotation.currency)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-amber-700">
                      <span>Remaining Due:</span>
                      <span className="tabular-nums">
                        {formatCurrency(due, quotation.currency)}
                      </span>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {(quotation.terms || quotation.termsAndConditions) && (
            <div className="rounded-xl border border-stone-200/80 bg-[#F7F8FC] p-4 text-xs text-stone-600 whitespace-pre-line">
              <strong className="block text-slate-800 mb-1">
                Terms & Conditions Snapshot:
              </strong>
              {quotation.terms || quotation.termsAndConditions}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
