import React from 'react';
import { Mail, Menu, Moon, Plus, Sun, UserCheck } from 'lucide-react';
import { NavSection, UserAccount } from '../types/support';

interface TopBarProps {
  activeSection: NavSection;
  currentUser: UserAccount;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  unreadNotifications: number;
  onOpenNotifications: () => void;
  onOpenNewTicket: () => void;
  onOpenAuth: () => void;
  onOpenMobileNav: () => void;
}

const SECTION_LABELS: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  tickets: 'Ticket Management',
  chat: 'Live Chat Support',
  knowledge: 'Knowledge Base',
  customers: 'Customer Directory',
  agents: 'Support Agents',
  analytics: 'Ticket Analytics',
  feedback: 'Customer Feedback',
  reports: 'Support Reports',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  currentUser,
  darkMode,
  onToggleDarkMode,
  unreadNotifications,
  onOpenNotifications,
  onOpenNewTicket,
  onOpenAuth,
  onOpenMobileNav,
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-sm border-b border-neutral-200 dark:border-neutral-800 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white min-h-[40px] min-w-[40px] flex items-center justify-center"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-neutral-400 dark:text-neutral-500 whitespace-nowrap">
            SupportPro
          </span>
          <span className="hidden sm:inline text-neutral-300 dark:text-neutral-700" aria-hidden="true">
            /
          </span>
          <h1 className="font-display text-base sm:text-lg font-semibold text-neutral-900 dark:text-white truncate">
            {SECTION_LABELS[activeSection]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenAuth}
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
          title="Switch Role or Sign In"
        >
          <UserCheck className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
          <span>{currentUser.role}</span>
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Simulated email notifications"
          className="relative p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:text-white dark:hover:bg-neutral-800 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
        >
          <Mail className="h-4.5 w-4.5" />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
              {unreadNotifications}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:text-white dark:hover:bg-neutral-800 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
        >
          {darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </button>

        <button
          type="button"
          onClick={onOpenNewTicket}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-neutral-900"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>New Ticket</span>
        </button>
      </div>
    </header>
  );
};
