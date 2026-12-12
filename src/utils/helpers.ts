import { Ticket, TicketPriority, TicketStatus } from '../types/support';

export function formatRelativeTime(isoString: string): string {
  const target = new Date(isoString).getTime();
  const ref = new Date('2026-12-11T20:15:00-08:00').getTime();
  const diffMs = ref - target;
  const mins = Math.round(diffMs / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export interface SlaState {
  label: string;
  breached: boolean;
  warning: boolean;
  percentUsed: number;
}

export function getSlaStatus(ticket: Ticket): SlaState {
  if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
    return {
      label: 'SLA Met',
      breached: false,
      warning: false,
      percentUsed: 100,
    };
  }

  const now = Date.now();
  const created = new Date(ticket.createdAt).getTime();
  const deadline = new Date(ticket.slaDeadline).getTime();
  const total = Math.max(deadline - created, 1);
  const elapsed = now - created;
  const remainingMs = deadline - now;
  const percentUsed = Math.min(Math.max(Math.round((elapsed / total) * 100), 5), 100);

  if (remainingMs <= 0) {
    const overdueHours = Math.max(1, Math.round(Math.abs(remainingMs) / 3600_000));
    return {
      label: `Breached (${overdueHours}h overdue)`,
      breached: true,
      warning: false,
      percentUsed: 100,
    };
  }

  const remainingMins = Math.round(remainingMs / 60_000);
  if (remainingMins < 60) {
    return {
      label: `${remainingMins}m left`,
      breached: false,
      warning: true,
      percentUsed,
    };
  }

  const remainingHours = Math.round(remainingMins / 60);
  return {
    label: `${remainingHours}h left`,
    breached: false,
    warning: remainingHours <= 2,
    percentUsed,
  };
}

export function getPriorityMeta(priority: TicketPriority): {
  textClass: string;
  indicatorClass: string;
  bgSoftClass: string;
} {
  switch (priority) {
    case 'Critical':
      return {
        textClass: 'text-red-700 dark:text-red-400',
        indicatorClass: 'bg-red-600',
        bgSoftClass: 'bg-red-50 dark:bg-red-950/50',
      };
    case 'High':
      return {
        textClass: 'text-orange-700 dark:text-orange-400',
        indicatorClass: 'bg-orange-500',
        bgSoftClass: 'bg-orange-50 dark:bg-orange-950/40',
      };
    case 'Medium':
      return {
        textClass: 'text-amber-700 dark:text-amber-400',
        indicatorClass: 'bg-amber-500',
        bgSoftClass: 'bg-amber-50 dark:bg-amber-950/40',
      };
    case 'Low':
      return {
        textClass: 'text-emerald-700 dark:text-emerald-400',
        indicatorClass: 'bg-emerald-600',
        bgSoftClass: 'bg-emerald-50 dark:bg-emerald-950/40',
      };
    case 'Informational':
      return {
        textClass: 'text-neutral-600 dark:text-neutral-400',
        indicatorClass: 'bg-neutral-400',
        bgSoftClass: 'bg-neutral-100 dark:bg-neutral-800',
      };
  }
}

export function getStatusMeta(status: TicketStatus): {
  textClass: string;
} {
  switch (status) {
    case 'New':
      return { textClass: 'text-red-700 dark:text-red-400' };
    case 'In Progress':
      return { textClass: 'text-amber-700 dark:text-amber-400' };
    case 'Waiting':
      return { textClass: 'text-neutral-700 dark:text-neutral-300' };
    case 'Resolved':
      return { textClass: 'text-emerald-700 dark:text-emerald-400' };
    case 'Closed':
      return { textClass: 'text-neutral-500 dark:text-neutral-400' };
  }
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
