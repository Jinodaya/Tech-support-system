import React, { useEffect, useRef, useState } from 'react';
import { MessageSquarePlus, Search, Send, Ticket as TicketIcon } from 'lucide-react';
import { ChatConversation, UserAccount } from '../types/support';

interface LiveChatViewProps {
  conversations: ChatConversation[];
  currentUser: UserAccount;
  onSendMessage: (conversationId: string, text: string, sender: 'agent' | 'customer') => void;
  onSelectConversation: (conversationId: string) => void;
  onSimulateIncomingChat: () => void;
  onConvertChatToTicket: (conversation: ChatConversation) => void;
  onOpenLinkedTicket: (ticketId: string) => void;
}

const CANNED_RESPONSES = [
  'Thank you for reaching out. Let me check your account diagnostics right away.',
  'Could you confirm if restarting the client after the update resolved the issue?',
  'I have escalated this to our Tier 2 network team and linked your ticket.',
];

export const LiveChatView: React.FC<LiveChatViewProps> = ({
  conversations,
  currentUser,
  onSendMessage,
  onSelectConversation,
  onSimulateIncomingChat,
  onConvertChatToTicket,
  onOpenLinkedTicket,
}) => {
  const [selectedId, setSelectedId] = useState<string>(conversations[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const visibleConversations =
    currentUser.role === 'Customer' && currentUser.linkedCustomerId
      ? conversations.filter((c) => c.customerId === currentUser.linkedCustomerId)
      : conversations;

  const filtered = visibleConversations.filter(
    (c) =>
      c.customerName.toLowerCase().includes(search.toLowerCase()) ||
      c.customerCompany.toLowerCase().includes(search.toLowerCase())
  );

  const activeChat =
    visibleConversations.find((c) => c.id === selectedId) ?? visibleConversations[0] ?? null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages.length]);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    onSelectConversation(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !draft.trim()) return;
    const text = draft.trim();
    const senderType: 'agent' | 'customer' = currentUser.role === 'Customer' ? 'customer' : 'agent';
    onSendMessage(activeChat.id, text, senderType);
    setDraft('');

    // Simulate realistic real-time reply from the other side
    setIsTyping(true);
    window.setTimeout(() => {
      setIsTyping(false);
      if (senderType === 'agent') {
        onSendMessage(
          activeChat.id,
          'Thanks! I just verified on my end and see the status updating now. Appreciate the quick response.',
          'customer'
        );
      } else {
        onSendMessage(
          activeChat.id,
          'Got it — I am reviewing your diagnostic log now and will update your ticket within a few minutes.',
          'agent'
        );
      }
    }, 1100);
  };

  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px] lg:h-[calc(100vh-8.5rem)]">
      {/* Conversations List */}
      <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-neutral-800 flex flex-col">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-white">
              Active Conversations
            </h2>
            <button
              type="button"
              onClick={onSimulateIncomingChat}
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400 whitespace-nowrap"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              Simulate Chat
            </button>
          </div>
          <div className="relative">
            <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter conversations..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-neutral-200 dark:divide-neutral-800">
          {filtered.map((conv) => {
            const isActive = activeChat?.id === conv.id;
            const lastMsg = conv.messages[conv.messages.length - 1];
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => handleSelect(conv.id)}
                className={`w-full p-4 text-left transition-colors ${
                  isActive
                    ? 'bg-red-50/70 dark:bg-red-950/40'
                    : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                    {conv.customerName}
                  </span>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums shrink-0">
                    {conv.lastActivity}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                  {conv.customerCompany} · {conv.channel}
                </p>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <p className="text-xs text-neutral-600 dark:text-neutral-300 truncate">
                    {lastMsg?.text ?? 'Conversation started'}
                  </p>
                  {conv.unreadCount > 0 && (
                    <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums shrink-0">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Chat Thread */}
      <div className="lg:col-span-8 flex flex-col min-h-[420px]">
        {activeChat ? (
          <>
            <div className="px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-white">
                  {activeChat.customerName}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {activeChat.customerCompany} · {activeChat.status}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {activeChat.linkedTicketId ? (
                  <button
                    type="button"
                    onClick={() => onOpenLinkedTicket(activeChat.linkedTicketId!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                  >
                    <TicketIcon className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                    View {activeChat.linkedTicketId}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onConvertChatToTicket(activeChat)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 text-xs font-medium"
                  >
                    <TicketIcon className="h-3.5 w-3.5" />
                    Convert to Ticket
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-neutral-50/50 dark:bg-neutral-950/40">
              {activeChat.messages.map((msg) => {
                const isSelf =
                  currentUser.role === 'Customer'
                    ? msg.sender === 'customer'
                    : msg.sender === 'agent';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[78%] rounded-xl px-4 py-2.5 text-sm ${
                        isSelf
                          ? 'bg-red-600 text-white'
                          : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100'
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 tabular-nums">
                      {msg.senderName} · {msg.timestamp}
                    </span>
                  </div>
                );
              })}

              {isTyping && (
                <div className="text-xs text-neutral-500 dark:text-neutral-400 italic">
                  {currentUser.role === 'Customer'
                    ? 'Support agent is typing...'
                    : `${activeChat.customerName} is typing...`}
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {currentUser.role !== 'Customer' && (
              <div className="px-4 py-2 border-t border-neutral-200 dark:border-neutral-800 flex items-center gap-2 overflow-x-auto bg-white dark:bg-neutral-900">
                {CANNED_RESPONSES.map((resp, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setDraft(resp)}
                    className="px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-600 dark:text-neutral-300 hover:border-red-600 hover:text-red-600 dark:hover:text-red-400 whitespace-nowrap shrink-0 transition-colors"
                  >
                    Quick reply {i + 1}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center gap-2 bg-white dark:bg-neutral-900"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors shrink-0"
              >
                <Send className="h-4 w-4" />
                <span>Send</span>
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 text-sm text-neutral-500">
            Select a conversation to begin chatting.
          </div>
        )}
      </div>
    </div>
  );
};
