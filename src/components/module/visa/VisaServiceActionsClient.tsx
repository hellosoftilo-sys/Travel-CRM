'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AgencyServiceStatus,
  VisaPublicationStatus,
} from '@/types/api';
import {
  archiveVisaServiceAction,
  updateVisaServiceAction,
} from '@/services/visa/visa.service';

export function QuickVisaServiceActions({
  serviceId,
  publicationStatus,
  serviceStatus,
  availableQuantity,
}: {
  serviceId: string;
  publicationStatus: VisaPublicationStatus;
  serviceStatus: AgencyServiceStatus;
  availableQuantity: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const cannotPublishEmpty =
    publicationStatus !== 'PUBLISHED' && availableQuantity <= 0;

  const togglePublish = async () => {
    setActionError(null);
    if (cannotPublishEmpty) {
      setActionError('Increase quota to >= 1 slot before publishing.');
      return;
    }
    setLoading(true);
    const nextPub: VisaPublicationStatus =
      publicationStatus === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    const res = await updateVisaServiceAction(serviceId, { publicationStatus: nextPub });
    if (!res.success) {
      setActionError(res.message);
    }
    setLoading(false);
    router.refresh();
  };

  const togglePause = async () => {
    setActionError(null);
    setLoading(true);
    const nextSvc: AgencyServiceStatus =
      serviceStatus === 'ACCEPTING_INQUIRIES'
        ? 'TEMPORARILY_PAUSED'
        : 'ACCEPTING_INQUIRIES';
    const res = await updateVisaServiceAction(serviceId, { serviceStatus: nextSvc });
    if (!res.success) {
      setActionError(res.message);
    }
    setLoading(false);
    router.refresh();
  };

  const handleArchive = async () => {
    if (!confirm('Archive this visa service? It will be unpublished and paused.')) return;
    setActionError(null);
    setLoading(true);
    const res = await archiveVisaServiceAction(serviceId);
    if (!res.success) {
      setActionError(res.message);
    }
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center justify-end gap-2.5 text-xs">
        <button
          type="button"
          disabled={loading || cannotPublishEmpty}
          onClick={togglePublish}
          title={
            cannotPublishEmpty
              ? 'Increase available quota to at least 1 slot in Edit Details before publishing'
              : undefined
          }
          className="font-semibold text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
        >
          {publicationStatus === 'PUBLISHED'
            ? 'Unpublish'
            : cannotPublishEmpty
              ? '0 Slots (Restock)'
              : 'Publish'}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={togglePause}
          className="font-semibold text-amber-600 hover:underline disabled:opacity-40"
        >
          {serviceStatus === 'ACCEPTING_INQUIRIES' ? 'Pause Intake' : 'Resume Intake'}
        </button>
        {publicationStatus !== 'ARCHIVED' && (
          <button
            type="button"
            disabled={loading}
            onClick={handleArchive}
            className="font-medium text-rose-600 hover:underline disabled:opacity-40"
          >
            Archive
          </button>
        )}
      </div>
      {actionError && (
        <span className="text-[11px] font-medium text-rose-600">{actionError}</span>
      )}
    </div>
  );
}
