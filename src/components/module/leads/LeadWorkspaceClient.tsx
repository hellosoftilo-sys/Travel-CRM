'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  addLeadNote,
  createFollowUpTask,
  updateFollowUpTaskStatus,
  updateLeadChecklists,
  updateLeadStage,
} from '@/services/leads/leads.service';
import {
  approveQuotation,
  createQuotation,
} from '@/services/quotations/quotations.service';
import {
  DocumentItemStatus,
  Lead,
  LeadDocumentChecklistItem,
  LeadMilestoneItem,
  LeadStage,
  MilestoneItemStatus,
  StaffRole,
  TourPackage,
  VisaService,
} from '@/types/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useBrand } from '@/components/providers/BrandProvider';
import { isPackageCategory, SECTOR_CATALOG } from '@/config/brand.config';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  AlertTriangle,
  Calendar,
  Check,
  ClipboardCheck,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Layers,
  Lock,
  MapPin,
  MessageSquare,
  Phone,
  Rocket,
  StickyNote,
  Unlock,
  Users,
  Wallet,
  X,
} from 'lucide-react';

const FORWARD_STAGES: LeadStage[] = [
  'NEW',
  'QUALIFIED',
  'QUOTED',
  'FOLLOW_UP',
  'WON',
];

const DOC_STATUS_CYCLE: DocumentItemStatus[] = [
  'PENDING',
  'RECEIVED',
  'VERIFIED',
  'REJECTED',
];

const MILESTONE_STATUS_CYCLE: MilestoneItemStatus[] = [
  'PENDING',
  'IN_PROGRESS',
  'DONE',
];

const STAGE_LABELS: Record<LeadStage, string> = {
  NEW: 'New',
  QUALIFIED: 'Qualified',
  QUOTED: 'Quoted',
  FOLLOW_UP: 'Follow Up',
  WON: 'Won',
  LOST: 'Lost',
};

const SOURCE_LABELS: Record<string, string> = {
  PHONE: 'Phone',
  WEBSITE: 'Website',
  MESSENGER: 'Messenger',
  WHATSAPP: 'WhatsApp',
  WALK_IN: 'Walk-In',
  OTHER: 'Other',
};

