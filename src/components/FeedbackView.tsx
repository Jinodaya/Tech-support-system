import React, { useState } from 'react';
import { Plus, Star, X } from 'lucide-react';
import { FeedbackEntry, Ticket, UserAccount } from '../types/support';

interface FeedbackViewProps {
  feedback: FeedbackEntry[];
  tickets: Ticket[];
  currentUser: UserAccount;
  onSubmitFeedback: (payload: {
    ticketId: string;
    rating: 1 | 2 | 3 | 4 | 5;
    npsScore: number;
    comment: string;
  }) => void;
}

export const FeedbackView: React.FC<FeedbackViewProps> = ({
  feedback,
  tickets,
  currentUser,
  onSubmitFeedback,
}) => {
  const [ratingFilter, setRatingFilter] = useState<'All' | 5 | 4 | 3 | 2 | 1>('All');
  const [showSurveyModal, setShowSurveyModal] = useState(false);

  const [selectedTicketId, setSelectedTicketId] = useState(tickets[0]?.id ?? '');
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [npsScore, setNpsScore] = useState(9);
  const [comment, setComment] = useState('');

  const avgRating =
    feedback.length > 0
      ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(2)
      : '0.00';

  const avgNps =
    feedback.length > 0
      ? (feedback.reduce((sum, f) => sum + f.npsScore, 0) / feedback.length).toFixed(1)
      : '0.0';

  const positiveShare =
    feedback.length > 0
      ? Math.round((feedback.filter((f) => f.rating >= 4).length / feedback.length) * 100)
      : 100;

  const filtered = feedback.filter((f) =>
    ratingFilter === 'All' ? true : f.rating === ratingFilter
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !comment.trim()) return;
    onSubmitFeedback({
      ticketId: selectedTicketId,
      rating,
      npsScore,
      comment: comment.trim(),
    });
    setComment('');
    setShowSurveyModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
            Customer Satisfaction & Surveys
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Post-resolution CSAT ratings, Net Promoter scores, and customer comments
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSurveyModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium whitespace-nowrap self-start"
        >
          <Plus className="h-4 w-4" />
          Submit Survey Response
        </button>
      </div>

      {/* CSAT Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-neutral-200 dark:divide-neutral-800 overflow-hidden">
        <div className="p-5">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Average CSAT Score</p>
          <p className="font-display text-2xl font-bold text-neutral-900 dark:text-white tabular-nums mt-1.5">
            {avgRating} / 5.0
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Positive Ratings (4-5 ★)</p>
          <p className="font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1.5">
            {positiveShare}%
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Average NPS Score</p>
          <p className="font-display text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums mt-1.5">
            {avgNps} / 10
          </p>
        </div>
      </div>

      {/* Rating Filter */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg overflow-x-auto w-fit">
        {(['All', 5, 4, 3, 2, 1] as const).map((r) => (
          <button
            key={String(r)}
            type="button"
            onClick={() => setRatingFilter(r)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              ratingFilter === r
                ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            {r === 'All' ? 'All Ratings' : `${r} Stars`}
          </button>
        ))}
      </div>

      {/* Survey Feed */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-10 text-center text-sm text-neutral-500">
            No survey entries match this star rating filter.
          </div>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= entry.rating
                            ? 'fill-red-600 text-red-600'
                            : 'text-neutral-300 dark:text-neutral-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-xs font-semibold text-neutral-700 dark:text-neutral-300 tabular-nums">
                    NPS {entry.npsScore}/10
                  </span>
                </div>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                  {entry.submittedAt}
                </span>
              </div>

              <p className="text-sm text-neutral-800 dark:text-neutral-200">{entry.comment}</p>

              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {entry.customerName} · Ticket {entry.ticketId} ({entry.ticketSubject}) · Handled by{' '}
                {entry.agentName}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Survey Submission Modal */}
      {showSurveyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
                  Customer Satisfaction Survey
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Submitting as {currentUser.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSurveyModal(false)}
                className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Related Support Ticket
                </label>
                <select
                  value={selectedTicketId}
                  onChange={(e) => setSelectedTicketId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                >
                  {tickets.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id} — {t.subject.slice(0, 46)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Overall Star Rating
                </label>
                <div className="flex items-center gap-2">
                  {([1, 2, 3, 4, 5] as const).map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1.5 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= rating
                            ? 'fill-red-600 text-red-600'
                            : 'text-neutral-300 dark:text-neutral-700'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Likelihood to Recommend (NPS: {npsScore}/10)
                </label>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={npsScore}
                  onChange={(e) => setNpsScore(Number(e.target.value))}
                  className="w-full accent-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Feedback Comment
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how well the support team resolved your request..."
                  required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSurveyModal(false)}
                  className="px-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
                >
                  Submit Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
