import React, { useState } from 'react';
import { Building2, Mail, MapPin, Phone, Plus, Search, X } from 'lucide-react';
import { Customer, Ticket } from '../types/support';
import { formatRelativeTime } from '../utils/helpers';

interface CustomerManagementViewProps {
  customers: Customer[];
  tickets: Ticket[];
  onAddCustomer: (customer: Omit<Customer, 'id' | 'joinedAt' | 'satisfactionAvg'>) => void;
  onOpenTicket: (ticketId: string) => void;
}

export const CustomerManagementView: React.FC<CustomerManagementViewProps> = ({
  customers,
  tickets,
  onAddCustomer,
  onOpenTicket,
}) => {
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<'All' | Customer['plan']>('All');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [plan, setPlan] = useState<Customer['plan']>('Business');
  const [location, setLocation] = useState('');

  const filtered = customers.filter((c) => {
    if (planFilter !== 'All' && c.plan !== planFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeCustomer = customers.find((c) => c.id === selectedCustomerId) ?? null;
  const customerTickets = activeCustomer
    ? tickets.filter((t) => t.customerId === activeCustomer.id)
    : [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !company.trim()) return;
    onAddCustomer({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || '+91 98000 00000',
      company: company.trim(),
      plan,
      location: location.trim() || 'Remote',
    });
    setName('');
    setEmail('');
    setPhone('');
    setCompany('');
    setLocation('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, company, or email..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value as 'All' | Customer['plan'])}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-200"
          >
            <option value="All">All Plans</option>
            <option value="Enterprise">Enterprise</option>
            <option value="Business">Business</option>
            <option value="Starter">Starter</option>
          </select>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Organization</th>
                <th className="py-3 px-4">Plan</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4 text-right">Tickets</th>
                <th className="py-3 px-4 text-right">CSAT Avg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 text-sm">
              {filtered.map((customer) => {
                const ticketCount = tickets.filter((t) => t.customerId === customer.id).length;
                return (
                  <tr
                    key={customer.id}
                    onClick={() => setSelectedCustomerId(customer.id)}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-neutral-900 dark:text-white">{customer.name}</p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        {customer.email}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-neutral-700 dark:text-neutral-300">
                      {customer.company}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      {customer.plan}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-neutral-500 dark:text-neutral-400">
                      {customer.location}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs font-semibold text-neutral-900 dark:text-white tabular-nums">
                      {ticketCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {customer.satisfactionAvg.toFixed(1)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Drawer */}
      {activeCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-neutral-950/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-neutral-900 h-full border-l border-neutral-200 dark:border-neutral-800 flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <div>
                <p className="font-mono text-xs text-red-600 dark:text-red-400">
                  {activeCustomer.id} · {activeCustomer.plan}
                </p>
                <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
                  {activeCustomer.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="space-y-2.5 text-sm text-neutral-700 dark:text-neutral-300">
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-4 w-4 text-neutral-400 shrink-0" />
                  <span>{activeCustomer.company}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-neutral-400 shrink-0" />
                  <span>{activeCustomer.email}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-neutral-400 shrink-0" />
                  <span className="font-mono text-xs tabular-nums">{activeCustomer.phone}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-neutral-400 shrink-0" />
                  <span>
                    {activeCustomer.location} · Client since {activeCustomer.joinedAt}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
                <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-white">
                  Support Ticket History ({customerTickets.length})
                </h3>
                {customerTickets.length === 0 ? (
                  <p className="text-xs text-neutral-500">No tickets logged for this customer yet.</p>
                ) : (
                  <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
                    {customerTickets.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setSelectedCustomerId(null);
                          onOpenTicket(t.id);
                        }}
                        className="w-full p-3.5 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors"
                      >
                        <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                          <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200">
                            {t.id} · {t.status}
                          </span>
                          <span className="tabular-nums">{formatRelativeTime(t.updatedAt)}</span>
                        </div>
                        <p className="text-sm font-medium text-neutral-900 dark:text-white mt-1">
                          {t.subject}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
                Add Customer Profile
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-3.5">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Work Email"
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
              />
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Organization / Company"
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                />
                <select
                  value={plan}
                  onChange={(e) => setPlan(e.target.value as Customer['plan'])}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                >
                  <option value="Enterprise">Enterprise</option>
                  <option value="Business">Business</option>
                  <option value="Starter">Starter</option>
                </select>
              </div>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, Country (e.g., Chennai, India)"
                className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
              />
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
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
