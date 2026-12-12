import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { TICKET_CATEGORIES } from '../data/seedData';
import { Agent, FeedbackEntry, NavSection, Ticket, UserAccount } from '../types/support';
import {
  formatRelativeTime,
  getPriorityMeta,
  getSlaStatus,
  getStatusMeta,
} from '../utils/helpers';

interface DashboardViewProps {
  tickets: Ticket[];
  agents: Agent[];
  feedback: FeedbackEntry[];
  currentUser: UserAccount;
  onOpenTicket: (ticketId: string) => void;
  onNavigate: (section: NavSection) => void;
  onOpenNewTicket: () => void;
}

const WEEKLY_VOLUME = [
  { day: 'Sat', opened: 14, resolved: 12 },
  { day: 'Sun', opened: 11, resolved: 10 },
  { day: 'Mon', opened: 26, resolved: 22 },
  { day: 'Tue', opened: 31, resolved: 29 },
  { day: 'Wed', opened: 24, resolved: 25 },
  { day: 'Thu', opened: 29, resolved: 27 },
  { day: 'Fri', opened: 22, resolved: 21 },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  tickets,
  agents,
  feedback,
  currentUser,
  onOpenTicket,
  onNavigate,
  onOpenNewTicket,
}) => {
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const scopedTickets =
    currentUser.role === 'Customer' && currentUser.linkedCustomerId
      ? tickets.filter((t) => t.customerId === currentUser.linkedCustomerId)
      : tickets;

  const openTickets = scopedTickets.filter(
    (t) => t.status !== 'Resolved' && t.status !== 'Closed'
  );
  const escalatedCount = scopedTickets.filter(
    (t) => t.escalated && t.status !== 'Closed' && t.status !== 'Resolved'
  ).length;
  const resolvedCount = scopedTickets.filter(
    (t) => t.status === 'Resolved' || t.status === 'Closed'
  ).length;

  const avgResponseMinutes =
    scopedTickets.filter((t) => t.responseTimeMinutes > 0).length > 0
      ? Math.round(
          scopedTickets
            .filter((t) => t.responseTimeMinutes > 0)
            .reduce((acc, t) => acc + t.responseTimeMinutes, 0) /
            scopedTickets.filter((t) => t.responseTimeMinutes > 0).length
        )
      : 16;

  const slaMetCount = scopedTickets.filter((t) => !getSlaStatus(t).breached).length;
  const slaCompliance =
    scopedTickets.length > 0 ? Math.round((slaMetCount / scopedTickets.length) * 100) : 100;

  const avgCsat =
    feedback.length > 0
      ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
      : '4.8';

  const maxWeeklyVal = Math.max(...WEEKLY_VOLUME.flatMap((d) => [d.opened, d.resolved]), 1);

  const categoryCounts = TICKET_CATEGORIES.map((category) => ({
    category,
    count: scopedTickets.filter((t) => t.category === category).length,
  }));
  const maxCatCount = Math.max(...categoryCounts.map((c) => c.count), 1);

  const priorityQueue = [...openTickets]
    .sort((a, b) => {
      if (a.escalated !== b.escalated) return a.escalated ? -1 : 1;
      const order = { Critical: 0, High: 1, Medium: 2, Low: 3, Informational: 4 };
      return order[a.priority] - order[b.priority];
    })
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Intro & Action Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">
            {currentUser.role === 'Customer'
              ? `Welcome back, ${currentUser.name.split(' ')[0]}`
              : 'Helpdesk Operations Overview'}
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            {currentUser.role === 'Customer'
              ? 'Track your active support requests, response SLAs, and live conversations.'
              : 'Live ticket queue, SLA adherence, and support team throughput across all channels.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('tickets')}
            className="px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
          >
            View All Tickets
          </button>
          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className="px-3.5 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 dark:bg-red-950/60 dark:hover:bg-red-950 dark:text-red-300 text-sm font-medium transition-colors whitespace-nowrap"
          >
            Open Live Chat
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section
        aria-label="Key support metrics"
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y md:divide-y-0 md:divide-x divide-neutral-200 dark:divide-neutral-800 overflow-hidden"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Open Tickets</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-bold text-neutral-900 dark:text-white tabular-nums">
              {openTickets.length}
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {resolvedCount} resolved
            </span>
          </div>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Escalated Queue
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
              {escalatedCount}
            </span>
            <span className="text-xs text-red-700 dark:text-red-400">Priority watch</span>
          </div>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Avg First Response
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-bold text-neutral-900 dark:text-white tabular-nums">
              {avgResponseMinutes}m
            </span>
            <span className="text-xs text-emerald-700 dark:text-emerald-400">Under 30m target</span>
          </div>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            SLA Compliance
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-bold text-neutral-900 dark:text-white tabular-nums">
              {slaCompliance}%
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {slaMetCount}/{scopedTickets.length} on time
            </span>
          </div>
        </div>

        <div className="p-5 col-span-2 md:col-span-1">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Customer Satisfaction
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-bold text-neutral-900 dark:text-white tabular-nums">
              {avgCsat} / 5.0
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {feedback.length} surveys
            </span>
          </div>
        </div>
      </section>

      {/* Main Analytics + Category Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7-Day Ticket Trend */}
        <section className="lg:col-span-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
                7-Day Ticket Volume & Resolution
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Daily incoming tickets compared against resolved closures
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-neutral-600 dark:text-neutral-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-red-600 inline-block" />
                Opened
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-neutral-300 dark:bg-neutral-600 inline-block" />
                Resolved
              </span>
            </div>
          </div>

          <div className="relative h-56 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-neutral-200 dark:border-neutral-800">
            {WEEKLY_VOLUME.map((item, idx) => {
              const openPct = Math.round((item.opened / maxWeeklyVal) * 100);
              const resPct = Math.round((item.resolved / maxWeeklyVal) * 100);
              const isHovered = hoveredDay === idx;
              return (
                <div
                  key={item.day}
                  onMouseEnter={() => setHoveredDay(idx)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="relative flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
                >
                  {isHovered && (
                    <div className="absolute -top-2 z-10 px-2.5 py-1 rounded-md bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-[11px] font-mono tabular-nums whitespace-nowrap shadow-sm">
                      {item.day}: {item.opened} in · {item.resolved} out
                    </div>
                  )}
                  <div className="w-full max-w-[44px] h-full flex items-end justify-center gap-1">
                    <div
                      style={{ height: `${openPct}%` }}
                      className="w-1/2 bg-red-600 group-hover:bg-red-500 rounded-t-sm transition-all duration-150"
                    />
                    <div
                      style={{ height: `${resPct}%` }}
                      className="w-1/2 bg-neutral-300 dark:bg-neutral-700 group-hover:bg-neutral-400 dark:group-hover:bg-neutral-600 rounded-t-sm transition-all duration-150"
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-3 pt-2.5">
            {WEEKLY_VOLUME.map((item) => (
              <div
                key={item.day}
                className="flex-1 text-center text-xs font-medium text-neutral-500 dark:text-neutral-400"
              >
                {item.day}
              </div>
            ))}
          </div>
        </section>

        {/* Category Breakdown */}
        <section className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
              Tickets by Category
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Active distribution across support specializations
            </p>
          </div>

          <div className="mt-5 space-y-3.5">
            {categoryCounts.map((row) => {
              const widthPct = Math.max(Math.round((row.count / maxCatCount) * 100), row.count > 0 ? 10 : 0);
              return (
                <div key={row.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-neutral-700 dark:text-neutral-200">
                      {row.category}
                    </span>
                    <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                      {row.count}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className="h-full rounded-full bg-red-600 transition-all duration-200"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate(currentUser.role === 'Customer' ? 'knowledge' : 'analytics')}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
          >
            <span>
              {currentUser.role === 'Customer'
                ? 'Browse troubleshooting guides'
                : 'Explore full analytics'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      </div>

      {/* Priority Queue & Team Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Priority & SLA Watchlist */}
        <section className="lg:col-span-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
                Priority & SLA Watchlist
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Click any ticket to inspect conversation thread, SLA countdown, or escalate
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenNewTicket}
              className="text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400 whitespace-nowrap"
            >
              + Log Ticket
            </button>
          </div>

          {priorityQueue.length === 0 ? (
            <div className="p-8 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-neutral-900 dark:text-white">
                All tickets are resolved
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                No pending items in your active SLA queue.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    <th className="py-3 px-5">Ticket</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">SLA Timer</th>
                    <th className="py-3 px-5 text-right">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 text-sm">
                  {priorityQueue.map((ticket) => {
                    const sla = getSlaStatus(ticket);
                    const pMeta = getPriorityMeta(ticket.priority);
                    const sMeta = getStatusMeta(ticket.status);
                    return (
                      <tr
                        key={ticket.id}
                        onClick={() => onOpenTicket(ticket.id)}
                        className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-5 max-w-[280px]">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-neutral-500 dark:text-neutral-400 tabular-nums shrink-0">
                              {ticket.id}
                            </span>
                            {ticket.escalated && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 dark:text-red-400 shrink-0">
                                <ShieldAlert className="h-3.5 w-3.5" />
                                Escalated
                              </span>
                            )}
                          </div>
                          <p className="font-medium text-neutral-900 dark:text-white truncate mt-0.5">
                            {ticket.subject}
                          </p>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                            {ticket.customerName} · {ticket.category}
                          </p>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${pMeta.textClass}`}>
                            <span className={`h-2 w-2 rounded-full ${pMeta.indicatorClass}`} />
                            {ticket.priority}
                          </span>
                        </td>
                        <td className={`py-3 px-4 whitespace-nowrap text-xs font-medium ${sMeta.textClass}`}>
                          {ticket.status}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 font-mono text-xs tabular-nums ${
                              sla.breached
                                ? 'text-red-600 dark:text-red-400 font-semibold'
                                : sla.warning
                                ? 'text-amber-600 dark:text-amber-400 font-medium'
                                : 'text-neutral-600 dark:text-neutral-300'
                            }`}
                          >
                            {sla.breached ? (
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <Clock className="h-3.5 w-3.5 shrink-0" />
                            )}
                            {sla.label}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right text-xs text-neutral-500 dark:text-neutral-400 tabular-nums whitespace-nowrap">
                          {formatRelativeTime(ticket.updatedAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Agent Performance */}
        <section className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
                Agent Performance
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Resolution throughput & CSAT
              </p>
            </div>
            {currentUser.role !== 'Customer' && (
              <button
                type="button"
                onClick={() => onNavigate('agents')}
                className="text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400"
              >
                Manage
              </button>
            )}
          </div>

          <div className="divide-y divide-neutral-200 dark:divide-neutral-800 flex-1">
            {agents.map((agent) => (
              <div key={agent.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={agent.avatarUrl}
                    alt={agent.name}
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 rounded-lg object-cover shrink-0 border border-neutral-200 dark:border-neutral-700"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                      {agent.name}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {agent.availability} · {agent.avgResolutionHours}h avg
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-semibold text-neutral-900 dark:text-white tabular-nums">
                    {agent.resolvedCount}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
                    <TrendingUp className="h-3 w-3" />
                    {agent.csatScore.toFixed(1)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
