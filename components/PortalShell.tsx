'use client';

import React, { useEffect, useState } from 'react';
import Image, { StaticImageData } from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  GraduationCap,
  KeyRound,
  LogOut,
  Menu,
  ShieldAlert,
  X,
  RotateCcw,
} from 'lucide-react';
import { UserRole } from '@/lib/school-types';
import { useSchool } from '@/lib/school-store';

import studentAvatar from '@/src/assets/images/avatar_student_1794875219597.jpg';
import lecturerAvatar from '@/src/assets/images/avatar_lecturer_1794875220847.jpg';
import adminAvatar from '@/src/assets/images/avatar_admin_1794875220740.jpg';

const AVATAR_MAP: Record<'student' | 'lecturer' | 'admin', StaticImageData> = {
  student: studentAvatar,
  lecturer: lecturerAvatar,
  admin: adminAvatar,
};

const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student Portal',
  lecturer: 'Faculty Portal',
  admin: 'Administration Portal',
};

export interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badgeCount?: number;
}

interface PortalShellProps {
  requiredRole: UserRole;
  portalSubtitle: string;
  navItems: NavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function PortalShell({
  requiredRole,
  portalSubtitle,
  navItems,
  activeTab,
  onTabChange,
  headerAction,
  children,
}: PortalShellProps) {
  const router = useRouter();
  const {
    isHydrated,
    currentUser,
    mustChangePassword,
    academicSessions,
    completeForcedPasswordChange,
    logout,
    resetDemoData,
  } = useSchool();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [forcedNewPwd, setForcedNewPwd] = useState('');
  const [forcedConfirmPwd, setForcedConfirmPwd] = useState('');
  const [forcedPwdError, setForcedPwdError] = useState<string | null>(null);

  const activeSessionName =
    academicSessions.find((s) => s.isActive)?.name || 'Semester 1';

  useEffect(() => {
    if (isHydrated && !currentUser) {
      router.replace('/');
    }
  }, [isHydrated, currentUser, router]);

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="w-full max-w-md space-y-3 p-6">
          <div className="h-5 w-40 rounded bg-surface-container" />
          <div className="h-24 w-full rounded-lg bg-surface-low" />
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-8 text-center">
          <GraduationCap className="mx-auto mb-3 h-9 w-9 text-primary" />
          <h1 className="font-display text-xl font-semibold text-ink">
            Sign-In Required
          </h1>
          <p className="mt-2 text-sm text-ink-variant">
            Redirecting to the Group 10 Academy sign-in portal.
          </p>
          <button
            type="button"
            onClick={() => router.replace('/')}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-bright"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  if (currentUser.role !== requiredRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-8">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-error-container text-error">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-semibold text-ink">
            Wrong Portal for This Account
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-variant">
            You are signed in as <strong className="text-ink">{currentUser.name}</strong> ({ROLE_LABELS[currentUser.role]}). Open that portal or sign out before switching accounts.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => router.replace(`/${currentUser.role}`)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-bright"
            >
              Open My Dashboard
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace('/');
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-low"
            >
              Sign Out and Switch
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleForcedPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForcedPwdError(null);
    const res = completeForcedPasswordChange(forcedNewPwd, forcedConfirmPwd);
    if (!res.ok) {
      setForcedPwdError(res.error || 'Could not update password.');
      return;
    }
    setForcedNewPwd('');
    setForcedConfirmPwd('');
  };

  if (mustChangePassword) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-8">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-ink">
            Mandatory Password Update
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-variant">
            An administrator requires <strong className="text-ink">{currentUser.name}</strong> ({currentUser.email}) to set a new password before accessing {ROLE_LABELS[requiredRole]}.
          </p>

          {forcedPwdError && (
            <div className="mt-4 rounded-lg border border-error/40 bg-error-container px-3.5 py-2.5 text-xs font-medium text-error">
              {forcedPwdError}
            </div>
          )}

          <form onSubmit={handleForcedPasswordSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="forced-new-pwd"
                className="mb-1.5 block text-xs font-semibold text-ink"
              >
                New Password
              </label>
              <input
                id="forced-new-pwd"
                type="password"
                value={forcedNewPwd}
                onChange={(e) => setForcedNewPwd(e.target.value)}
                placeholder="At least 8 chars with letters & numbers"
                className="min-h-[44px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="forced-confirm-pwd"
                className="mb-1.5 block text-xs font-semibold text-ink"
              >
                Confirm New Password
              </label>
              <input
                id="forced-confirm-pwd"
                type="password"
                value={forcedConfirmPwd}
                onChange={(e) => setForcedConfirmPwd(e.target.value)}
                placeholder="Re-enter new password"
                className="min-h-[44px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
              <button
                type="submit"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-bright"
              >
                Update Password & Continue
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  router.replace('/');
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-sm font-medium text-ink hover:bg-surface-low"
              >
                Sign Out
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const activeNav = navItems.find((n) => n.id === activeTab) || navItems[0];

  const handleSignOut = async () => {
    await logout();
    router.replace('/');
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-surface-low">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-outline-variant/60 px-5 py-4 shrink-0">
          <div className="min-w-0">
            <span className="block font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap">
              Group 10 Academy
            </span>
            <span className="mt-0.5 block text-xs font-medium text-ink-variant">
              {ROLE_LABELS[requiredRole]} · {activeSessionName}
            </span>
          </div>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-variant hover:bg-surface-container hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Portal Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id);
                  if (isMobile) setMobileMenuOpen(false);
                }}
                className={`flex w-full min-h-[44px] items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-ink-variant hover:bg-surface-container hover:text-ink'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-xs tabular-nums ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-surface-high text-primary'
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="shrink-0 border-t border-outline-variant/60 p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-outline-variant bg-surface-container">
            <Image
              src={AVATAR_MAP[currentUser.avatarKey]}
              alt={currentUser.name}
              fill
              sizes="40px"
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{currentUser.name}</p>
            <p className="truncate font-mono text-xs text-ink-variant tabular-nums">
              {currentUser.institutionalId}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex flex-1 min-h-[40px] items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-container"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            title="Reset demo records"
            aria-label="Reset demo records"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-outline-variant bg-surface-lowest text-ink-variant transition-colors hover:bg-surface-container hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`portal-theme portal-theme-${requiredRole} min-h-screen bg-surface text-ink lg:flex`}>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-[260px] lg:shrink-0 lg:border-r lg:border-outline-variant/70">
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-ink/40"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 h-full w-[280px] max-w-[85vw] border-r border-outline-variant shadow-xl"
            >
              {renderSidebarContent(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-outline-variant/70 bg-surface-lowest/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-outline-variant/80 text-ink hover:bg-surface-low lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-ink-variant">
                <span className="hidden sm:inline whitespace-nowrap">{ROLE_LABELS[requiredRole]}</span>
                <span className="hidden sm:inline" aria-hidden="true">/</span>
                <span className="truncate font-semibold text-ink">{activeNav.label}</span>
              </div>
              <p className="hidden truncate text-xs text-ink-variant sm:block">
                {portalSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {headerAction}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-low lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
