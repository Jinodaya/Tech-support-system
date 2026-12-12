import React, { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Edit3,
  Plus,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  SLA_HOURS_BY_PRIORITY,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../data/seedData';
import {
  Agent,
  Customer,
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  UserAccount,
} from '../types/support';
import {
  formatRelativeTime,
  getPriorityMeta,
  getSlaStatus,
  getStatusMeta,
} from '../utils/helpers';

interface TicketModalProps {
  isOpen: boolean;
  editingTicket: Ticket | null;
  customers: Customer[];
  agents: Agent[];
  currentUser: UserAccount;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    subject: string;
    description: string;
    category: TicketCategory;
    priority: TicketPriority;
    customerId: string;
    assignedAgentId: string | null;
  }) => void;
}

export const TicketFormModal: React.FC<TicketModalProps> = ({
  isOpen,
  editingTicket,
  customers,
  agents,
  currentUser,
  onClose,
  onSave,
}) => {
  const [subject, setSubject] = useState(editingTicket?.subject ?? '');
  const [description, setDescription] = useState(editingTicket?.description ?? '');
  const [category, setCategory] = useState<TicketCategory>(
    editingTicket?.category ?? 'Software Issue'
  );
  const [priority, setPriority] = useState<TicketPriority>(editingTicket?.priority ?? 'Medium');
  const [customerId, setCustomerId] = useState(
    editingTicket?.customerId ??
      (currentUser.role === 'Customer' && currentUser.linkedCustomerId
        ? currentUser.linkedCustomerId
        : customers[0]?.id ?? '')
  );
  const [assignedAgentId, setAssignedAgentId] = useState<string>(
    editingTicket?.assignedAgentId ?? ''
  );
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (isOpen) {
      setSubject(editingTicket?.subject ?? '');
      setDescription(editingTicket?.description ?? '');
      setCategory(editingTicket?.category ?? 'Software Issue');
      setPriority(editingTicket?.priority ?? 'Medium');
      setCustomerId(
        editingTicket?.customerId ??
          (currentUser.role === 'Customer' && currentUser.linkedCustomerId
            ? currentUser.linkedCustomerId
            : customers[0]?.id ?? '')
      );
      setAssignedAgentId(editingTicket?.assignedAgentId ?? '');
      setError('');
    }
  }, [isOpen, editingTicket, customers, currentUser]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      setError('Subject and issue description are required.');
      return;
    }
    onSave({
      id: editingTicket?.id,
      subject: subject.trim(),
      description: description.trim(),
      category,
      priority,
      customerId,
      assignedAgentId: assignedAgentId || null,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
              {editingTicket ? `Edit Ticket ${editingTicket.id}` : 'Create Support Ticket'}
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              SLA target auto-calculates from ticket priority ({SLA_HOURS_BY_PRIORITY[priority]}h target)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ticket modal"
            className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 p-2.5 rounded-lg">
              {error}
            </p>
          )}

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of the technical issue"
              className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TicketCategory)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                {TICKET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                {TICKET_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p} ({SLA_HOURS_BY_PRIORITY[p]}h SLA)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {currentUser.role !== 'Customer' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Customer
                </label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.company})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Assign Agent
                </label>
                <select
                  value={assignedAgentId}
                  onChange={(e) => setAssignedAgentId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                >
                  <option value="">Unassigned</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.availability})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include error messages, affected workstations, and steps already attempted..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
            >
              {editingTicket ? 'Save Changes' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface TicketManagementViewProps {
  tickets: Ticket[];
  customers: Customer[];
  agents: Agent[];
  currentUser: UserAccount;
  selectedTicketId: string | null;
  onSelectTicket: (id: string | null) => void;
  onOpenCreateTicket: () => void;
  onEditTicket: (ticket: Ticket) => void;
  onDeleteTicket: (id: string) => void;
  onUpdateTicketStatus: (id: string, status: TicketStatus) => void;
  onUpdateTicketPriority: (id: string, priority: TicketPriority) => void;
  onAssignTicketAgent: (id: string, agentId: string | null) => void;
  onEscalateTicket: (id: string, reason: string) => void;
  onAddTicketNote: (id: string, content: string, isInternal: boolean) => void;
}

export const TicketManagementView: React.FC<TicketManagementViewProps> = ({
  tickets,
  agents,
  currentUser,
  selectedTicketId,
  onSelectTicket,
  onOpenCreateTicket,
  onEditTicket,
  onDeleteTicket,
  onUpdateTicketStatus,
  onUpdateTicketPriority,
  onAssignTicketAgent,
  onEscalateTicket,
  onAddTicketNote,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | TicketStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | TicketCategory>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TicketPriority>('All');
  const [escalatedOnly, setEscalatedOnly] = useState(false);

  const [noteInput, setNoteInput] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');
  const [showEscalateBox, setShowEscalateBox] = useState(false);

  const scopedTickets =
    currentUser.role === 'Customer' && currentUser.linkedCustomerId
      ? tickets.filter((t) => t.customerId === currentUser.linkedCustomerId)
      : tickets;

  const filteredTickets = scopedTickets.filter((ticket) => {
    if (statusFilter !== 'All' && ticket.status !== statusFilter) return false;
    if (categoryFilter !== 'All' && ticket.category !== categoryFilter) return false;
    if (priorityFilter !== 'All' && ticket.priority !== priorityFilter) return false;
    if (escalatedOnly && !ticket.escalated) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        ticket.id.toLowerCase().includes(q) ||
        ticket.subject.toLowerCase().includes(q) ||
        ticket.customerName.toLowerCase().includes(q) ||
        ticket.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeTicket = tickets.find((t) => t.id === selectedTicketId) ?? null;

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !noteInput.trim()) return;
    onAddTicketNote(
      activeTicket.id,
      noteInput.trim(),
      currentUser.role === 'Customer' ? false : isInternalNote
    );
    setNoteInput('');
  };

  const handleConfirmEscalate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    onEscalateTicket(
      activeTicket.id,
      escalateReason.trim() || 'Escalated by support team for priority SLA intervention.'
    );
    setEscalateReason('');
    setShowEscalateBox(false);
  };

  return (
    <div className="space-y-5">
      {/* Header & Filter Bar */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ticket ID, subject, or customer..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | TicketCategory)}
              aria-label="Filter by category"
              className="px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-200"
            >
              <option value="All">All Categories</option>
              {TICKET_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'All' | TicketPriority)}
              aria-label="Filter by priority"
              className="px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-200"
            >
              <option value="All">All Priorities</option>
              {TICKET_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setEscalatedOnly((v) => !v)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                escalatedOnly
                  ? 'border-red-600 bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
              }`}
            >
              Escalated Only
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg overflow-x-auto">
          {(['All', ...TICKET_STATUSES] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === status
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets Table */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
        {filteredTickets.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-base font-semibold text-neutral-900 dark:text-white">
              No matching tickets found
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Adjust your active filters or create a new support ticket.
            </p>
            <button
              type="button"
              onClick={onOpenCreateTicket}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              Create Ticket
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Subject & Customer</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Assigned Agent</th>
                  <th className="py-3 px-4">SLA</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 text-sm">
                {filteredTickets.map((ticket) => {
                  const pMeta = getPriorityMeta(ticket.priority);
                  const sMeta = getStatusMeta(ticket.status);
                  const sla = getSlaStatus(ticket);
                  const isSelected = ticket.id === selectedTicketId;
                  return (
                    <tr
                      key={ticket.id}
                      onClick={() => onSelectTicket(ticket.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-red-50/50 dark:bg-red-950/30'
                          : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-neutral-600 dark:text-neutral-300 tabular-nums whitespace-nowrap">
                        {ticket.id}
                      </td>
                      <td className="py-3 px-4 max-w-[300px]">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-neutral-900 dark:text-white truncate">
                            {ticket.subject}
                          </span>
                          {ticket.escalated && (
                            <span className="text-[11px] font-semibold text-red-600 dark:text-red-400 shrink-0">
                              Escalated
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                          {ticket.customerName} · Updated {formatRelativeTime(ticket.updatedAt)}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs text-neutral-700 dark:text-neutral-300 whitespace-nowrap">
                        {ticket.category}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${pMeta.textClass}`}>
                          <span className={`h-2 w-2 rounded-full ${pMeta.indicatorClass}`} />
                          {ticket.priority}
                        </span>
                      </td>
                      <td className={`py-3 px-4 text-xs font-medium whitespace-nowrap ${sMeta.textClass}`}>
                        {ticket.status}
                      </td>
                      <td className="py-3 px-4 text-xs text-neutral-700 dark:text-neutral-300 whitespace-nowrap">
                        {ticket.assignedAgentName ?? 'Unassigned'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 font-mono text-xs tabular-nums ${
                            sla.breached
                              ? 'text-red-600 dark:text-red-400 font-semibold'
                              : sla.warning
                              ? 'text-amber-600 dark:text-amber-400 font-medium'
                              : 'text-neutral-600 dark:text-neutral-400'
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
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditTicket(ticket)}
                            aria-label={`Edit ${ticket.id}`}
                            className="p-1.5 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-neutral-800"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          {currentUser.role !== 'Customer' && (
                            <button
                              type="button"
                              onClick={() => onDeleteTicket(ticket.id)}
                              aria-label={`Delete ${ticket.id}`}
                              className="p-1.5 rounded-md text-neutral-500 hover:text-red-600 hover:bg-red-50 dark:text-neutral-400 dark:hover:text-red-400 dark:hover:bg-red-950/50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ticket Detail Slide-over Drawer */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 flex justify-end bg-neutral-950/50 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white dark:bg-neutral-900 h-full border-l border-neutral-200 dark:border-neutral-800 flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200 tabular-nums">
                    {activeTicket.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeTicket.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeTicket.customerName}</span>
                </div>
                <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white mt-1">
                  {activeTicket.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectTicket(null)}
                aria-label="Close ticket detail"
                className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Escalation Notice */}
              {activeTicket.escalated && (
                <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-start gap-2.5">
                  <ShieldAlert className="h-4.5 w-4.5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-red-700 dark:text-red-300">
                      Ticket Escalated
                    </p>
                    <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">
                      {activeTicket.escalationReason}
                    </p>
                  </div>
                </div>
              )}

              {/* SLA Progress Bar */}
              {(() => {
                const sla = getSlaStatus(activeTicket);
                return (
                  <div className="p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-neutral-700 dark:text-neutral-300">
                        SLA Target ({activeTicket.slaTargetHours}h window)
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          sla.breached
                            ? 'text-red-600 dark:text-red-400'
                            : sla.warning
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {sla.label}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                      <div
                        style={{ width: `${sla.percentUsed}%` }}
                        className={`h-full rounded-full transition-all ${
                          sla.breached
                            ? 'bg-red-600'
                            : sla.warning
                            ? 'bg-amber-500'
                            : 'bg-emerald-600'
                        }`}
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Controls Grid (Admin/Agent) */}
              {currentUser.role !== 'Customer' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
                      Status
                    </label>
                    <select
                      value={activeTicket.status}
                      onChange={(e) =>
                        onUpdateTicketStatus(activeTicket.id, e.target.value as TicketStatus)
                      }
                      className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                    >
                      {TICKET_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
                      Priority
                    </label>
                    <select
                      value={activeTicket.priority}
                      onChange={(e) =>
                        onUpdateTicketPriority(activeTicket.id, e.target.value as TicketPriority)
                      }
                      className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                    >
                      {TICKET_PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
                      Assigned Agent
                    </label>
                    <select
                      value={activeTicket.assignedAgentId ?? ''}
                      onChange={(e) =>
                        onAssignTicketAgent(activeTicket.id, e.target.value || null)
                      }
                      className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                    >
                      <option value="">Unassigned</option>
                      {agents.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Escalation trigger */}
              {currentUser.role !== 'Customer' && !activeTicket.escalated && (
                <div>
                  {!showEscalateBox ? (
                    <button
                      type="button"
                      onClick={() => setShowEscalateBox(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Escalate Ticket to Critical
                    </button>
                  ) : (
                    <form
                      onSubmit={handleConfirmEscalate}
                      className="p-3.5 rounded-lg border border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/30 space-y-2.5"
                    >
                      <input
                        type="text"
                        value={escalateReason}
                        onChange={(e) => setEscalateReason(e.target.value)}
                        placeholder="Reason for escalation (e.g., production outage affecting 30+ users)"
                        className="w-full px-3 py-1.5 text-xs rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-medium"
                        >
                          Confirm Escalation
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowEscalateBox(false)}
                          className="px-3 py-1.5 rounded-md text-xs text-neutral-600 dark:text-neutral-400"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  Issue Description
                </h3>
                <p className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed whitespace-pre-line">
                  {activeTicket.description}
                </p>
              </div>

              {/* Conversation / Notes Thread */}
              <div className="space-y-3 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  Activity & Replies ({activeTicket.notes.length})
                </h3>

                {activeTicket.notes.length === 0 ? (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    No replies logged yet. Add a public response or internal engineering note below.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeTicket.notes
                      .filter((n) => (currentUser.role === 'Customer' ? !n.isInternal : true))
                      .map((note) => (
                        <div
                          key={note.id}
                          className={`p-3.5 rounded-lg border ${
                            note.isInternal
                              ? 'border-amber-200 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/30'
                              : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/60'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-semibold text-neutral-900 dark:text-white">
                              {note.authorName}{' '}
                              <span className="font-normal text-neutral-500 dark:text-neutral-400">
                                · {note.authorRole}
                                {note.isInternal ? ' · Internal Note' : ''}
                              </span>
                            </span>
                            <span className="text-neutral-500 dark:text-neutral-400 tabular-nums">
                              {formatRelativeTime(note.timestamp)}
                            </span>
                          </div>
                          <p className="text-sm text-neutral-700 dark:text-neutral-300">
                            {note.content}
                          </p>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>

            {/* Reply Composer */}
            <form
              onSubmit={handleSendNote}
              className="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-2.5"
            >
              <textarea
                rows={2}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder={
                  isInternalNote && currentUser.role !== 'Customer'
                    ? 'Write an internal team note (hidden from customer)...'
                    : 'Write a reply to update this ticket...'
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <div className="flex items-center justify-between">
                {currentUser.role !== 'Customer' ? (
                  <label className="inline-flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternalNote}
                      onChange={(e) => setIsInternalNote(e.target.checked)}
                      className="rounded border-neutral-300 text-red-600 focus:ring-red-600"
                    />
                    Internal note only
                  </label>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Post Update</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
