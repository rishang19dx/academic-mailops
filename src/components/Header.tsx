import React from 'react';
import { Mail, Shield, Key, FileText, PlusCircle, RefreshCw, Layers, CheckCircle2, AlertTriangle, UserCheck, LogIn, Check } from 'lucide-react';
import { AuthState, Role } from '../types';

interface HeaderProps {
  authState: AuthState;
  onOpenJWTModal: () => void;
  onOpenTechSpecModal: () => void;
  onOpenIngestModal: () => void;
  onSwitchRole: (newRole: Role) => void;
  activeTab: 'inbox' | 'knowledge' | 'audit';
  setActiveTab: (tab: 'inbox' | 'knowledge' | 'audit') => void;
  googleUserEmail?: string | null;
  isGoogleConnected: boolean;
  onConnectGoogle: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  authState,
  onOpenJWTModal,
  onOpenTechSpecModal,
  onOpenIngestModal,
  onSwitchRole,
  activeTab,
  setActiveTab,
  googleUserEmail,
  isGoogleConnected,
  onConnectGoogle,
}) => {
  const { user, tenant } = authState;

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-500 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                <Mail className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-bold text-lg text-slate-100 tracking-tight">Inbox Agent</h1>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  AI Triage
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                OIDC OAuth2 • JWT • RBAC • Multi-Tenant • RAG
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-800/80 p-1 rounded-lg border border-slate-700/60">
            <button
              onClick={() => setActiveTab('inbox')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center space-x-1.5 ${
                activeTab === 'inbox'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Triage Queue</span>
            </button>
            <button
              onClick={() => setActiveTab('knowledge')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center space-x-1.5 ${
                activeTab === 'knowledge'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Knowledge Base (RAG)</span>
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center space-x-1.5 ${
                activeTab === 'audit'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Security & Audit Logs</span>
            </button>
          </nav>

          {/* Action Tools & Role Switcher */}
          <div className="flex items-center space-x-2">
            
            {/* Connect Google / Gmail OAuth Button */}
            <button
              onClick={onConnectGoogle}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 border shadow-sm transition-all active:scale-95 ${
                isGoogleConnected
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/20'
                  : 'bg-red-500/10 text-red-300 border-red-500/30 hover:bg-red-500/20'
              }`}
              title={isGoogleConnected ? `Connected to Gmail as ${googleUserEmail}` : 'Connect Google Workspace & Gmail API'}
            >
              {isGoogleConnected ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden xl:inline text-emerald-300">Gmail Connected</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-red-400" />
                  <span>Connect Gmail API</span>
                </>
              )}
            </button>

            {/* New Email Ingest Trigger */}
            <button
              onClick={onOpenIngestModal}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition-all active:scale-95"
              title="Test with your email address or custom scenario"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Ingest Email</span>
            </button>

            {/* Technical Specs Modal */}
            <button
              onClick={onOpenTechSpecModal}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-all"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Technical Spec</span>
            </button>

            {/* JWT & OAuth Claims Inspector Button */}
            <button
              onClick={onOpenJWTModal}
              className="bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center space-x-1.5 transition-all"
              title="View OIDC Token & JWT Claims"
            >
              <Key className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">JWT & Auth Claims</span>
            </button>

            {/* Role Switcher Pill */}
            {user && (
              <div className="relative group">
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-1 flex items-center space-x-1.5 text-xs">
                  <div className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[11px] font-semibold text-amber-400 flex items-center space-x-1">
                    <UserCheck className="w-3 h-3" />
                    <span>{user.role}</span>
                  </div>
                  <select
                    value={user.role}
                    onChange={(e) => onSwitchRole(e.target.value as Role)}
                    className="bg-transparent text-slate-300 text-xs font-medium focus:outline-none cursor-pointer pr-1"
                    title="Switch Role to test RBAC granular permissions"
                  >
                    <option value="ADMIN" className="bg-slate-900 text-slate-100">
                      ADMIN (Full Scopes)
                    </option>
                    <option value="OPERATOR" className="bg-slate-900 text-slate-100">
                      OPERATOR (Triage & Approve)
                    </option>
                    <option value="VIEWER" className="bg-slate-900 text-slate-100">
                      VIEWER (Read Only)
                    </option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('inbox')}
            className={`px-3 py-1 rounded ${activeTab === 'inbox' ? 'text-indigo-400 font-bold' : 'text-slate-400'}`}
          >
            Triage
          </button>
          <button
            onClick={() => setActiveTab('knowledge')}
            className={`px-3 py-1 rounded ${activeTab === 'knowledge' ? 'text-indigo-400 font-bold' : 'text-slate-400'}`}
          >
            Knowledge (RAG)
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1 rounded ${activeTab === 'audit' ? 'text-indigo-400 font-bold' : 'text-slate-400'}`}
          >
            Audit Logs
          </button>
        </div>

        {/* Active Session & Tenant Info Sub-Bar */}
        <div className="py-1.5 px-1 flex flex-wrap items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/80">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-mono text-emerald-400 font-semibold">{tenant?.name}</span>
              <span className="text-slate-500">({tenant?.id})</span>
            </span>
            <span className="text-slate-600">|</span>
            <span className="truncate max-w-[200px] text-slate-300 font-mono">
              User: <span className="text-indigo-300">{user?.email}</span>
            </span>
          </div>

          <div className="flex items-center space-x-2 font-mono text-[10px]">
            <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 border border-slate-700/60">
              Auth: OIDC + JWT Bearer
            </span>
            <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 border border-slate-700/60">
              Isolation: Tenant ID Context
            </span>
          </div>
        </div>

      </div>
    </header>
  );
};
