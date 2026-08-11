import React, { useState } from 'react';
import { Shield, ShieldAlert, Lock, CheckCircle2, XCircle, Search, Filter, Server, Terminal, RefreshCw } from 'lucide-react';
import { AuditLog, AuthState } from '../types';

interface AuditLogViewerProps {
  logs: AuditLog[];
  authState: AuthState;
  onRefresh: () => void;
  isLoading: boolean;
}

export const AuditLogViewer: React.FC<AuditLogViewerProps> = ({ logs, authState, onRefresh, isLoading }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { user } = authState;
  const hasAuditPermission = user?.scopes.includes('admin:audit');

  if (!hasAuditPermission) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl h-full flex flex-col items-center justify-center p-8 text-center text-slate-300">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mb-4 text-rose-400">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-slate-100">Access Restricted (HTTP 403 Forbidden)</h3>
        <p className="text-xs text-slate-400 max-w-md mt-1 leading-relaxed">
          Your active role <strong className="text-amber-400 font-mono">'{user?.role}'</strong> lacks the required{' '}
          <code className="text-rose-300 font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">admin:audit</code> scope permission to view multi-tenant audit logs.
        </p>
        <div className="mt-4 p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-slate-400">
          <span>Tip: Use the role switcher in the top right header bar to switch to <strong className="text-emerald-400">ADMIN</strong> role to unlock audit logs!</span>
        </div>
      </div>
    );
  }

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.actorEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.resource.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || log.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl h-full flex flex-col overflow-hidden shadow-xl text-slate-200">
      
      {/* Header Bar */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-slate-100">Multi-Tenant Security & Audit Trail</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable log of sensitive operations, OIDC token issuances, and RBAC authorization events
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
          <span>Refresh Trail</span>
        </button>
      </div>

      {/* Filter Controls */}
      <div className="p-3 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search action, actor email, resource..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-1 text-xs">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors ${
              statusFilter === 'ALL' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-800 text-slate-400'
            }`}
          >
            ALL
          </button>
          <button
            onClick={() => setStatusFilter('SUCCESS')}
            className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors ${
              statusFilter === 'SUCCESS' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-800 text-slate-400'
            }`}
          >
            SUCCESS
          </button>
          <button
            onClick={() => setStatusFilter('DENIED')}
            className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors ${
              statusFilter === 'DENIED' ? 'bg-rose-600 text-white font-bold' : 'bg-slate-800 text-slate-400'
            }`}
          >
            DENIED
          </button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="flex-1 overflow-x-auto overflow-y-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-950 text-slate-400 font-mono border-b border-slate-800 text-[11px] sticky top-0 z-10">
              <th className="p-3 border-r border-slate-800">TIMESTAMP</th>
              <th className="p-3 border-r border-slate-800">ACTION EVENT</th>
              <th className="p-3 border-r border-slate-800">ACTOR / ROLE</th>
              <th className="p-3 border-r border-slate-800">RESOURCE</th>
              <th className="p-3 border-r border-slate-800 text-center">STATUS</th>
              <th className="p-3">IP ADDRESS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 font-mono text-[11px]">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3 text-slate-400 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="p-3 text-indigo-300 font-bold whitespace-nowrap">
                  {log.action}
                </td>
                <td className="p-3 whitespace-nowrap">
                  <div className="text-slate-200 font-semibold">{log.actorEmail}</div>
                  <div className="text-[10px] text-amber-400">ROLE: {log.actorRole}</div>
                </td>
                <td className="p-3 text-slate-300 whitespace-nowrap">
                  {log.resource} ({log.resourceId})
                </td>
                <td className="p-3 text-center whitespace-nowrap">
                  {log.status === 'SUCCESS' ? (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>SUCCESS</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[10px] font-bold">
                      <XCircle className="w-3 h-3" />
                      <span>DENIED</span>
                    </span>
                  )}
                </td>
                <td className="p-3 text-slate-500 whitespace-nowrap">
                  {log.ipAddress}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};
