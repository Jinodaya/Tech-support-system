import React, { useState } from 'react';
import { BookOpen, Plus, Search, ThumbsDown, ThumbsUp, Trash2, X } from 'lucide-react';
import { TICKET_CATEGORIES } from '../data/seedData';
import { KnowledgeArticle, TicketCategory, UserAccount } from '../types/support';

interface KnowledgeBaseViewProps {
  articles: KnowledgeArticle[];
  currentUser: UserAccount;
  onAddArticle: (article: Omit<KnowledgeArticle, 'id' | 'views' | 'helpfulCount' | 'notHelpfulCount' | 'updatedAt'>) => void;
  onDeleteArticle: (id: string) => void;
  onVoteHelpful: (id: string, helpful: boolean) => void;
}

export const KnowledgeBaseView: React.FC<KnowledgeBaseViewProps> = ({
  articles,
  currentUser,
  onAddArticle,
  onDeleteArticle,
  onVoteHelpful,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | TicketCategory>('All');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TicketCategory>('Software Issue');
  const [newSummary, setNewSummary] = useState('');
  const [newStepsText, setNewStepsText] = useState('');

  const filtered = articles.filter((a) => {
    if (category !== 'All' && a.category !== category) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeArticle = articles.find((a) => a.id === selectedArticleId) ?? null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;
    const steps = newStepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    onAddArticle({
      title: newTitle.trim(),
      category: newCategory,
      summary: newSummary.trim(),
      steps: steps.length > 0 ? steps : ['Verify system status and contact support if issue persists.'],
      author: currentUser.name,
    });
    setNewTitle('');
    setNewSummary('');
    setNewStepsText('');
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-lg">
          <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search troubleshooting guides, FAQs, or error symptoms..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentUser.role !== 'Customer' && (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors"
            >
              <Plus className="h-4 w-4" />
              Publish Article
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg overflow-x-auto">
        {(['All', ...TICKET_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              category === cat
                ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-12 text-center">
          <BookOpen className="h-8 w-8 text-neutral-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-neutral-900 dark:text-white">
            No knowledge base articles match your search
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((article) => (
            <article
              key={article.id}
              onClick={() => setSelectedArticleId(article.id)}
              className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 hover:border-red-300 dark:hover:border-red-800 transition-colors cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {article.category} · {article.id}
                </p>
                <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-white mt-1.5 leading-snug">
                  {article.title}
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2 line-clamp-3">
                  {article.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                <span>
                  {article.steps.length} steps · {article.views} views
                </span>
                <span>{article.helpfulCount} helpful</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Article Reader Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[88vh] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {activeArticle.category} · Updated {activeArticle.updatedAt}
                </p>
                <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white mt-1">
                  {activeArticle.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticleId(null)}
                aria-label="Close article"
                className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {activeArticle.summary}
              </p>

              <div className="space-y-3">
                <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-white">
                  Resolution Procedure
                </h3>
                <ol className="space-y-2.5">
                  {activeArticle.steps.map((step, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-sm text-neutral-800 dark:text-neutral-200"
                    >
                      <span className="font-mono text-xs font-semibold text-red-600 dark:text-red-400 tabular-nums mt-0.5">
                        0{index + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3 bg-neutral-50 dark:bg-neutral-950">
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-600 dark:text-neutral-400">
                  Was this guide helpful?
                </span>
                <button
                  type="button"
                  onClick={() => onVoteHelpful(activeArticle.id, true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-white dark:hover:bg-neutral-900 tabular-nums"
                >
                  <ThumbsUp className="h-3.5 w-3.5 text-emerald-600" />
                  Yes ({activeArticle.helpfulCount})
                </button>
                <button
                  type="button"
                  onClick={() => onVoteHelpful(activeArticle.id, false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-white dark:hover:bg-neutral-900 tabular-nums"
                >
                  <ThumbsDown className="h-3.5 w-3.5 text-neutral-500" />
                  No ({activeArticle.notHelpfulCount})
                </button>
              </div>

              {currentUser.role !== 'Customer' && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteArticle(activeArticle.id);
                    setSelectedArticleId(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Article
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Article Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
                Publish Knowledge Article
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Article Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="How to reset SSO device certificates..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as TicketCategory)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                >
                  {TICKET_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Summary
                </label>
                <textarea
                  rows={2}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Short description of when to use this guide..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Step-by-Step Instructions (one step per line)
                </label>
                <textarea
                  rows={4}
                  value={newStepsText}
                  onChange={(e) => setNewStepsText(e.target.value)}
                  placeholder={'Step 1: Open Network Settings\nStep 2: Clear DNS cache\nStep 3: Reconnect tunnel'}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
                >
                  Publish Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
