'use client';

import { useTransition } from 'react';
import { LogOut } from 'lucide-react';
import { logout } from '@/services/auth/logout';
import { broadcastAuthSync } from '@/lib/auth-broadcast';
import { Button } from '@/components/ui/button';

export function LogoutBtn({
  compactOnMobile = false,
  className = '',
}: {
  compactOnMobile?: boolean;
  className?: string;
}) {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logout().catch(() => null);
      broadcastAuthSync({ type: 'SIGNED_OUT' });
      window.location.replace('/');
    });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleLogout}
      disabled={isPending}
      aria-label="Sign Out"
      title="Sign Out"
      className={className}
    >
      <LogOut className="h-3.5 w-3.5 shrink-0" />
      <span className={compactOnMobile ? 'hidden sm:inline' : 'inline'}>
        {isPending ? 'Signing out...' : 'Sign Out'}
      </span>
    </Button>
  );
}
