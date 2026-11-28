export function StatusBadge({ status }: { status?: string | null }) {
  const safeStatus = typeof status === 'string' && status ? status : 'PENDING';
  const dotColors: Record<string, string> = {
    NEW: 'bg-teal-600',
    QUALIFIED: 'bg-teal-700',
    QUOTED: 'bg-amber-500',
    FOLLOW_UP: 'bg-amber-600',
    WON: 'bg-emerald-600',
    LOST: 'bg-rose-500',
    DRAFT: 'bg-amber-500',
    APPROVED: 'bg-emerald-600',
    VOID: 'bg-rose-500',
    CONFIRMED: 'bg-emerald-600',
    PAID: 'bg-emerald-600',
    PARTIAL: 'bg-amber-500',
    UNPAID: 'bg-rose-500',
    NO_BILL: 'bg-stone-400',
    OPEN: 'bg-amber-500',
    DONE: 'bg-emerald-600',
    CANCELLED: 'bg-stone-400',
    ACTIVE: 'bg-emerald-600',
    INACTIVE: 'bg-rose-500',
    OWNER_ADMIN: 'bg-slate-900',
    SALES_AGENT: 'bg-teal-600',
    IN_PROGRESS: 'bg-teal-600',
    VERIFIED: 'bg-emerald-600',
    RECEIVED: 'bg-teal-600',
    REJECTED: 'bg-rose-500',
    PENDING: 'bg-stone-400',
  };

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-2xs whitespace-nowrap">
      <span
        className={`h-2 w-2 rounded-full shrink-0 ${dotColors[safeStatus] ?? 'bg-slate-500'}`}
      />
      <span>{safeStatus.replace(/_/g, ' ')}</span>
    </span>
  );
}
