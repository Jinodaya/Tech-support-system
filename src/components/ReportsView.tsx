import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Agent, FeedbackEntry, Ticket } from '../types/support';
import { downloadCsv, getSlaStatus } from '../utils/helpers';

interface ReportsViewProps {
  tickets: Ticket[];
  agents: Agent[];
  feedback: FeedbackEntry[];
}

type ReportKind = 'tickets' | 'sla' | 'agents' | 'csat';

export const ReportsView: React.FC<ReportsViewProps> = ({ tickets, agents, feedback }) => {
  const [reportKind, setReportKind] = useState<ReportKind>('tickets');

  const handleExportCsv = () => {
    if (reportKind === 'tickets') {
      downloadCsv(
        'supportpro-tickets-report.csv',
        ['ID', 'Subject', 'Category', 'Priority', 'Status', 'Customer', 'Assigned Agent', 'Escalated', 'SLA Status'],
        tickets.map((t) => [
          t.id,
          t.subject,
          t.category,
          t.priority,
          t.status,
          t.customerName,
          t.assignedAgentName ?? 'Unassigned',
          t.escalated ? 'Yes' : 'No',
          getSlaStatus(t).label,
        ])
      );
    } else if (reportKind === 'sla') {
      downloadCsv(
        'supportpro-sla-audit.csv',
        ['Ticket ID', 'Priority', 'SLA Window (h)', 'First Response (m)', 'SLA State', 'Escalated'],
        tickets.map((t) => [
          t.id,
          t.priority,
          t.slaTargetHours,
          t.responseTimeMinutes,
          getSlaStatus(t).label,
          t.escalated ? 'Yes' : 'No',
        ])
      );
    } else if (reportKind === 'agents') {
      downloadCsv(
        'supportpro-agent-performance.csv',
        ['Agent ID', 'Name', 'Role', 'Availability', 'Resolved Tickets', 'Avg Resolution (h)', 'CSAT'],
        agents.map((a) => [
          a.id,
          a.name,
          a.roleTitle,
          a.availability,
          a.resolvedCount,
          a.avgResolutionHours,
          a.csatScore,
        ])
      );
    } else {
      downloadCsv(
        'supportpro-csat-surveys.csv',
        ['Survey ID', 'Ticket ID', 'Customer', 'Agent', 'Rating (1-5)', 'NPS (0-10)', 'Date', 'Comment'],
        feedback.map((f) => [
          f.id,
          f.ticketId,
          f.customerName,
          f.agentName,
          f.rating,
          f.npsScore,
          f.submittedAt,
          f.comment,
        ])
      );
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
            Support & Compliance Reports
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Preview operational datasets and export CSV spreadsheets or print-ready PDF summaries
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-red-600 dark:text-red-400" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Report Selector Tabs */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg overflow-x-auto w-fit no-print">
        {([
          { id: 'tickets', label: 'Ticket Backlog' },
          { id: 'sla', label: 'SLA Compliance Audit' },
          { id: 'agents', label: 'Agent Performance' },
          { id: 'csat', label: 'CSAT Survey Export' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setReportKind(tab.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              reportKind === tab.id
                ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Report Table Preview */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
              {reportKind === 'tickets'
                ? 'SupportPro Ticket Ledger'
                : reportKind === 'sla'
                ? 'SLA Compliance Audit'
                : reportKind === 'agents'
                ? 'Support Agent Throughput Report'
                : 'Customer Satisfaction Survey Report'}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Generated on {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          {reportKind === 'tickets' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 px-4 font-mono text-xs tabular-nums">{t.id}</td>
                    <td className="py-2.5 px-4 font-medium">{t.subject}</td>
                    <td className="py-2.5 px-4 text-xs">{t.category}</td>
                    <td className="py-2.5 px-4 text-xs">{t.priority}</td>
                    <td className="py-2.5 px-4 text-xs">{t.status}</td>
                    <td className="py-2.5 px-4 text-xs">{t.customerName}</td>
                    <td className="py-2.5 px-4 text-xs">{t.assignedAgentName ?? 'Unassigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportKind === 'sla' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <th className="py-3 px-4">Ticket ID</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4 text-right">Target Window</th>
                  <th className="py-3 px-4 text-right">First Response</th>
                  <th className="py-3 px-4">SLA State</th>
                  <th className="py-3 px-4">Escalated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 px-4 font-mono text-xs tabular-nums">{t.id}</td>
                    <td className="py-2.5 px-4 text-xs">{t.priority}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums">
                      {t.slaTargetHours}h
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums">
                      {t.responseTimeMinutes}m
                    </td>
                    <td className="py-2.5 px-4 text-xs">{getSlaStatus(t).label}</td>
                    <td className="py-2.5 px-4 text-xs">{t.escalated ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportKind === 'agents' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <th className="py-3 px-4">Agent</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4 text-right">Resolved</th>
                  <th className="py-3 px-4 text-right">Avg Time</th>
                  <th className="py-3 px-4 text-right">CSAT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {agents.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 px-4 font-medium">{a.name}</td>
                    <td className="py-2.5 px-4 text-xs">{a.roleTitle}</td>
                    <td className="py-2.5 px-4 text-xs">{a.availability}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums">
                      {a.resolvedCount}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums">
                      {a.avgResolutionHours}h
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums">
                      {a.csatScore.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportKind === 'csat' && (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <th className="py-3 px-4">Survey</th>
                  <th className="py-3 px-4">Ticket</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Agent</th>
                  <th className="py-3 px-4 text-right">Stars</th>
                  <th className="py-3 px-4 text-right">NPS</th>
                  <th className="py-3 px-4">Comment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {feedback.map((f) => (
                  <tr key={f.id}>
                    <td className="py-2.5 px-4 font-mono text-xs tabular-nums">{f.id}</td>
                    <td className="py-2.5 px-4 font-mono text-xs tabular-nums">{f.ticketId}</td>
                    <td className="py-2.5 px-4 text-xs">{f.customerName}</td>
                    <td className="py-2.5 px-4 text-xs">{f.agentName}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums">
                      {f.rating}/5
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums">
                      {f.npsScore}/10
                    </td>
                    <td className="py-2.5 px-4 text-xs">{f.comment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
