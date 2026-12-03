'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  addLeadNote,
  createFollowUpTask,
  softDeleteLead,
  updateFollowUpTaskStatus,
  updateLeadChecklists,
  updateLeadStage,
} from '@/services/leads/leads.service';
import { LeadBillingPaymentsSection } from './LeadBillingPaymentsSection';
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
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SECTOR_CATALOG } from '@/config/brand.config';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  AlertTriangle,
  Calendar,
  Check,
  ClipboardCheck,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Layers,
  MapPin,
  MessageSquare,
  Phone,
  Rocket,
  StickyNote,
  Trash2,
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
  const [isPending, startTransition] = useTransition();
  const [renderedAtMs, setRenderedAtMs] = useState(0);

  const isOwnerAdmin = userRole === 'OWNER_ADMIN';
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setRenderedAtMs(Date.now());
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!isDeleteModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        setIsDeleteModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDeleteModalOpen, isDeleting]);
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

  const handleCopyTrackerLink = () => {
    if (!lead.trackingCode || typeof window === 'undefined') return;
    const url = `${window.location.origin}/track-status?code=${lead.trackingCode}`;
    void navigator.clipboard.writeText(url);
    setCopiedTracker(true);
    showToast(`Client tracking link copied (#${lead.trackingCode})`);
    setTimeout(() => setCopiedTracker(false), 2500);
  };

  const openDeleteModal = () => {
    setDeleteReason('');
    setDeleteConfirmText('');
    setDeleteError(null);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setIsDeleteModalOpen(false);
    setDeleteError(null);
  };

  const isDeleteReasonValid = deleteReason.trim().length >= 3;
  const isDeleteConfirmValid =
    deleteConfirmText.trim().toLowerCase() === 'confirm';
  const canConfirmDelete =
    isDeleteReasonValid && isDeleteConfirmValid && !isDeleting;

  const handleConfirmDeleteLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError(null);

    if (!isDeleteReasonValid) {
      setDeleteError('Please provide a reason (at least 3 characters).');
      return;
    }

    if (!isDeleteConfirmValid) {
      setDeleteError('Please type "confirm" to delete this lead.');
      return;
    }

    setIsDeleting(true);
    try {
      const res = await softDeleteLead(lead.id, {
        reason: deleteReason.trim(),
        confirmation: deleteConfirmText.trim(),
      });

      if (!res.success) {
        setDeleteError(res.message);
        setIsDeleting(false);
        return;
      }

      setIsDeleteModalOpen(false);
      router.replace('/dashboard/leads');
      router.refresh();
    } catch {
      setDeleteError('Unexpected error while deleting lead. Please try again.');
      setIsDeleting(false);
    }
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
  const payments = lead.payments || [];
  const confirmedPayments = payments.filter((p) => p.status === 'CONFIRMED');
  const approvedQuote = quotations.find((q) => q.status === 'APPROVED');
  const totalBilled = Number(
    lead.financialSummary?.totalBilled ?? approvedQuote?.grandTotal ?? 0,
  );
  const catalogTotalCost = lead.visaService?.agencyServiceFee
    ? Number(lead.visaService.agencyServiceFee) *
      Math.max(1, Number(lead.travelerCount || 1))
    : Number(lead.budget || 0);
  const effectiveTotalCost =
    totalBilled > 0 ? totalBilled : Math.max(0, catalogTotalCost);
  const totalPaid = Number(
    lead.financialSummary?.totalPaid ??
      confirmedPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
  );
  const effectiveDue = Math.max(
    0,
    totalBilled > 0
      ? Number(lead.financialSummary?.dueAmount ?? totalBilled - totalPaid)
      : effectiveTotalCost - totalPaid,
  );
  const billingCurrency =
    lead.financialSummary?.currency ||
    approvedQuote?.currency ||
    lead.visaService?.currency ||
    'BDT';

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

            {isOwnerAdmin && (
              <button
                type="button"
                onClick={openDeleteModal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Lead
              </button>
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

          {/* State 4: Payments, Due & Follow-Ups */}
          <button
            type="button"
            onClick={() =>
              setActiveTab(overdueTasks.length > 0 ? 'NOTES' : 'QUOTATIONS')
            }
            className="rounded-xl bg-slate-50/90 p-3.5 text-left transition hover:bg-[#edf7f1]/70"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Payments &amp; Due
              </span>
              <span className="text-xs font-semibold text-slate-600">
                {confirmedPayments.length} Paid
              </span>
            </div>
            <p className="mt-1.5 text-base font-bold text-slate-900 truncate tabular-nums">
              {effectiveTotalCost > 0
                ? effectiveDue > 0
                  ? `Due ${formatCurrency(effectiveDue, billingCurrency)}`
                  : `Settled · ${formatCurrency(totalPaid, billingCurrency)}`
                : totalPaid > 0
                  ? `Paid ${formatCurrency(totalPaid, billingCurrency)}`
                  : 'Set Cost on Payment'}
            </p>
            <p className="mt-1 text-xs truncate">
              {overdueTasks.length > 0 ? (
                <span className="font-semibold text-rose-700">
                  {overdueTasks.length} Overdue Follow-Up
                </span>
              ) : effectiveTotalCost > 0 ? (
                <span className="text-[#0A3A23] font-medium tabular-nums">
                  Cost {formatCurrency(effectiveTotalCost, billingCurrency)} · Paid{' '}
                  {formatCurrency(totalPaid, billingCurrency)}
                </span>
              ) : openTasks.length > 0 ? (
                <span className="text-amber-800 font-medium">
                  {openTasks.length} Open Reminder
                  {nextOpenTask ? ` · ${formatDate(nextOpenTask.dueAt)}` : ''}
                </span>
              ) : (
                <span className="text-slate-600">
                  {notesCount} Notes · Click to take payment
                </span>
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
              label:
                effectiveTotalCost > 0
                  ? `Payments & Invoices (${effectiveDue > 0 ? `Due ${formatCurrency(effectiveDue, billingCurrency)}` : 'Paid ✓'})`
                  : confirmedPayments.length > 0
                    ? `Payments & Invoices (${confirmedPayments.length})`
                    : 'Payments & Invoices',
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

      {/* SECTION 2: Billing, Installments & Quotation History */}
      {(activeTab === 'ALL' || activeTab === 'QUOTATIONS') && (
        <LeadBillingPaymentsSection
          lead={lead}
          packages={packages}
          visaServices={visaServices}
          userRole={userRole}
          onShowToast={showToast}
        />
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

      {/* Soft-Delete Lead Confirmation Modal */}
      {isDeleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-lead-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeDeleteModal();
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="delete-lead-modal-title"
                    className="text-base font-bold text-slate-900"
                  >
                    Delete Lead File
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {lead.customerName}
                    {lead.trackingCode ? ` (#${lead.trackingCode})` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={isDeleting}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close delete modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
              This lead will be hidden from the CRM workspace, dashboard counts,
              finance ledger, and public tracker. Records stay safely stored in
              the database so a developer can recover them later if required.
            </div>

            <form onSubmit={handleConfirmDeleteLead} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="delete-lead-reason"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Deletion Reason <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="delete-lead-reason"
                  rows={3}
                  maxLength={500}
                  value={deleteReason}
                  onChange={(e) => {
                    setDeleteReason(e.target.value);
                    if (deleteError) setDeleteError(null);
                  }}
                  placeholder="Why are you deleting this lead? (e.g. Duplicate entry, test inquiry, wrong submission)"
                  disabled={isDeleting}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0A3A23] focus:outline-none focus:ring-2 focus:ring-[#0A3A23]/15 disabled:opacity-60"
                />
                <p className="text-[11px] text-slate-500">
                  Minimum 3 characters. Saved in the audit log and database.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="delete-lead-confirm"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Type{' '}
                  <span className="rounded bg-rose-50 px-1.5 py-0.5 font-mono text-rose-700">
                    confirm
                  </span>{' '}
                  to delete <span className="text-rose-600">*</span>
                </label>
                <Input
                  id="delete-lead-confirm"
                  value={deleteConfirmText}
                  onChange={(e) => {
                    setDeleteConfirmText(e.target.value);
                    if (deleteError) setDeleteError(null);
                  }}
                  placeholder="Type confirm"
                  autoComplete="off"
                  spellCheck={false}
                  disabled={isDeleting}
                  required
                />
              </div>

              {deleteError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {deleteError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!canConfirmDelete}
                  className="bg-rose-600 text-white hover:bg-rose-700 disabled:bg-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {isDeleting ? 'Deleting...' : 'Delete Lead'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
