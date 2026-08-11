import React, { useState } from 'react';
import { X, ShieldCheck, Key, Database, FileText, Cpu, Lock, Layers, Server, ArrowRight, CheckCircle2 } from 'lucide-react';

interface TechnicalSpecModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TechnicalSpecModal: React.FC<TechnicalSpecModalProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState<'oidc' | 'jwt' | 'rbac' | 'tenant' | 'audit' | 'rag'>('oidc');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-5xl w-full shadow-2xl text-slate-200 overflow-hidden my-6">
        
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900 sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-500 to-cyan-500 rounded-xl text-white shadow-lg shadow-indigo-500/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Technical Architecture & Security Specification</h2>
              <p className="text-xs text-slate-400">Deep-dive blueprint for OpenID Connect, JWTs, RBAC, Multi-Tenancy, Audit Logs, and RAG</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body with Sidebar Navigation */}
        <div className="flex flex-col md:flex-row h-[75vh]">
          
          {/* Section Selector Sidebar */}
          <div className="w-full md:w-64 bg-slate-950 border-r border-slate-800/80 p-3 space-y-1 shrink-0 overflow-y-auto">
            <div className="text-[10px] font-mono font-bold text-slate-500 uppercase px-3 py-1">ARCHITECTURAL MODULES</div>
            
            <button
              onClick={() => setActiveSection('oidc')}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all ${
                activeSection === 'oidc'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-cyan-400" />
              <span>1. OIDC & OAuth 2.0 Auth</span>
            </button>

            <button
              onClick={() => setActiveSection('jwt')}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all ${
                activeSection === 'jwt'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <Key className="w-4 h-4 shrink-0 text-amber-400" />
              <span>2. JWT & Stateless Session</span>
            </button>

            <button
              onClick={() => setActiveSection('rbac')}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all ${
                activeSection === 'rbac'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <Lock className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>3. Granular RBAC Scopes</span>
            </button>

            <button
              onClick={() => setActiveSection('tenant')}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all ${
                activeSection === 'tenant'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <Database className="w-4 h-4 shrink-0 text-purple-400" />
              <span>4. Multi-Tenant Isolation</span>
            </button>

            <button
              onClick={() => setActiveSection('audit')}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all ${
                activeSection === 'audit'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <Server className="w-4 h-4 shrink-0 text-rose-400" />
              <span>5. Audit Logging Trail</span>
            </button>

            <button
              onClick={() => setActiveSection('rag')}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all ${
                activeSection === 'rag'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <Cpu className="w-4 h-4 shrink-0 text-indigo-400" />
              <span>6. RAG & Gemini Triage</span>
            </button>
          </div>

          {/* Detailed Section View */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs leading-relaxed text-slate-300">
            
            {/* 1. OIDC & OAuth */}
            {activeSection === 'oidc' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-bold text-slate-100">1. OpenID Connect (OIDC) & OAuth 2.0 Integration</h3>
                </div>

                <p>
                  Inbox Agent implements standard <strong>OpenID Connect (OIDC)</strong> layered on top of <strong>OAuth 2.0 Authorization Code Grant with PKCE</strong>. This guarantees federated, enterprise-grade authentication across Google Workspace and identity providers.
                </p>

                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl font-mono text-[11px] space-y-2">
                  <div className="text-cyan-400 font-bold">AUTHENTICATION FLOW SEQUENCE:</div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <span>1. Client Browser</span> <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span>GET /api/auth/google/url</span> <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span>OAuth Provider Consent</span>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <span>2. Callback Redirect</span> <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span>Auth Code Received</span> <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span>Server Exchange Endpoint</span>
                  </div>
                  <div className="flex items-center space-x-2 text-emerald-400">
                    <span>3. Identity Verified</span> <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span>Issues Signed OIDC ID Token + JWT Access Token</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-slate-200 text-xs">Key Operational Guarantees:</h4>
                  <ul className="list-disc pl-4 space-y-1 text-slate-400">
                    <li><strong className="text-slate-200">Issuer Verification (<code className="text-cyan-300">iss</code>):</strong> Tokens are verified against trusted OIDC metadata discovery endpoints.</li>
                    <li><strong className="text-slate-200">Audience Enforcement (<code className="text-cyan-300">aud</code>):</strong> Rejection of tokens intended for external client applications.</li>
                    <li><strong className="text-slate-200">Federated Claims:</strong> Ingestion of verified email addresses, profile avatars, and organizational domain associations.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 2. JWT & Stateless Session */}
            {activeSection === 'jwt' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <Key className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold text-slate-100">2. JWT Tokens & Stateless Session State Management</h3>
                </div>

                <p>
                  To eliminate database lookup bottlenecks during high-frequency API requests, session state is managed via cryptographically signed <strong>JSON Web Tokens (JWT)</strong>.
                </p>

                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3 font-mono text-[11px]">
                  <div className="text-amber-400 font-bold">JWT TOKEN SPECIFICATION:</div>
                  <div className="grid grid-cols-2 gap-2 text-slate-400">
                    <div>Token Lifetime: <span className="text-slate-200 font-bold">15 Minutes (Short-lived)</span></div>
                    <div>Refresh Token Lifetime: <span className="text-slate-200 font-bold">7 Days</span></div>
                    <div>Signing Algorithm: <span className="text-slate-200 font-bold">RS256 / HMAC-SHA256</span></div>
                    <div>Storage Strategy: <span className="text-slate-200 font-bold">HttpOnly SameSite=None Cookie</span></div>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl">
                  <h4 className="font-bold text-xs text-amber-300 mb-2 font-mono">Payload Structure (Stateless Claims):</h4>
                  <pre className="text-[11px] text-emerald-400 font-mono overflow-x-auto">
{`{
  "sub": "usr-101",
  "email": "b23173@students.iitmandi.ac.in",
  "tenantId": "tenant-acme-corp",
  "role": "ADMIN",
  "scopes": ["email:read", "email:approve", "admin:audit"],
  "iss": "https://inbox-agent.auth.service",
  "exp": 1786407000
}`}
                  </pre>
                </div>
              </div>
            )}

            {/* 3. Granular RBAC Scopes */}
            {activeSection === 'rbac' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <Lock className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-bold text-slate-100">3. Role-Based Access Control (RBAC) & Scope Matrix</h3>
                </div>

                <p>
                  Permissions are enforced through a two-tier model: high-level <strong>Roles</strong> (<code className="text-amber-300">ADMIN</code>, <code className="text-indigo-300">OPERATOR</code>, <code className="text-slate-300">VIEWER</code>) mapped to granular <strong>OAuth Scope Permissions</strong>.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse border border-slate-800 text-[11px]">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 font-mono border-b border-slate-800">
                        <th className="p-2 border-r border-slate-800">Granular Scope Permission</th>
                        <th className="p-2 border-r border-slate-800 text-center">ADMIN</th>
                        <th className="p-2 border-r border-slate-800 text-center">OPERATOR</th>
                        <th className="p-2 text-center">VIEWER</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 font-mono">
                      <tr>
                        <td className="p-2 border-r border-slate-800 text-slate-200">email:read</td>
                        <td className="p-2 border-r border-slate-800 text-center text-emerald-400 font-bold">YES</td>
                        <td className="p-2 border-r border-slate-800 text-center text-emerald-400 font-bold">YES</td>
                        <td className="p-2 text-center text-emerald-400 font-bold">YES</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-r border-slate-800 text-slate-200">email:write / ingest</td>
                        <td className="p-2 border-r border-slate-800 text-center text-emerald-400 font-bold">YES</td>
                        <td className="p-2 border-r border-slate-800 text-center text-emerald-400 font-bold">YES</td>
                        <td className="p-2 text-center text-rose-500 font-bold">NO</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-r border-slate-800 text-slate-200">email:approve / reject</td>
                        <td className="p-2 border-r border-slate-800 text-center text-emerald-400 font-bold">YES</td>
                        <td className="p-2 border-r border-slate-800 text-center text-emerald-400 font-bold">YES</td>
                        <td className="p-2 text-center text-rose-500 font-bold">NO</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-r border-slate-800 text-slate-200">knowledge:write</td>
                        <td className="p-2 border-r border-slate-800 text-center text-emerald-400 font-bold">YES</td>
                        <td className="p-2 border-r border-slate-800 text-center text-emerald-400 font-bold">YES</td>
                        <td className="p-2 text-center text-rose-500 font-bold">NO</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-r border-slate-800 text-slate-200">admin:audit</td>
                        <td className="p-2 border-r border-slate-800 text-center text-emerald-400 font-bold">YES</td>
                        <td className="p-2 border-r border-slate-800 text-center text-rose-500 font-bold">NO</td>
                        <td className="p-2 text-center text-rose-500 font-bold">NO</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. Multi-Tenant Isolation */}
            {activeSection === 'tenant' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <Database className="w-5 h-5 text-purple-400" />
                  <h3 className="text-sm font-bold text-slate-100">4. Multi-Tenant Database Schema Isolation</h3>
                </div>

                <p>
                  To prevent cross-tenant data leaks by design, every single entity table includes a mandatory <code className="text-purple-300">tenant_id</code> column indexed alongside primary keys.
                </p>

                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl font-mono text-[11px] space-y-2">
                  <div className="text-purple-400 font-bold">ENFORCEMENT MECHANISM:</div>
                  <p className="text-slate-400 leading-relaxed">
                    Server middleware extracts <code className="text-slate-200">tenantId</code> from the verified JWT token and automatically appends it to all database queries.
                  </p>
                  <pre className="p-2 bg-slate-900 rounded text-emerald-400 text-[10px] overflow-x-auto">
{`SELECT * FROM emails 
WHERE tenant_id = req.user.tenantId 
  AND status = 'PENDING';`}
                  </pre>
                </div>
              </div>
            )}

            {/* 5. Audit Logging */}
            {activeSection === 'audit' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <Server className="w-5 h-5 text-rose-400" />
                  <h3 className="text-sm font-bold text-slate-100">5. Audit Logging & Compliance Trail</h3>
                </div>

                <p>
                  Every state mutation or sensitive operational read (e.g., approving a draft, modifying knowledge base documents, inspecting audit logs) writes an immutable record to the <code className="text-rose-300">AuditLog</code> table.
                </p>

                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl font-mono text-[11px] space-y-2">
                  <div className="text-rose-400 font-bold">AUDIT LOG ENTITY SCHEMA:</div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-400">
                    <li><strong className="text-slate-200">id:</strong> Unique UUID string</li>
                    <li><strong className="text-slate-200">tenantId:</strong> Enforces tenant-isolated compliance auditing</li>
                    <li><strong className="text-slate-200">actorId & actorEmail:</strong> Authenticated user responsible</li>
                    <li><strong className="text-slate-200">action:</strong> Machine-readable event name (e.g. <code className="text-amber-300">ACTION_APPROVED_AND_EXECUTED</code>)</li>
                    <li><strong className="text-slate-200">ipAddress:</strong> Client IP address for threat telemetry</li>
                    <li><strong className="text-slate-200">status:</strong> SUCCESS / DENIED / FAILED</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 6. RAG & Gemini */}
            {activeSection === 'rag' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <Cpu className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-sm font-bold text-slate-100">6. Retrieval-Augmented Generation (RAG) & Gemini 2.5 Flash</h3>
                </div>

                <p>
                  Inbox Agent uses server-side Gemini 2.5 Flash (<code className="text-indigo-300">@google/genai</code>) combined with RAG to classify incoming emails and generate policy-backed drafts.
                </p>

                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl font-mono text-[11px] space-y-2">
                  <div className="text-indigo-400 font-bold">RAG PIPELINE STEPS:</div>
                  <ol className="list-decimal pl-4 space-y-1.5 text-slate-400">
                    <li>
                      <strong className="text-slate-200">Ingestion:</strong> Incoming email is normalized and analyzed for key intent vectors.
                    </li>
                    <li>
                      <strong className="text-slate-200">Context Retrieval:</strong> Performs similarity search against tenant-isolated Knowledge Base documents.
                    </li>
                    <li>
                      <strong className="text-slate-200">Context-Grounded LLM Prompting:</strong> The Gemini model is strictly instructed to generate draft responses relying <em>only</em> on retrieved citations.
                    </li>
                    <li>
                      <strong className="text-slate-200">Human-In-The-Loop:</strong> The AI draft is placed in the queue for operator review, editing, and explicit approval before any external response is dispatched.
                    </li>
                  </ol>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/90 flex justify-between items-center text-xs text-slate-400">
          <div className="flex items-center space-x-2 font-mono text-[11px]">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Prototype verified & compliant with enterprise guidelines</span>
          </div>
          <button
            onClick={onClose}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg text-xs font-semibold"
          >
            Close Specification
          </button>
        </div>

      </div>
    </div>
  );
};
