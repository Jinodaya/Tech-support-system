import React, { useState } from 'react';
import {
  SLA_HOURS_BY_PRIORITY,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../data/seedData';
import { Agent, FeedbackEntry, Ticket } from '../types/support';
import { getSlaStatus } from '../utils/helpers';

interface AnalyticsViewProps {
  tickets: Ticket[];
  agents: Agent[];
  feedback: FeedbackEntry[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ tickets, agents, feedback }) => {
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d'>('30d');

  const multiplier = timeframe === '7d' ? 1 : timeframe === '30d' ? 4 : 11;
  const totalVolume = tickets.length * multiplier;
  const resolvedTickets = tickets.filter(
    (t) => t.status === 'Resolved' || t.status === 'Closed'
  ).length;
  const resolutionRate =
    tickets.length > 0 ? Math.round((resolvedTickets / tickets.length) * 100) : 0;

  const slaMet = tickets.filter((t) => !getSlaStatus(t).breached).length;
  const slaPercent = tickets.length > 0 ? Math.round((slaMet / tickets.length) * 100) : 100;

  const avgNps =
    feedback.length > 0
      ? Math.round((feedback.reduce((sum, f) => sum + f.npsScore, 0) / feedback.length) * 10)
      : 88;

  const statusCounts = TICKET_STATUSES.map((status) => ({
    status,
    count: tickets.filter((t) => t.status === status).length,
  }));
  const maxStatus = Math.max(...statusCounts.map((s) => s.count), 1);

  const priorityBreakdown = TICKET_PRIORITIES.map((priority) => {
    const items = tickets.filter((t) => t.priority === priority);
    const avgResp =
      items.filter((i) => i.responseTimeMinutes > 0).length > 0
        ? Math.round(
            items
              .filter((i) => i.responseTimeMinutes > 0)
              .reduce((acc, i) => acc + i.responseTimeMinutes, 0) /
              items.filter((i) => i.responseTimeMinutes > 0).length
          )
        : 0;
    return {
      priority,
      count: items.length,
      slaTarget: SLA_HOURS_BY_PRIORITY[priority],
      avgResponseMins: avgResp,
    };
  });

  const maxCategory = Math.max(
    ...TICKET_CATEGORIES.map((cat) => tickets.filter((t) => t.category === cat).length),
    1
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
            Ticket Trends & SLA Analytics
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Monitor resolution speed, backlog distribution, and team throughput
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg self-start">
          {([
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: '90d', label: 'Quarter' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTimeframe(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                timeframe === item.id
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Analytics KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-neutral-200 dark:divide-neutral-800 overflow-hidden">
        <div className="p-5">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Period Ticket Volume</p>
          <p className="font-display text-2xl font-bold text-neutral-900 dark:text-white tabular-nums mt-1.5">
            {totalVolume}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Resolution Rate</p>
          <p className="font-display text-2xl font-bold text-neutral-900 dark:text-white tabular-nums mt-1.5">
            {resolutionRate}%
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">SLA Adherence</p>
          <p className="font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1.5">
            {slaPercent}%
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">NPS Satisfaction Index</p>
          <p className="font-display text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums mt-1.5">
            {avgNps} / 100
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <section className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
            Status Distribution
          </h3>
          <div className="space-y-3">
            {statusCounts.map((row) => (
              <div key={row.status} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-neutral-700 dark:text-neutral-300">
                    {row.status}
                  </span>
                  <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                    {row.count} tickets
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                  <div
                    style={{
                      width: `${Math.max(Math.round((row.count / maxStatus) * 100), row.count > 0 ? 8 : 0)}%`,
                    }}
                    className="h-full rounded-full bg-red-600"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Category Volume */}
        <section className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
            Category Incident Breakdown
          </h3>
          <div className="space-y-3">
            {TICKET_CATEGORIES.map((category) => {
              const count = tickets.filter((t) => t.category === category).length;
              return (
                <div key={category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-neutral-700 dark:text-neutral-300">
                      {category}
                    </span>
                    <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                      {count}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                    <div
                      style={{
                        width: `${Math.max(Math.round((count / maxCategory) * 100), count > 0 ? 8 : 0)}%`,
                      }}
                      className="h-full rounded-full bg-neutral-800 dark:bg-red-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Priority SLA Table & Agent Efficiency */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
            <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
              Response Time by Priority
            </h3>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                <th className="py-3 px-5">Priority</th>
                <th className="py-3 px-4 text-right">Count</th>
                <th className="py-3 px-4 text-right">SLA Window</th>
                <th className="py-3 px-5 text-right">Avg Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 text-sm">
              {priorityBreakdown.map((row) => (
                <tr key={row.priority}>
                  <td className="py-3 px-5 font-medium text-neutral-900 dark:text-white">
                    {row.priority}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-neutral-700 dark:text-neutral-300">
                    {row.count}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                    {row.slaTarget}h
                  </td>
                  <td className="py-3 px-5 text-right font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                    {row.avgResponseMins > 0 ? `${row.avgResponseMins}m` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
            <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
              Agent Resolution Efficiency
            </h3>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                <th className="py-3 px-5">Agent</th>
                <th className="py-3 px-4 text-right">Resolved</th>
                <th className="py-3 px-4 text-right">Avg Time</th>
                <th className="py-3 px-5 text-right">CSAT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 text-sm">
              {agents.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 px-5 font-medium text-neutral-900 dark:text-white">
                    {a.name}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-neutral-700 dark:text-neutral-300">
                    {a.resolvedCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                    {a.avgResolutionHours}h
                  </td>
                  <td className="py-3 px-5 text-right font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                    {a.csatScore.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
};
