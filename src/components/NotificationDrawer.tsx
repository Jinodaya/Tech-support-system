import React from 'react';
import { CheckCheck, Mail, Trash2, X } from 'lucide-react';
import { EmailNotification } from '../types/support';

interface NotificationDrawerProps {
  isOpen: boolean;
  notifications: EmailNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkAllRead,
  onClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-neutral-950/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-neutral-900 h-full border-l border-neutral-200 dark:border-neutral-800 flex flex-col shadow-xl">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
              Simulated Email Dispatch Log
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Automated ticket alerts sent to customers and agents
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="px-5 py-2.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 font-medium text-neutral-700 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 font-medium text-neutral-500 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear log
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-neutral-200 dark:divide-neutral-800">
          {notifications.length === 0 ? (
            <div className="p-10 text-center">
              <Mail className="h-8 w-8 text-neutral-300 dark:text-neutral-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-neutral-900 dark:text-white">
                No email alerts queued
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Creating, assigning, escalating, or resolving tickets logs outgoing emails here.
              </p>
            </div>
          ) : (
            notifications.map((eml) => (
              <div
                key={eml.id}
                className={`p-4 space-y-1.5 ${
                  eml.read ? 'opacity-75' : 'bg-red-50/40 dark:bg-red-950/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-red-600 dark:text-red-400">
                    {eml.eventType}
                  </span>
                  <span className="text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {eml.sentAt}
                  </span>
                </div>
                <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                  {eml.subject}
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-300">{eml.preview}</p>
                <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                  To: {eml.recipient}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
