import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { TICKET_CATEGORIES } from '../data/seedData';
import { Agent, AgentAvailability, Ticket, TicketCategory } from '../types/support';

interface AgentManagementViewProps {
  agents: Agent[];
  tickets: Ticket[];
  onUpdateAvailability: (agentId: string, availability: AgentAvailability) => void;
  onAddAgent: (agent: {
    name: string;
    email: string;
    roleTitle: string;
    accessRole: 'Admin' | 'Agent';
    specialties: TicketCategory[];
  }) => void;
}

export const AgentManagementView: React.FC<AgentManagementViewProps> = ({
  agents,
  tickets,
  onUpdateAvailability,
  onAddAgent,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [roleTitle, setRoleTitle] = useState('Technical Support Specialist');
  const [accessRole, setAccessRole] = useState<'Admin' | 'Agent'>('Agent');
  const [specialty, setSpecialty] = useState<TicketCategory>('Software Issue');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onAddAgent({
      name: name.trim(),
      email: email.trim(),
      roleTitle: roleTitle.trim(),
      accessRole,
      specialties: [specialty],
    });
    setName('');
    setEmail('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
            Support Engineering Team
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Manage agent availability, ticket workload, and specialty routing
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium whitespace-nowrap self-start"
        >
          <Plus className="h-4 w-4" />
          Add Support Agent
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {agents.map((agent) => {
          const activeAssigned = tickets.filter(
            (t) =>
              t.assignedAgentId === agent.id &&
              t.status !== 'Resolved' &&
              t.status !== 'Closed'
          ).length;

          return (
            <div
              key={agent.id}
              className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={agent.avatarUrl}
                    alt={agent.name}
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-xl object-cover shrink-0 border border-neutral-200 dark:border-neutral-700"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white truncate">
                      {agent.name}
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {agent.roleTitle} · {agent.accessRole}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {agent.email}
                    </p>
                  </div>
                </div>

                <select
                  value={agent.availability}
                  onChange={(e) =>
                    onUpdateAvailability(agent.id, e.target.value as AgentAvailability)
                  }
                  aria-label={`Availability for ${agent.name}`}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200"
                >
                  <option value="Available">Available</option>
                  <option value="Busy">Busy</option>
                  <option value="Away">Away</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>

              <div className="text-xs text-neutral-600 dark:text-neutral-400">
                Specialties: {agent.specialties.join(' · ')}
              </div>

              <div className="grid grid-cols-3 pt-4 border-t border-neutral-200 dark:border-neutral-800 text-center">
                <div>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Active Queue</p>
                  <p className="font-mono text-base font-semibold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                    {activeAssigned}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Resolved</p>
                  <p className="font-mono text-base font-semibold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                    {agent.resolvedCount}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Avg Resolution
                  </p>
                  <p className="font-mono text-base font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                    {agent.avgResolutionHours}h · {agent.csatScore.toFixed(1)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
                Add Support Agent
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-6 space-y-3.5">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Agent Full Name"
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="agent@supportpro.io"
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
              />
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Role Title"
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={accessRole}
                  onChange={(e) => setAccessRole(e.target.value as 'Admin' | 'Agent')}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                >
                  <option value="Agent">Agent</option>
                  <option value="Admin">Admin</option>
                </select>
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value as TicketCategory)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                >
                  {TICKET_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
                >
                  Add Agent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
