import { useState, useMemo } from 'react';
import { Search, Sparkles, ArrowRight, MessageSquare, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@utils/cn';
import ConversationCard from './ConversationCard';
import ConversationSkeleton from './ConversationSkeleton';
import ErrorBanner from '@components/common/ErrorBanner';

export default function ConversationList({
  conversations,
  activeId,
  isLoading,
  error,
  onRetry,
  onSelect,
}) {
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'unread'

  const filtered = useMemo(() => {
    let list = conversations;
    if (filterTab === 'unread') {
      list = list.filter((c) => (c.unreadCount || 0) > 0);
    }
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter(
      (c) =>
        c.participant?.name?.toLowerCase().includes(q) ||
        c.participant?.fullName?.toLowerCase().includes(q) ||
        c.lastMessage?.text?.toLowerCase().includes(q)
    );
  }, [conversations, search, filterTab]);

  return (
    <div className="flex flex-col h-full bg-card/20">
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-border shrink-0 bg-background/50">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-text">Messages</h2>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold">
            {conversations.length}
          </span>
        </div>

        <div className="flex items-center gap-1 text-[11px] text-text-muted font-medium">
          <span className="w-2 h-2 rounded-full bg-success" />
          <span>Active</span>
        </div>
      </div>

      {/* Search & Tabs */}
      <div className="p-3 border-b border-border shrink-0 space-y-2 bg-background/30">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages or names…"
            aria-label="Search conversations"
            className={cn(
              'w-full bg-background border border-border rounded-lg',
              'pl-8 pr-3 py-1.5 text-xs text-text placeholder:text-text-muted',
              'transition-colors duration-200',
              'focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary'
            )}
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={cn(
              'flex-1 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer text-center',
              filterTab === 'all'
                ? 'bg-background text-text shadow-2xs font-semibold'
                : 'text-text-muted hover:text-text'
            )}
          >
            All ({conversations.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('unread')}
            className={cn(
              'flex-1 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer text-center',
              filterTab === 'unread'
                ? 'bg-background text-text shadow-2xs font-semibold'
                : 'text-text-muted hover:text-text'
            )}
          >
            Unread
          </button>
        </div>
      </div>

      {/* Conversation List Items */}
      <div className="flex-1 overflow-y-auto divide-y divide-border/40">
        {error && (
          <div className="p-3">
            <ErrorBanner message={error} onDismiss={onRetry} />
          </div>
        )}

        {isLoading ? (
          <ConversationSkeleton count={4} />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-10 px-4 text-center">
            <MessageSquare className="w-8 h-8 text-text-muted/60" />
            <p className="text-xs text-text-muted">
              {search
                ? 'No conversations match your search.'
                : 'No unread conversations right now.'}
            </p>
          </div>
        ) : (
          filtered.map((conversation) => (
            <ConversationCard
              key={conversation._id}
              conversation={conversation}
              isActive={conversation._id === activeId}
              onClick={() => onSelect(conversation)}
            />
          ))
        )}

        {/* Sidebar Footer Prompt when conversations are few */}
        {!isLoading && conversations.length < 5 && (
          <div className="p-3 m-3 bg-card border border-border rounded-xl text-left shadow-2xs">
            <div className="flex items-center gap-1.5 mb-1 text-primary">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-xs font-semibold text-text">Discover More Matches</span>
            </div>
            <p className="text-[11px] text-text-muted leading-relaxed mb-2">
              Looking for another flatmate? Connect with verified students based on daily habits.
            </p>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
            >
              <span>Explore Dashboard</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
