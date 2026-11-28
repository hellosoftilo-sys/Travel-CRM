import Link from 'next/link';
import { requireStaffSession } from '@/services/auth/getMe';
import {
  getFinancesOverview,
  getPaymentsLedger,
} from '@/services/payments/payments.service';
import { ManagementPageHeader } from '@/components/shared/ManagementPageHeader';
import { Button } from '@/components/ui/button';
import { FinancesDashboardClient } from '@/components/module/finances/FinancesDashboardClient';

export const instant = false;

export default async function FinancesPage() {
  const [user, overview, ledger] = await Promise.all([
    requireStaffSession(),
    getFinancesOverview(),
    getPaymentsLedger({ page: 1, limit: 100 }),
  ]);

  return (
    <div className="space-y-4">
      <ManagementPageHeader
        title="Finances & Due Ledger"
        description="Track total agreed bills, multi-installment cash collections, customer due balances, and printable receipts."
        actionLabel="+ Record New Inquiry"
        actionHref="/dashboard/leads/create"
      >
        <Link href="/dashboard/leads">
          <Button variant="outline" size="sm">
            Open Customer Files →
          </Button>
        </Link>
      </ManagementPageHeader>

      <FinancesDashboardClient
        overview={overview}
        payments={ledger.data || []}
        userRole={user.role}
      />
    </div>
  );
}
