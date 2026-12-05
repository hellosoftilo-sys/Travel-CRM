import type { Metadata } from 'next';
import {
  getCurrentAccessTiming,
  requireStaffSession,
} from '@/services/auth/getMe';
import { getLiveBrandInfo } from '@/services/settings/settings.service';
import { getDashboardNotifications } from '@/services/notifications/notifications.service';
import { NO_INDEX_ROBOTS } from '@/lib/seo';
import { BrandProvider } from '@/components/providers/BrandProvider';
import { NotificationsProvider } from '@/components/providers/NotificationsProvider';
import { SessionSecurityGuard } from '@/components/providers/SessionSecurityGuard';
import { DashboardSidebar } from '@/components/module/dashboard/DashboardSidebar';
import { DashboardNavbar } from '@/components/module/dashboard/DashboardNavbar';

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getLiveBrandInfo();
  return {
    title: {
      default: `CRM Workspace | ${brand.agencyName}`,
      template: `%s | ${brand.agencyName}`,
    },
    robots: NO_INDEX_ROBOTS,
  };
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, brand, accessTiming] = await Promise.all([
    requireStaffSession(),
    getLiveBrandInfo(),
    getCurrentAccessTiming(),
  ]);

  const initialNotifications = await getDashboardNotifications({
    userId: user.id,
    role: user.role,
  });

  return (
    <BrandProvider brand={brand}>
      <NotificationsProvider initialData={initialNotifications}>
        <SessionSecurityGuard
          initialAccessExpiresAtMs={accessTiming.expiresAtMs}
          initialAccessIssuedAtMs={accessTiming.issuedAtMs}
        />
        <div className="dashboard-shell min-h-screen overflow-x-hidden bg-[#F7F8FC] text-slate-900">
          <DashboardSidebar role={user.role} />
          <div className="md:pl-68 flex min-h-screen min-w-0 flex-col">
            <DashboardNavbar user={user} />
            <main className="dashboard-main flex-1 min-w-0 w-full p-3.5 sm:p-6 lg:p-8">
              {children}
            </main>
          </div>
        </div>
      </NotificationsProvider>
    </BrandProvider>
  );
}
