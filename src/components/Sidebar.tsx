import React from 'react';
import {
  BarChart3,
  BookOpen,
  FileSpreadsheet,
  Headset,
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  Star,
  Ticket as TicketIcon,
  Users,
  X,
} from 'lucide-react';
import { NavSection, UserAccount } from '../types/support';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  currentUser: UserAccount;
  openTicketCount: number;
  unreadChatCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenAuth: () => void;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Array<'Admin' | 'Agent' | 'Customer'>;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  currentUser,
  openTicketCount,
  unreadChatCount,
  mobileOpen,
  onCloseMobile,
  onOpenAuth,
}) => {
  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['Admin', 'Agent', 'Customer'],
    },
    {
      id: 'tickets',
      label: currentUser.role === 'Customer' ? 'My Tickets' : 'Tickets',
      icon: TicketIcon,
      roles: ['Admin', 'Agent', 'Customer'],
      badge: openTicketCount,
    },
    {
      id: 'chat',
      label: 'Live Chat',
      icon: MessageSquare,
      roles: ['Admin', 'Agent', 'Customer'],
      badge: unreadChatCount,
    },
    {
      id: 'knowledge',
      label: 'Knowledge Base',
      icon: BookOpen,
      roles: ['Admin', 'Agent', 'Customer'],
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: Users,
      roles: ['Admin', 'Agent'],
    },
    {
      id: 'agents',
      label: 'Agents',
      icon: Headset,
      roles: ['Admin', 'Agent'],
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      roles: ['Admin', 'Agent'],
    },
    {
      id: 'feedback',
      label: 'Feedback',
      icon: Star,
      roles: ['Admin', 'Agent', 'Customer'],
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: FileSpreadsheet,
      roles: ['Admin', 'Agent'],
    },
  ];

  const visibleItems = navItems.filter((item) => item.roles.includes(currentUser.role));

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800">
      <div className="flex h-16 items-center justify-between px-5 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectSection('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white shrink-0">
            <ShieldCheck className="h-4.5 w-4.5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-neutral-900 dark:text-white whitespace-nowrap">
            SupportPro
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-md text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 whitespace-nowrap ${
                active
                  ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/70 dark:hover:text-neutral-100'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    active ? 'text-red-600 dark:text-red-400' : 'text-neutral-400 dark:text-neutral-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active
                      ? 'text-red-700 dark:text-red-300 font-semibold'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenAuth();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          {currentUser.avatarUrl ? (
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-lg object-cover shrink-0 border border-neutral-200 dark:border-neutral-700"
            />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 font-display font-semibold text-sm shrink-0">
              {currentUser.name
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
              {currentUser.name}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
              {currentUser.role} · Switch account
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 no-print">
        {renderSidebarBody()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-neutral-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[82vw] h-full z-10 shadow-xl">
            {renderSidebarBody()}
          </aside>
        </div>
      )}
    </>
  );
};
