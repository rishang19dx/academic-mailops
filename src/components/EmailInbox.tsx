import React, { useState } from 'react';
import { Search, Filter, AlertTriangle, Clock, CheckCircle2, XCircle, ArrowUpRight, Sparkles, Inbox, RefreshCw, Mail } from 'lucide-react';
import { EmailItem, EmailStatus, EmailCategory } from '../types';

interface EmailInboxProps {
  emails: EmailItem[];
  selectedEmail: EmailItem | null;
  onSelectEmail: (email: EmailItem) => void;
  isLoading: boolean;
  onRefresh: () => void;
  isGoogleConnected?: boolean;
  onSyncGmail?: () => void;
  isSyncingGmail?: boolean;
}

export const EmailInbox: React.FC<EmailInboxProps> = ({
  emails,
  selectedEmail,
  onSelectEmail,
  isLoading,
  onRefresh,
  isGoogleConnected = false,
  onSyncGmail,
  isSyncingGmail = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const filteredEmails = emails.filter((email) => {
    const matchesSearch =
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.senderEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.body.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || email.status === statusFilter;
    const matchesCategory =
      categoryFilter === 'ALL' || email.classification?.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getUrgencyBadge = (urgency?: string) => {
    switch (urgency) {
      case 'Critical':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'High':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Medium':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const getStatusBadge = (status: EmailStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>Pending Review</span>
          </span>
        );
      case 'APPROVED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Approved</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center space-x-1">
            <XCircle className="w-3 h-3" />
            <span>Rejected</span>
          </span>
        );
      case 'ESCALATED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/30 flex items-center space-x-1">
            <ArrowUpRight className="w-3 h-3" />
            <span>Escalated</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-full overflow-hidden shadow-xl text-slate-200">
      
      {/* Search & Filter Bar */}
      <div className="p-3 border-b border-slate-800 space-y-2 bg-slate-900/90">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Inbox className="w-4 h-4 text-indigo-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Triage Inbox Queue ({filteredEmails.length})
            </h2>
          </div>
          <div className="flex items-center space-x-1">
            {onSyncGmail && (
              <button
                onClick={onSyncGmail}
                disabled={isSyncingGmail}
                className={`px-2 py-1 rounded text-[11px] font-semibold flex items-center space-x-1 border transition-all ${
                  isGoogleConnected
                    ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/30'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
                title="Sync recent messages from real Gmail Inbox via OAuth API"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncingGmail ? 'animate-spin text-rose-400' : ''}`} />
                <span>{isSyncingGmail ? 'Syncing Gmail...' : 'Sync Live Gmail'}</span>
              </button>
            )}
            <button
              onClick={onRefresh}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Refresh Inbox Queue"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by sender, subject, keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
          {/* Status Filter */}
          <div className="flex items-center space-x-1 overflow-x-auto py-0.5">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
                statusFilter === 'ALL'
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('PENDING')}
              className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
                statusFilter === 'PENDING'
                  ? 'bg-amber-600 text-white font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setStatusFilter('APPROVED')}
              className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
                statusFilter === 'APPROVED'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Approved
            </button>
            <button
              onClick={() => setStatusFilter('ESCALATED')}
              className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
                statusFilter === 'ESCALATED'
                  ? 'bg-purple-600 text-white font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Escalated
            </button>
          </div>

          {/* Category Dropdown */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded px-2 py-0.5 text-[10px] focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Categories</option>
            <option value="Billing">Billing</option>
            <option value="Technical">Technical</option>
            <option value="Support">Support</option>
            <option value="Sales">Sales</option>
            <option value="Spam">Spam</option>
          </select>
        </div>
      </div>

      {/* Email List Items */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
        {filteredEmails.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <Mail className="w-8 h-8 mx-auto text-slate-600" />
            <p className="text-xs text-slate-400 font-medium">No emails match your criteria.</p>
            <p className="text-[11px] text-slate-500">Ingest a sample email or adjust search filters.</p>
          </div>
        ) : (
          filteredEmails.map((email) => {
            const isSelected = selectedEmail?.id === email.id;
            return (
              <div
                key={email.id}
                onClick={() => onSelectEmail(email)}
                className={`p-3 cursor-pointer transition-all hover:bg-slate-800/50 ${
                  isSelected ? 'bg-indigo-950/40 border-l-4 border-indigo-500' : ''
                }`}
              >
                {/* Top Row: Sender & Timestamp */}
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2 truncate">
                    <span className="font-semibold text-xs text-slate-100 truncate">{email.senderName}</span>
                    <span className="text-[10px] font-mono text-slate-400 truncate">({email.senderEmail})</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 shrink-0">
                    {new Date(email.receivedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Subject Line */}
                <h3 className="font-medium text-xs text-slate-200 truncate mb-1">
                  {email.subject}
                </h3>

                {/* Body Snippet */}
                <p className="text-[11px] text-slate-400 line-clamp-1 mb-2">
                  {email.body.replace(/\n/g, ' ')}
                </p>

                {/* Bottom Row: AI Tags & Status */}
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <div className="flex items-center space-x-1.5">
                    {email.isGmailSynced && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-rose-500/10 text-rose-300 border border-rose-500/30 font-bold">
                        Gmail Live
                      </span>
                    )}
                    {email.classification && (
                      <>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800 border border-slate-700 text-slate-300">
                          {email.classification.category}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${getUrgencyBadge(
                            email.classification.urgency
                          )}`}
                        >
                          {email.classification.urgency}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {email.draft && (
                      <span className="text-[10px] font-mono text-emerald-400 flex items-center space-x-0.5" title="AI Draft Generated">
                        <Sparkles className="w-3 h-3" />
                        <span>{Math.round(email.draft.confidence * 100)}%</span>
                      </span>
                    )}
                    {getStatusBadge(email.status)}
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
