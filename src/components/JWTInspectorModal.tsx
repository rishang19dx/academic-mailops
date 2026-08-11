import React, { useState } from 'react';
import { X, Key, Shield, CheckCircle, XCircle, Copy, Lock, Database, Globe, UserCheck } from 'lucide-react';
import { AuthState, ScopePermission } from '../types';

interface JWTInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  authState: AuthState;
}

export const JWTInspectorModal: React.FC<JWTInspectorModalProps> = ({ isOpen, onClose, authState }) => {
  const [copied, setCopied] = useState<string | null>(null);

  if (!isOpen) return null;

  const { user, tenant, accessToken, idToken } = authState;

  const allPossibleScopes: { scope: ScopePermission; label: string; desc: string }[] = [
    { scope: 'email:read', label: 'email:read', desc: 'Read tenant inbox messages' },
    { scope: 'email:write', label: 'email:write', desc: 'Ingest or create new email items' },
    { scope: 'email:approve', label: 'email:approve', desc: 'Approve AI generated email drafts' },
    { scope: 'email:reject', label: 'email:reject', desc: 'Reject drafts with operator notes' },
    { scope: 'email:escalate', label: 'email:escalate', desc: 'Escalate email to senior VP / Legal' },
    { scope: 'knowledge:read', label: 'knowledge:read', desc: 'Read RAG knowledge base context' },
    { scope: 'knowledge:write', label: 'knowledge:write', desc: 'Add or edit knowledge articles' },
    { scope: 'admin:audit', label: 'admin:audit', desc: 'Access multi-tenant security audit logs' },
    { scope: 'tenant:manage', label: 'tenant:manage', desc: 'Manage organization configuration' },
  ];

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full shadow-2xl text-slate-200 overflow-hidden my-8">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">OIDC Auth & JWT Session Inspector</h2>
              <p className="text-xs text-slate-400">Live inspection of claims, stateless tokens, and RBAC scope permissions</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Identity & Claims Overview Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="text-xs text-slate-500 font-mono mb-1 flex items-center space-x-1">
                <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>AUTHENTICATED USER</span>
              </div>
              <div className="text-sm font-semibold text-slate-100 truncate">{user?.name}</div>
              <div className="text-xs font-mono text-indigo-400 truncate">{user?.email}</div>
              <div className="mt-2 inline-block px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-xs font-bold">
                ROLE: {user?.role}
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="text-xs text-slate-500 font-mono mb-1 flex items-center space-x-1">
                <Database className="w-3.5 h-3.5 text-cyan-400" />
                <span>MULTI-TENANT CONTEXT</span>
              </div>
              <div className="text-sm font-semibold text-slate-100 truncate">{tenant?.name}</div>
              <div className="text-xs font-mono text-cyan-400">ID: {tenant?.id}</div>
              <div className="mt-2 text-[11px] text-slate-400">
                Data Isolation: <span className="text-emerald-400 font-semibold">Strict Query Enforcement</span>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="text-xs text-slate-500 font-mono mb-1 flex items-center space-x-1">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>STATELESS TOKEN STATUS</span>
              </div>
              <div className="text-sm font-semibold text-emerald-400 flex items-center space-x-1">
                <CheckCircle className="w-4 h-4" />
                <span>Signature Valid</span>
              </div>
              <div className="text-xs font-mono text-slate-400">Algorithm: RS256 / HMAC-256</div>
              <div className="mt-2 text-[11px] text-slate-400">
                Expires in: <span className="text-slate-200 font-mono font-semibold">14m 42s</span>
              </div>
            </div>
          </div>

          {/* RBAC Scope Permissions Matrix */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Granular Scope Permissions Matrix ({user?.scopes.length} Granted)
                </h3>
              </div>
              <span className="text-[11px] text-slate-500">
                Switch role in header to test denied scopes
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {allPossibleScopes.map((item) => {
                const isGranted = user?.scopes.includes(item.scope);
                return (
                  <div
                    key={item.scope}
                    className={`p-2.5 rounded-lg border text-xs flex items-start space-x-2.5 transition-all ${
                      isGranted
                        ? 'bg-emerald-500/5 border-emerald-500/30 text-slate-200'
                        : 'bg-slate-900/40 border-slate-800 text-slate-500 opacity-60'
                    }`}
                  >
                    {isGranted ? (
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-mono font-bold text-[11px] flex items-center space-x-1">
                        <span>{item.label}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Raw JWT Access Token */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Key className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-mono font-bold text-amber-300">Bearer Access Token (JWT String)</h3>
              </div>
              <button
                onClick={() => handleCopy(accessToken || '', 'accessToken')}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 font-mono"
              >
                <Copy className="w-3 h-3" />
                <span>{copied === 'accessToken' ? 'Copied!' : 'Copy Token'}</span>
              </button>
            </div>
            <div className="bg-slate-900 border border-slate-800/80 p-3 rounded-lg font-mono text-[11px] text-slate-300 break-all select-all leading-relaxed max-h-24 overflow-y-auto">
              {accessToken}
            </div>
          </div>

          {/* Decoded JWT Claims Payload */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-mono font-bold text-cyan-300">Decoded Claims Payload (JSON)</h3>
              </div>
            </div>
            <pre className="bg-slate-900 border border-slate-800/80 p-3 rounded-lg font-mono text-[11px] text-emerald-400 overflow-x-auto">
{JSON.stringify(
  {
    sub: user?.id,
    email: user?.email,
    name: user?.name,
    tenantId: tenant?.id,
    role: user?.role,
    scopes: user?.scopes,
    iss: 'https://inbox-agent.auth.service',
    aud: 'https://api.inbox-agent.service',
    iat: Math.floor(Date.now() / 1000) - 180,
    exp: Math.floor(Date.now() / 1000) + 720,
  },
  null,
  2
)}
            </pre>
          </div>

          {/* OIDC ID Token View */}
          {idToken && (
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-xs font-mono font-bold text-indigo-300">OpenID Connect (OIDC) ID Token</h3>
                </div>
                <button
                  onClick={() => handleCopy(idToken, 'idToken')}
                  className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 font-mono"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copied === 'idToken' ? 'Copied!' : 'Copy OIDC Token'}</span>
                </button>
              </div>
              <div className="bg-slate-900 border border-slate-800/80 p-3 rounded-lg font-mono text-[11px] text-slate-400 break-all select-all leading-relaxed max-h-20 overflow-y-auto">
                {idToken}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/90 flex justify-end">
          <button
            onClick={onClose}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg text-xs font-semibold"
          >
            Done Inspecting
          </button>
        </div>

      </div>
    </div>
  );
};