export function LeadWorkspaceClient({
  lead,
  packages,
  visaServices = [],
  userRole = 'SALES_AGENT',
}: {
  lead: Lead;
  packages: TourPackage[];
  visaServices?: VisaService[];
  userRole?: StaffRole;
}) {
  const router = useRouter();
  const brand = useBrand();
  const [isPending, startTransition] = useTransition();
  const [renderedAtMs] = useState(() => Date.now());
  const [activeTab, setActiveTab] = useState<
    'ALL' | 'CHECKLISTS' | 'QUOTATIONS' | 'NOTES'
  >('CHECKLISTS');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copiedTracker, setCopiedTracker] = useState(false);

  const [noteText, setNoteText] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpNote, setFollowUpNote] = useState('');

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const [docs, setDocs] = useState<LeadDocumentChecklistItem[]>(() =>
    (Array.isArray(lead.documentChecklist) ? lead.documentChecklist : []).map(
      (d, idx) => ({
        key: d?.key || `DOC_${idx + 1}`,
        title:
          typeof d === 'string'
            ? d
            : d?.title || `Document ${idx + 1}`,
        required: d?.required ?? true,
        status: d?.status || 'PENDING',
        note: d?.note,
        updatedAt: d?.updatedAt,
      }),
    ),
  );
  const [milestones, setMilestones] = useState<LeadMilestoneItem[]>(() =>
    (Array.isArray(lead.milestoneChecklist) ? lead.milestoneChecklist : []).map(
      (m, idx) => ({
        key: m?.key || `MILESTONE_${idx + 1}`,
        title:
          typeof m === 'string'
            ? m
            : m?.title || `Step ${idx + 1}`,
        status: m?.status || 'PENDING',
        completedAt: m?.completedAt,
      }),
    ),
  );

  // Quick Quotation state (auto-preselect linked Visa Service or Package if set on lead)
  const isOwner = userRole === 'OWNER_ADMIN';
  const isTourOrHajjLead = isPackageCategory(lead.category);
  const linkedVisaId =
    typeof lead.metadata?.visaServiceId === 'string'
      ? lead.metadata.visaServiceId
      : '';
  const linkedPackageId =
    typeof lead.metadata?.packageId === 'string'
      ? lead.metadata.packageId
      : '';
  const linkedVisa = linkedVisaId
    ? visaServices.find((v) => v.id === linkedVisaId)
    : undefined;
  const linkedPkg = linkedPackageId
    ? packages.find((p) => p.id === linkedPackageId)
    : isTourOrHajjLead
      ? packages[0]
      : undefined;

  const initialCatalogKey = linkedVisa
    ? `visa:${linkedVisa.id}`
    : linkedPkg
      ? `pkg:${linkedPkg.id}`
      : '';
  const initialItemLabel = linkedVisa
    ? `${linkedVisa.title}${linkedVisa.country?.name ? ` (${linkedVisa.country.name})` : ''}`
    : linkedPkg
      ? `${linkedPkg.title} (${linkedPkg.destination})`
      : isTourOrHajjLead
        ? `${lead.destination || 'Tour'} Package`
        : `${lead.destination || 'Visa'} Consultancy & Processing`;
  const initialUnitPrice = linkedVisa
    ? Number(linkedVisa.agencyServiceFee || lead.budget || 20000)
    : linkedPkg
      ? Number(linkedPkg.basePrice || 20000)
      : Number(lead.budget || 20000);

  const [selectedCatalogKey, setSelectedCatalogKey] = useState<string>(
    initialCatalogKey,
  );
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    linkedPkg?.id || '',
  );
  const [allowCustomOverride, setAllowCustomOverride] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [itemLabel, setItemLabel] = useState<string>(initialItemLabel);
  const [qty, setQty] = useState<number>(lead.travelerCount || 1);
  const [unitPrice, setUnitPrice] = useState<number>(initialUnitPrice);
  const [discount, setDiscount] = useState<number>(0);

  const hasCatalogPrice =
    selectedCatalogKey.startsWith('pkg:') ||
    (selectedCatalogKey.startsWith('visa:') &&
      Boolean(
        visaServices.find((v) => v.id === selectedCatalogKey.slice(5))
          ?.agencyServiceFee,
      ));
  const isPriceLocked = hasCatalogPrice && !allowCustomOverride;

  const safeQty = Math.max(1, Math.floor(qty || 1));
  const safeUnitPrice = Math.max(0, Number(unitPrice) || 0);
  const rawSubtotal = safeQty * safeUnitPrice;
  const isDiscountTooHigh = (Number(discount) || 0) > rawSubtotal;
  const clampedDiscount = Math.max(
    0,
    Math.min(Number(discount) || 0, rawSubtotal),
  );
  const netSubtotal = Math.max(0, rawSubtotal - clampedDiscount);
  const taxRate = Number(brand.taxRate || 0);
  const estimatedTax = Math.round((netSubtotal * taxRate) / 100);
  const estimatedGrandTotal = netSubtotal + estimatedTax;
  const leadBudgetNum = lead.budget ? Number(lead.budget) : 0;
  const exceedsBudget =
    leadBudgetNum > 0 && estimatedGrandTotal > leadBudgetNum;

  const sectorMeta =
    SECTOR_CATALOG[lead.category ?? 'TOUR'] ?? SECTOR_CATALOG.TOUR;

  const handleStageChange = (stage: LeadStage) => {
    startTransition(async () => {
      const res = await updateLeadStage(lead.id, stage);
      if (res.success) {
        showToast(`File stage updated to ${STAGE_LABELS[stage]}`);
      }
    });
  };

  const handleSetDocStatus = (index: number, nextStatus: DocumentItemStatus) => {
    const current = docs[index];
    if (!current || current.status === nextStatus) return;
    const updated = docs.map((d, idx) =>
      idx === index
        ? { ...d, status: nextStatus, updatedAt: new Date().toISOString() }
        : d,
    );
    setDocs(updated);
    startTransition(async () => {
      const res = await updateLeadChecklists(lead.id, {
        documentChecklist: updated,
      });
      if (res.success) {
        showToast(`"${current.title}" marked as ${nextStatus}`);
      }
    });
  };

  const handleToggleDocStatus = (index: number) => {
    const current = docs[index];
    if (!current) return;
    const nextIdx =
      (DOC_STATUS_CYCLE.indexOf(current.status) + 1) % DOC_STATUS_CYCLE.length;
    handleSetDocStatus(index, DOC_STATUS_CYCLE[nextIdx]);
  };

  const handleSetMilestoneStatus = (
    index: number,
    nextStatus: MilestoneItemStatus,
  ) => {
    const current = milestones[index];
    if (!current || current.status === nextStatus) return;
    const updated = milestones.map((m, idx) =>
      idx === index
        ? {
            ...m,
            status: nextStatus,
            completedAt:
              nextStatus === 'DONE' ? new Date().toISOString() : undefined,
          }
        : m,
    );
    setMilestones(updated);
    startTransition(async () => {
      const res = await updateLeadChecklists(lead.id, {
        milestoneChecklist: updated,
      });
      if (res.success) {
        showToast(
          `Milestone "${current.title}" updated to ${nextStatus.replace(/_/g, ' ')}`,
        );
      }
    });
  };

  const handleToggleMilestoneStatus = (index: number) => {
    const current = milestones[index];
    if (!current) return;
    const nextIdx =
      (MILESTONE_STATUS_CYCLE.indexOf(current.status) + 1) %
      MILESTONE_STATUS_CYCLE.length;
    handleSetMilestoneStatus(index, MILESTONE_STATUS_CYCLE[nextIdx]);
  };

  const handleCompleteNextMilestone = () => {
    const nextIndex = milestones.findIndex((m) => m.status !== 'DONE');
    if (nextIndex === -1) return;
    handleSetMilestoneStatus(nextIndex, 'DONE');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    startTransition(async () => {
      const res = await addLeadNote(lead.id, noteText.trim());
      setNoteText('');
      if (res.success) showToast('Consultation note saved');
    });
  };

  const handleAddFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpDate || !followUpNote.trim()) return;
    startTransition(async () => {
      const res = await createFollowUpTask(lead.id, {
        dueAt: new Date(followUpDate).toISOString(),
        note: followUpNote.trim(),
      });
      setFollowUpDate('');
      setFollowUpNote('');
      if (res.success) showToast('Follow-up reminder scheduled');
    });
  };

  const handlePackageSelect = (catalogKey: string) => {
    setSelectedCatalogKey(catalogKey);
    setAllowCustomOverride(false);
    setQuoteError(null);
    setDiscount(0);

    if (catalogKey.startsWith('pkg:')) {
      const id = catalogKey.slice(4);
      const found = packages.find((p) => p.id === id);
      if (found) {
        setSelectedPkgId(found.id);
        setItemLabel(`${found.title} (${found.destination})`);
        setUnitPrice(Number(found.basePrice));
      }
      return;
    }

    setSelectedPkgId('');
    if (catalogKey.startsWith('visa:')) {
      const id = catalogKey.slice(5);
      const foundVisa = visaServices.find((v) => v.id === id);
      if (foundVisa) {
        setItemLabel(
          `${foundVisa.title}${foundVisa.country?.name ? ` (${foundVisa.country.name})` : ''}`,
        );
        setUnitPrice(Number(foundVisa.agencyServiceFee || 0));
      }
    }
  };

  const submitQuotation = (approveImmediately = false) => {
    setQuoteError(null);

    if (!itemLabel.trim()) {
      setQuoteError('Please provide a line item description.');
      return;
    }
    if (safeUnitPrice <= 0) {
      setQuoteError('Unit price must be greater than 0.');
      return;
    }
    if (isDiscountTooHigh) {
      setQuoteError('Discount cannot be greater than the subtotal.');
      return;
    }

    startTransition(async () => {
      const res = await createQuotation(lead.id, {
        items: [
          {
            packageId: selectedPkgId || undefined,
            label: itemLabel.trim(),
            quantity: safeQty,
            unitPrice: safeUnitPrice,
          },
        ],
        discount: clampedDiscount,
      });

      if (!res.success || !res.data) {
        setQuoteError(res.message || 'Could not create quotation.');
        return;
      }

      if (approveImmediately && isOwner && res.data.id) {
        const approveRes = await approveQuotation(res.data.id, lead.id);
        if (approveRes.success) {
          showToast('Quotation created, approved, and ready for PDF download');
        } else {
          showToast('Draft created, but auto-approval failed — review below');
        }
      } else {
        showToast('Quotation draft created & added to history');
      }

      router.refresh();
    });
  };

  const handleCreateQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuotation(false);
  };

  const handleInlineApprove = (quotationId: string) => {
    startTransition(async () => {
      const res = await approveQuotation(quotationId, lead.id);
      if (res.success) {
        showToast('Quotation approved and ready for PDF export');
        router.refresh();
      } else {
        setQuoteError(res.message || 'Unable to approve quotation.');
      }
    });
  };

  const handleCopyTrackerLink = () => {
    if (!lead.trackingCode || typeof window === 'undefined') return;
    const url = `${window.location.origin}/track-status?code=${lead.trackingCode}`;
    void navigator.clipboard.writeText(url);
    setCopiedTracker(true);
    showToast(`Client tracking link copied (#${lead.trackingCode})`);
    setTimeout(() => setCopiedTracker(false), 2500);
  };

  // Derived states for instant scanning
  const doneMilestones = milestones.filter((m) => m.status === 'DONE').length;
  const activeMilestone = milestones.find((m) => m.status === 'IN_PROGRESS');
  const nextMilestone = milestones.find((m) => m.status !== 'DONE');
  const milestonePct =
    milestones.length > 0
      ? Math.round((doneMilestones / milestones.length) * 100)
      : 0;

  const verifiedDocs = docs.filter((d) => d.status === 'VERIFIED').length;
  const receivedDocs = docs.filter((d) => d.status === 'RECEIVED').length;
  const rejectedDocs = docs.filter((d) => d.status === 'REJECTED').length;
  const pendingDocs = docs.filter((d) => d.status === 'PENDING').length;
  const docPct =
    docs.length > 0
      ? Math.round(((verifiedDocs + receivedDocs) / docs.length) * 100)
      : 0;

  const quotations = lead.quotations || [];
  const approvedQuote = quotations.find((q) => q.status === 'APPROVED');
  const draftQuotes = quotations.filter((q) => q.status === 'DRAFT');
  const latestQuote = approvedQuote || draftQuotes[0] || quotations[0];

  const followUps = lead.followUpTasks || [];
  const openTasks = followUps.filter((t) => t.status === 'OPEN');
  const overdueTasks = openTasks.filter(
    (t) => renderedAtMs > 0 && new Date(t.dueAt).getTime() < renderedAtMs,
  );
  const nextOpenTask = openTasks[0];
  const notesCount = lead.notes?.length || 0;

  const currentForwardIdx = FORWARD_STAGES.indexOf(lead.stage);

  const eligibilityTone =
    lead.eligibilityStatus === 'HIGH_MATCH'
      ? 'bg-emerald-50 text-emerald-800'
      : lead.eligibilityStatus === 'LOW_MATCH'
        ? 'bg-rose-50 text-rose-800'
        : 'bg-amber-50 text-amber-900';

  return (
    <div className="space-y-5">
      {/* Live Feedback Toast Banner */}
      {feedback && (
        <div className="sticky top-18 z-20 flex items-center justify-between rounded-xl bg-[#0A3A23] px-4 py-3 text-sm font-medium text-white shadow-md">
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 text-[#F59E0B]" />
            {feedback}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-emerald-200 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 1. Unified File Overview & State-at-a-Glance Card */}
      <Card className="border-0 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-5">
        {/* Top Header: Customer Name, Badges & Contact Actions */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900">
                {lead.customerName}
              </h1>
              {lead.trackingCode && (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-[#0A3A23]">
                  #{lead.trackingCode}
                </span>
              )}
              <StatusBadge status={lead.stage} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${sectorMeta.badgeColor}`}
              >
                {sectorMeta.label}
              </span>
              {lead.eligibilityStatus && (
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${eligibilityTone}`}
                >
                  {String(lead.eligibilityStatus).replace(/_/g, ' ')}
                </span>
              )}
              <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                Source: {SOURCE_LABELS[lead.source] || lead.source}
              </span>
            </div>
          </div>

          {/* Direct Contact & Tracker Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {lead.customerPhone && (
              <>
                <a
                  href={`tel:${lead.customerPhone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-200/80"
                >
                  <Phone className="h-3.5 w-3.5 text-slate-600" />
                  {lead.customerPhone}
                </a>
                <a
                  href={`https://wa.me/${lead.customerPhone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#edf7f1] px-3.5 py-2 text-xs font-semibold text-[#0A3A23] transition hover:bg-[#dceee3]"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </>
            )}

            {lead.trackingCode && (
              <>
                <button
                  type="button"
                  onClick={handleCopyTrackerLink}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-200/80"
                >
                  {copiedTracker ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#0A3A23]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-600" />
                      Copy Tracker
                    </>
                  )}
                </button>
                <Link
                  href={`/track-status?code=${lead.trackingCode}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A3A23] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#062416]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live Tracker
                </Link>
              </>
            )}
          </div>
        </div>

        {/* File State At-A-Glance: 4 Instant Summary Tiles */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {/* State 1: Pipeline Stage */}
          <div className="rounded-xl bg-slate-50/90 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                File Pipeline Stage
              </span>
              <span className="text-xs font-bold text-[#0A3A23]">
                {lead.stage === 'LOST'
                  ? 'Closed'
                  : `${Math.max(1, currentForwardIdx + 1)} of ${FORWARD_STAGES.length}`}
              </span>
            </div>
            <p className="mt-1.5 text-base font-bold text-slate-900">
              {STAGE_LABELS[lead.stage]}
            </p>
            <p className="mt-1 text-xs text-slate-600 truncate">
              Counselor: <strong className="text-slate-800">{lead.assignedTo?.name || 'Unassigned'}</strong>
            </p>
          </div>

          {/* State 2: Processing Milestones */}
          <button
            type="button"
            onClick={() => setActiveTab('CHECKLISTS')}
            className="rounded-xl bg-slate-50/90 p-3.5 text-left transition hover:bg-[#edf7f1]/70"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Processing Steps
              </span>
              <span className="text-xs font-bold text-[#0A3A23] tabular-nums">
                {milestonePct}%
              </span>
            </div>
            <p className="mt-1.5 text-base font-bold text-slate-900 tabular-nums">
              {doneMilestones} / {milestones.length} Done
            </p>
            <p className="mt-1 text-xs text-slate-600 truncate">
              {activeMilestone
                ? `Active: ${activeMilestone.title}`
                : nextMilestone
                  ? `Next: ${nextMilestone.title}`
                  : 'All steps completed'}
            </p>
          </button>

          {/* State 3: Documents */}
          <button
            type="button"
            onClick={() => setActiveTab('CHECKLISTS')}
            className="rounded-xl bg-slate-50/90 p-3.5 text-left transition hover:bg-[#edf7f1]/70"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Document Verification
              </span>
              <span className="text-xs font-bold text-[#0A3A23] tabular-nums">
                {docPct}%
              </span>
            </div>
            <p className="mt-1.5 text-base font-bold text-slate-900 tabular-nums">
              {verifiedDocs} Verified · {pendingDocs} Pending
            </p>
            <p className="mt-1 text-xs text-slate-600 truncate">
              {rejectedDocs > 0 ? (
                <span className="font-semibold text-rose-700">
                  {rejectedDocs} Rejected — needs attention
                </span>
              ) : receivedDocs > 0 ? (
                `${receivedDocs} Received awaiting review`
              ) : docs.length === verifiedDocs && docs.length > 0 ? (
                'All documents verified'
              ) : (
                `${docs.length} total checklist items`
              )}
            </p>
          </button>

          {/* State 4: Quotes & Follow-Ups */}
          <button
            type="button"
            onClick={() =>
              setActiveTab(overdueTasks.length > 0 ? 'NOTES' : 'QUOTATIONS')
            }
            className="rounded-xl bg-slate-50/90 p-3.5 text-left transition hover:bg-[#edf7f1]/70"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Quotes &amp; Reminders
              </span>
              <span className="text-xs font-semibold text-slate-600">
                {notesCount} Notes
              </span>
            </div>
            <p className="mt-1.5 text-base font-bold text-slate-900 truncate">
              {approvedQuote
                ? `Approved · ${formatCurrency(approvedQuote.grandTotal, approvedQuote.currency)}`
                : draftQuotes.length > 0
                  ? `${draftQuotes.length} Draft Quote`
                  : 'No Quote Yet'}
            </p>
            <p className="mt-1 text-xs truncate">
              {overdueTasks.length > 0 ? (
                <span className="font-semibold text-rose-700">
                  {overdueTasks.length} Overdue Follow-Up
                </span>
              ) : openTasks.length > 0 ? (
                <span className="text-amber-800 font-medium">
                  {openTasks.length} Open Reminder
                  {nextOpenTask ? ` · ${formatDate(nextOpenTask.dueAt)}` : ''}
                </span>
              ) : latestQuote?.status === 'APPROVED' ? (
                <span className="text-[#0A3A23] font-medium">
                  PDF ready · No open reminders
                </span>
              ) : (
                <span className="text-slate-600">No open reminders</span>
              )}
            </p>
          </button>
        </div>

        {/* Clean Key Trip & Requirement Details */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-[#FAF9F6] px-4 py-3 text-xs text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-slate-500" />
            Destination: <strong className="text-slate-900">{lead.destination || 'TBD'}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="h-3.5 w-3.5 text-slate-500" />
            Budget: <strong className="text-slate-900 tabular-nums">{formatCurrency(lead.budget)}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-slate-500" />
            Travelers: <strong className="text-slate-900">{lead.travelerCount || 1} Pax</strong>
          </span>
          {lead.travelStartDate && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              Travel Date: <strong className="text-slate-900">{formatDate(lead.travelStartDate)}</strong>
            </span>
          )}
          {lead.customerEmail && (
            <span>
              Email: <strong className="text-slate-900">{lead.customerEmail}</strong>
            </span>
          )}
          {lead.requirements && (
            <span className="w-full border-t border-slate-200/70 pt-2 text-xs text-slate-700">
              <strong className="text-slate-900">Requirements:</strong> {lead.requirements}
            </span>
          )}
        </div>

        {/* Pipeline Stage Stepper (Forward Track + Separate Lost Control) */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid flex-1 grid-cols-2 gap-1.5 rounded-xl bg-slate-100/90 p-1 sm:grid-cols-5">
            {FORWARD_STAGES.map((st, idx) => {
              const isCurrent = lead.stage === st;
              const isPassed =
                lead.stage !== 'LOST' && currentForwardIdx > idx;
              return (
                <button
                  key={st}
                  type="button"
                  disabled={isPending}
                  onClick={() => handleStageChange(st)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all ${
                    isCurrent
                      ? 'bg-[#0A3A23] text-white shadow-xs'
                      : isPassed
                        ? 'bg-white text-[#0A3A23] hover:bg-[#edf7f1]'
                        : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  <span>
                    {isCurrent ? '●' : isPassed ? '✓' : `${idx + 1}.`}
                  </span>
                  <span>{STAGE_LABELS[st]}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleStageChange('LOST')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all shrink-0 ${
              lead.stage === 'LOST'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            {lead.stage === 'LOST' ? '● Closed / Lost' : 'Mark Lost'}
          </button>
        </div>
      </Card>

      {/* 2. Workspace Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            {
              id: 'CHECKLISTS',
              label: `Milestones & Docs (${doneMilestones}/${milestones.length} · ${verifiedDocs}/${docs.length})`,
              Icon: ClipboardCheck,
            },
            {
              id: 'QUOTATIONS',
              label: `Quotations (${quotations.length})`,
              Icon: FileText,
            },
            {
              id: 'NOTES',
              label: `Notes & Reminders (${notesCount + followUps.length})`,
              Icon: StickyNote,
            },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() =>
                setActiveTab(
                  id as 'ALL' | 'CHECKLISTS' | 'QUOTATIONS' | 'NOTES',
                )
              }
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === id
                  ? 'bg-[#0A3A23] text-white shadow-xs'
                  : 'bg-white text-slate-700 shadow-2xs hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            setActiveTab(activeTab === 'ALL' ? 'CHECKLISTS' : 'ALL')
          }
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            activeTab === 'ALL'
              ? 'bg-[#edf7f1] text-[#0A3A23]'
              : 'bg-white text-slate-600 shadow-2xs hover:text-slate-900'
          }`}
        >
          <Layers className="h-4 w-4" />
          {activeTab === 'ALL' ? 'Showing All Panels' : 'View All Panels'}
        </button>
      </div>

      {/* SECTION 1: Automated Application Milestones & Document Checklist */}
      {(activeTab === 'ALL' || activeTab === 'CHECKLISTS') &&
        (milestones.length > 0 || docs.length > 0) && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Application Milestones */}
            <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Rocket className="h-4 w-4 text-[#0A3A23]" />
                      Processing Milestones
                    </CardTitle>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {doneMilestones} done ·{' '}
                      {milestones.filter((m) => m.status === 'IN_PROGRESS').length}{' '}
                      active ·{' '}
                      {milestones.filter((m) => m.status === 'PENDING').length}{' '}
                      pending
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {nextMilestone && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={handleCompleteNextMilestone}
                        className="rounded-lg bg-[#edf7f1] px-2.5 py-1 text-xs font-semibold text-[#0A3A23] transition hover:bg-[#dceee3] disabled:opacity-50"
                      >
                        Complete Next Step ✓
                      </button>
                    )}
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#0A3A23] tabular-nums">
                      {milestonePct}%
                    </span>
                  </div>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#0A3A23] transition-all"
                    style={{ width: `${milestonePct}%` }}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {milestones.map((m, idx) => (
                  <div
                    key={m.key || idx}
                    className={`flex flex-col justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs transition sm:flex-row sm:items-center ${
                      m.status === 'DONE'
                        ? 'bg-[#edf7f1]/70'
                        : m.status === 'IN_PROGRESS'
                          ? 'bg-amber-50/75'
                          : 'bg-slate-50/90'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggleMilestoneStatus(idx)}
                      className="flex items-center gap-2.5 text-left font-medium text-slate-900 hover:text-[#0A3A23]"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          m.status === 'DONE'
                            ? 'bg-[#0A3A23] text-white'
                            : m.status === 'IN_PROGRESS'
                              ? 'bg-[#D9822B] text-white'
                              : 'bg-white text-slate-700 shadow-2xs'
                        }`}
                      >
                        {m.status === 'DONE' ? '✓' : idx + 1}
                      </span>
                      <span>{m.title || `Step ${idx + 1}`}</span>
                    </button>

                    <div className="inline-flex items-center rounded-lg bg-white p-0.5 shadow-2xs self-end sm:self-center shrink-0">
                      {MILESTONE_STATUS_CYCLE.map((st) => {
                        const active = m.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={isPending}
                            onClick={() => handleSetMilestoneStatus(idx, st)}
                            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                              active
                                ? st === 'DONE'
                                  ? 'bg-[#0A3A23] text-white'
                                  : st === 'IN_PROGRESS'
                                    ? 'bg-[#D9822B] text-white'
                                    : 'bg-slate-200 text-slate-900'
                                : 'text-slate-600 hover:text-slate-950'
                            }`}
                          >
                            {st === 'IN_PROGRESS'
                              ? 'Active'
                              : st === 'DONE'
                                ? 'Done'
                                : 'Pending'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Document Verification Checklist */}
            <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <ClipboardCheck className="h-4 w-4 text-[#0A3A23]" />
                      Document Checklist
                    </CardTitle>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {verifiedDocs} verified · {receivedDocs} received ·{' '}
                      {pendingDocs} pending
                      {rejectedDocs > 0 ? ` · ${rejectedDocs} rejected` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#0A3A23] tabular-nums">
                    {docPct}%
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#0A3A23] transition-all"
                    style={{ width: `${docPct}%` }}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {docs.map((doc, idx) => (
                  <div
                    key={doc.key || idx}
                    className={`flex flex-col justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs transition sm:flex-row sm:items-center ${
                      doc.status === 'VERIFIED'
                        ? 'bg-[#edf7f1]/70'
                        : doc.status === 'REJECTED'
                          ? 'bg-rose-50/80'
                          : doc.status === 'RECEIVED'
                            ? 'bg-amber-50/70'
                            : 'bg-slate-50/90'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggleDocStatus(idx)}
                      className="text-left font-medium text-slate-900 hover:text-[#0A3A23]"
                    >
                      {idx + 1}. {doc.title || `Document ${idx + 1}`}
                    </button>

                    <div className="inline-flex items-center rounded-lg bg-white p-0.5 shadow-2xs self-end sm:self-center shrink-0">
                      {DOC_STATUS_CYCLE.map((st) => {
                        const active = doc.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={isPending}
                            onClick={() => handleSetDocStatus(idx, st)}
                            className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                              active
                                ? st === 'VERIFIED'
                                  ? 'bg-[#0A3A23] text-white'
                                  : st === 'RECEIVED'
                                    ? 'bg-[#D9822B] text-white'
                                    : st === 'REJECTED'
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-slate-200 text-slate-900'
                                : 'text-slate-600 hover:text-slate-950'
                            }`}
                          >
                            {st === 'VERIFIED'
                              ? 'Verified'
                              : st === 'RECEIVED'
                                ? 'Received'
                                : st === 'REJECTED'
                                  ? 'Rejected'
                                  : 'Pending'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

      {/* SECTION 2: Quotations Builder & History */}
      {(activeTab === 'ALL' || activeTab === 'QUOTATIONS') && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Deterministic Quotation Builder */}
          <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileText className="h-4 w-4 text-[#0A3A23]" />
                  Quick Quotation Builder
                </CardTitle>
                {hasCatalogPrice && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#edf7f1] px-2.5 py-0.5 text-xs font-semibold text-[#0A3A23]">
                    <Lock className="h-3 w-3" />
                    Catalog Rate
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateQuotation} className="space-y-3.5">
                <div>
                  <Label>1. Choose Package / Visa Service (or Custom)</Label>
                  <select
                    value={selectedCatalogKey}
                    onChange={(e) => handlePackageSelect(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-2 text-sm text-slate-900 focus:border-[#0A3A23] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/20"
                  >
                    <option value="">-- Custom Line Item (Manual Rate) --</option>
                    {packages.length > 0 && (
                      <optgroup label="Tour & Hajj Packages">
                        {packages.map((p) => (
                          <option key={p.id} value={`pkg:${p.id}`}>
                            [{p.category === 'HAJJ_UMRAH' ? 'HAJJ & UMRAH' : 'TOUR'}] {p.title} —{' '}
                            {formatCurrency(p.basePrice, p.currency)}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {visaServices.length > 0 && (
                      <optgroup label="Visa & Immigration Services">
                        {visaServices.map((svc) => (
                          <option key={svc.id} value={`visa:${svc.id}`}>
                            [{svc.country?.name || 'VISA'}] {svc.title} —{' '}
                            {svc.agencyServiceFee
                              ? formatCurrency(svc.agencyServiceFee, svc.currency)
                              : 'Fee TBD'}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                <div>
                  <Label>2. Line Item Description *</Label>
                  <Input
                    value={itemLabel}
                    onChange={(e) => setItemLabel(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label>Pax / Qty</Label>
                    <Input
                      type="number"
                      min={1}
                      max={100}
                      value={qty}
                      onChange={(e) =>
                        setQty(Math.max(1, Number(e.target.value) || 1))
                      }
                      required
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <Label className="mb-0">
                        Unit Price ({brand.defaultCurrency})
                      </Label>
                      {hasCatalogPrice && isOwner && (
                        <button
                          type="button"
                          onClick={() =>
                            setAllowCustomOverride((prev) => !prev)
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A3A23] hover:underline"
                        >
                          {allowCustomOverride ? (
                            <>
                              <Lock className="h-3 w-3" /> Lock
                            </>
                          ) : (
                            <>
                              <Unlock className="h-3 w-3" /> Edit
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <Input
                      type="number"
                      min={0}
                      value={unitPrice}
                      readOnly={isPriceLocked}
                      onChange={(e) =>
                        setUnitPrice(Math.max(0, Number(e.target.value) || 0))
                      }
                      className={
                        isPriceLocked
                          ? 'bg-slate-100 text-slate-700 cursor-not-allowed'
                          : ''
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label>Discount ({brand.defaultCurrency})</Label>
                    <Input
                      type="number"
                      min={0}
                      max={rawSubtotal}
                      value={discount}
                      onChange={(e) =>
                        setDiscount(Math.max(0, Number(e.target.value) || 0))
                      }
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50/90 p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-700">
                    <span>
                      Subtotal ({safeQty} × {formatCurrency(safeUnitPrice, brand.defaultCurrency)})
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatCurrency(rawSubtotal, brand.defaultCurrency)}
                    </span>
                  </div>
                  {clampedDiscount > 0 && (
                    <div className="flex items-center justify-between text-[#0A3A23]">
                      <span>Discount Applied</span>
                      <span className="tabular-nums font-medium">
                        - {formatCurrency(clampedDiscount, brand.defaultCurrency)}
                      </span>
                    </div>
                  )}
                  {taxRate > 0 && (
                    <div className="flex items-center justify-between text-slate-700">
                      <span>Tax / VAT ({taxRate}%)</span>
                      <span className="tabular-nums font-medium">
                        + {formatCurrency(estimatedTax, brand.defaultCurrency)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-sm">
                    <span className="font-semibold text-slate-800">
                      Final Total (Matches PDF)
                    </span>
                    <strong className="text-slate-900 tabular-nums">
                      {formatCurrency(estimatedGrandTotal, brand.defaultCurrency)}
                    </strong>
                  </div>
                </div>

                {exceedsBudget && (
                  <div className="flex items-start gap-2 rounded-xl bg-amber-50/90 px-3 py-2.5 text-xs text-amber-950">
                    <AlertTriangle className="h-4 w-4 text-[#D9822B] shrink-0 mt-0.5" />
                    <span>
                      Quote total ({formatCurrency(estimatedGrandTotal, brand.defaultCurrency)}) exceeds customer budget ({formatCurrency(leadBudgetNum, brand.defaultCurrency)}) by{' '}
                      <strong>
                        {formatCurrency(estimatedGrandTotal - leadBudgetNum, brand.defaultCurrency)}
                      </strong>.
                    </span>
                  </div>
                )}

                {(quoteError || isDiscountTooHigh) && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                    {quoteError ||
                      `Discount cannot exceed subtotal (${formatCurrency(rawSubtotal, brand.defaultCurrency)}).`}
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
                        onClick={() => submitQuotation(true)}
                      >
                        {isPending ? 'Processing...' : 'Create & Approve (Ready for PDF)'}
                      </Button>
                      <Button
                        type="submit"
                        variant="outline"
                        size="sm"
                        disabled={isPending || isDiscountTooHigh}
                      >
                        Save as Draft
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="submit"
                      variant="secondary"
                      size="sm"
                      disabled={isPending || isDiscountTooHigh}
                    >
                      {isPending ? 'Creating...' : '+ Submit Draft for Owner Approval'}
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Existing Quotations List */}
          <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="h-4 w-4 text-slate-600" />
                Quotation History ({quotations.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {quotations.length > 0 ? (
                quotations.map((q) => (
                  <div
                    key={q.id}
                    className="flex flex-col justify-between gap-3 rounded-xl bg-slate-50/90 p-3.5 text-sm transition hover:bg-slate-100/80 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          Rev #{q.revision}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="font-bold text-slate-900 tabular-nums">
                          {formatCurrency(q.grandTotal, q.currency)}
                        </span>
                        <StatusBadge status={q.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-600 truncate">
                        {q.items?.[0]?.label || 'Custom Quote'} •{' '}
                        {formatDate(q.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                          Approve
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
                            PDF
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
                ))
              ) : (
                <div className="rounded-xl bg-slate-50/90 p-8 text-center text-sm text-slate-600">
                  No quotations issued for this customer yet. Create a quotation on the left to generate an official price proposal.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* SECTION 3: Notes & Manual Follow-Up Tasks */}
      {(activeTab === 'ALL' || activeTab === 'NOTES') && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <StickyNote className="h-4 w-4 text-[#0A3A23]" />
                Staff Consultation Notes ({notesCount})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleAddNote} className="flex gap-2">
                <Input
                  placeholder="Add internal consultation note..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <Button type="submit" variant="secondary" size="sm" disabled={isPending}>
                  Add Note
                </Button>
              </form>

              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {lead.notes?.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-xl bg-slate-50/90 p-3.5 text-sm"
                  >
                    <p className="text-slate-800">{note.content}</p>
                    <p className="mt-1 text-xs text-slate-600">
                      {note.actor?.name || 'Staff'} • {formatDate(note.createdAt)}
                    </p>
                  </div>
                ))}
                {notesCount === 0 && (
                  <p className="text-sm text-slate-600">No notes recorded yet.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4 text-[#0A3A23]" />
                Manual Follow-Up Reminders ({followUps.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form
                onSubmit={handleAddFollowUp}
                className="grid grid-cols-1 gap-2 sm:grid-cols-3"
              >
                <Input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  required
                />
                <Input
                  placeholder="Follow-up action note..."
                  value={followUpNote}
                  onChange={(e) => setFollowUpNote(e.target.value)}
                  required
                />
                <Button type="submit" variant="secondary" size="sm" disabled={isPending}>
                  Schedule Task
                </Button>
              </form>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {followUps.map((task) => {
                  const isTaskOverdue =
                    task.status === 'OPEN' &&
                    renderedAtMs > 0 &&
                    new Date(task.dueAt).getTime() < renderedAtMs;
                  return (
                    <div
                      key={task.id}
                      className={`flex items-center justify-between gap-3 rounded-xl p-3.5 text-sm ${
                        isTaskOverdue ? 'bg-rose-50/80' : 'bg-slate-50/90'
                      }`}
                    >
                      <div>
                        <p className="font-medium text-slate-900">{task.note}</p>
                        <p className="text-xs text-slate-600">
                          Due:{' '}
                          <strong className={isTaskOverdue ? 'text-rose-700' : 'text-slate-800'}>
                            {formatDate(task.dueAt)}
                          </strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge status={task.status} />
                        {task.status === 'OPEN' && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            onClick={() =>
                              startTransition(async () => {
                                const res = await updateFollowUpTaskStatus(
                                  task.id,
                                  'DONE',
                                  lead.id,
                                );
                                if (res.success) {
                                  showToast('Follow-up task marked as DONE');
                                }
                              })
                            }
                          >
                            Mark Done
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {followUps.length === 0 && (
                  <p className="text-sm text-slate-600">
                    No follow-up tasks scheduled.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
