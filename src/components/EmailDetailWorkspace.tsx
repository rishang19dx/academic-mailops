import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2, XCircle, ArrowUpRight, BookOpen, AlertTriangle, MessageSquare, Send, ShieldAlert, FileText, UserCheck, Mail, SendHorizontal } from 'lucide-react';
import { EmailItem, AuthState } from '../types';

interface EmailDetailWorkspaceProps {
  email: EmailItem | null;
  authState: AuthState;
  onApprove: (emailId: string, editedContent: string, operatorNotes: string) => Promise<void>;
  onReject: (emailId: string, operatorNotes: string) => Promise<void>;
  onEscalate: (emailId: string, operatorNotes: string) => Promise<void>;
  isProcessing: boolean;
  isGoogleConnected?: boolean;
  onSendGmailReply?: (emailId: string, replyContent: string) => Promise<void>;
}

export const EmailDetailWorkspace: React.FC<EmailDetailWorkspaceProps> = ({
  email,
  authState,
  onApprove,
  onReject,
  onEscalate,
  isProcessing,
  isGoogleConnected = false,
  onSendGmailReply,
}) => {
  const [editedDraft, setEditedDraft] = useState('');
  const [operatorNotes, setOperatorNotes] = useState('');
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [showGmailConfirmModal, setShowGmailConfirmModal] = useState(false);

  useEffect(() => {
    if (email?.draft) {
      setEditedDraft(email.draft.content);
    } else {
      setEditedDraft('');
    }
    setOperatorNotes(email?.operatorNotes || '');
    setPermissionError(null);
  }, [email]);

  if (!email) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl h-full flex flex-col items-center justify-center p-8 text-center text-slate-400">
        <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center mb-3">
          <MessageSquare className="w-6 h-6 text-slate-500" />
        </div>
        <h3 className="text-sm font-bold text-slate-200">No Email Selected</h3>
        <p className="text-xs text-slate-400 max-w-sm mt-1">
          Select an incoming message from the triage inbox queue to inspect AI classification, RAG citations, and draft responses.
        </p>
      </div>
    );
  }

  const { user } = authState;
  const canApprove = user?.scopes.includes('email:approve');
  const canReject = user?.scopes.includes('email:reject');
  const canEscalate = user?.scopes.includes('email:escalate');

  const handleApproveAction = async () => {
    if (!canApprove) {
      setPermissionError(`RBAC Enforcement: Role '${user?.role}' lacks required 'email:approve' scope permission.`);
      return;
    }
    setPermissionError(null);
    await onApprove(email.id, editedDraft, operatorNotes);
  };

  const handleRejectAction = async () => {
    if (!canReject) {
      setPermissionError(`RBAC Enforcement: Role '${user?.role}' lacks required 'email:reject' scope permission.`);
      return;
    }
    setPermissionError(null);
    await onReject(email.id, operatorNotes);
  };

  const handleEscalateAction = async () => {
    if (!canEscalate) {
      setPermissionError(`RBAC Enforcement: Role '${user?.role}' lacks required 'email:escalate' scope permission.`);
      return;
    }
    setPermissionError(null);
    await onEscalate(email.id, operatorNotes);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl h-full flex flex-col overflow-hidden shadow-xl text-slate-200">
      
      {/* Top Banner: Subject & Meta */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/90 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {email.classification?.category || 'General'}
            </span>
            <span className="text-xs font-mono text-slate-400">ID: {email.id}</span>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Received: {new Date(email.receivedAt).toLocaleString()}
          </span>
        </div>

        <h2 className="text-base font-bold text-slate-100">{email.subject}</h2>

        <div className="flex items-center space-x-2 text-xs">
          <span className="text-slate-400">From:</span>
          <span className="font-semibold text-slate-200">{email.senderName}</span>
          <span className="font-mono text-slate-400">&lt;{email.senderEmail}&gt;</span>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        
        {/* RBAC Permission Error Toast Banner */}
        {permissionError && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-xs flex items-center space-x-2 animate-shake">
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <div className="font-bold">Access Denied (RBAC Scope Check)</div>
              <div>{permissionError}</div>
            </div>
          </div>
        )}

        {/* Section 1: Original Incoming Email Body */}
        <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4">
          <div className="text-[10px] font-mono font-bold text-slate-500 uppercase mb-2 flex items-center space-x-1">
            <FileText className="w-3 h-3 text-slate-400" />
            <span>ORIGINAL INCOMING MESSAGE CONTENT</span>
          </div>
          <div className="text-xs text-slate-300 font-sans whitespace-pre-wrap leading-relaxed">
            {email.body}
          </div>
        </div>

        {/* Section 2: AI Triage & Intent Analysis */}
        {email.classification && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  AI Intent Classification & Urgency
                </h3>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-semibold">
                Confidence: {Math.round(email.classification.confidence * 100)}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 font-mono text-[10px] block">DETECTED INTENT</span>
                <p className="text-slate-200 font-medium mt-0.5">{email.classification.intent}</p>
              </div>
              <div>
                <span className="text-slate-500 font-mono text-[10px] block">SUGGESTED ACTION</span>
                <span className="inline-block px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono text-xs font-bold mt-0.5">
                  {email.classification.suggestedAction}
                </span>
              </div>
            </div>

            <div className="text-xs bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-slate-300">
              <span className="text-slate-500 font-mono text-[10px] block mb-0.5">GEMINI TRIAGE REASONING</span>
              <p className="italic text-slate-400">{email.classification.reasoning}</p>
            </div>
          </div>
        )}

        {/* Section 3: RAG Knowledge Base Citations */}
        {email.draft?.citations && email.draft.citations.length > 0 && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                RAG Knowledge Base Context Citations ({email.draft.citations.length})
              </h3>
            </div>

            <div className="space-y-2 pt-1">
              {email.draft.citations.map((cite, idx) => (
                <div key={idx} className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-cyan-300 flex items-center space-x-1">
                      <span>[{idx + 1}]</span>
                      <span>{cite.title}</span>
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30">
                      Relevance: {Math.round(cite.relevanceScore * 100)}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono italic">"{cite.snippet}"</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 4: AI Generated Response Draft Editor */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                AI Draft Response (Grounded in Knowledge Base)
              </h3>
            </div>
            {email.draft && (
              <span className="text-[10px] font-mono text-slate-400">
                Model: <span className="text-amber-300 font-semibold">{email.draft.model}</span>
              </span>
            )}
          </div>

          <textarea
            rows={7}
            value={editedDraft}
            onChange={(e) => setEditedDraft(e.target.value)}
            disabled={email.status !== 'PENDING'}
            placeholder="AI generated draft response will appear here..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-sans text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors leading-relaxed disabled:opacity-75"
          />

          {/* Operator Notes Input */}
          <div>
            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase block mb-1">
              Operator Internal Notes / Execution Justification
            </label>
            <input
              type="text"
              value={operatorNotes}
              onChange={(e) => setOperatorNotes(e.target.value)}
              disabled={email.status !== 'PENDING'}
              placeholder="e.g. Verified refund request against Stripe invoice #8841. Proceeding with approval."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        {/* Audit Status if already reviewed */}
        {email.status !== 'PENDING' && (
          <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>
                Reviewed by <strong className="text-indigo-300">{email.reviewedBy}</strong> on{' '}
                <span className="font-mono text-slate-400">{new Date(email.reviewedAt || '').toLocaleString()}</span>
              </span>
            </div>
            <span className="font-bold text-xs uppercase px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
              {email.status}
            </span>
          </div>
        )}

      </div>

      {/* Bottom Action Controls Footer (Human-in-the-Loop) */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-400">
          Status: <strong className="text-slate-200">{email.status}</strong>
        </div>

        {email.status === 'PENDING' ? (
          <div className="flex items-center space-x-2">
            
            {/* Reject Button */}
            <button
              onClick={handleRejectAction}
              disabled={isProcessing}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 border transition-all ${
                canReject
                  ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/30'
                  : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
              }`}
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Reject Draft</span>
            </button>

            {/* Escalate Button */}
            <button
              onClick={handleEscalateAction}
              disabled={isProcessing}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 border transition-all ${
                canEscalate
                  ? 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border-purple-500/30'
                  : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Escalate</span>
            </button>

            {/* Approve Button */}
            <button
              onClick={handleApproveAction}
              disabled={isProcessing}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow transition-all active:scale-95 ${
                canApprove
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Approve (Internal)</span>
            </button>

            {/* Send Live via Gmail API Button */}
            {onSendGmailReply && isGoogleConnected && (
              <button
                onClick={() => {
                  if (!canApprove) {
                    setPermissionError(`RBAC Enforcement: Role '${user?.role}' lacks required 'email:approve' scope permission to send email.`);
                    return;
                  }
                  setShowGmailConfirmModal(true);
                }}
                disabled={isProcessing}
                className="bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow transition-all active:scale-95"
                title="Send official response via live Gmail API"
              >
                <SendHorizontal className="w-3.5 h-3.5" />
                <span>Send via Gmail API</span>
              </button>
            )}

          </div>
        ) : (
          <div className="text-xs font-mono text-emerald-400 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Workflow Completed & Logged in Audit Trail</span>
            {email.isGmailSent && (
              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px]">
                Sent via Gmail API
              </span>
            )}
          </div>
        )}
      </div>

      {/* Workspace Integration Mandatory User Confirmation Dialog */}
      {showGmailConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full shadow-2xl p-6 text-slate-200 space-y-4">
            <div className="flex items-center space-x-3 text-rose-400">
              <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Confirm Gmail API Outbound Send</h3>
                <p className="text-xs text-slate-400">Google Workspace User Confirmation Required</p>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl space-y-2 text-xs">
              <div>
                <span className="text-[10px] font-mono text-slate-500 block">RECIPIENT</span>
                <span className="font-semibold text-slate-200">{email.senderName} ({email.senderEmail})</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 block">SUBJECT LINE</span>
                <span className="font-semibold text-slate-200">Re: {email.subject}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 block mb-1">EMAIL BODY TO BE SENT</span>
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded text-slate-300 text-xs font-sans whitespace-pre-wrap max-h-40 overflow-y-auto">
                  {editedDraft}
                </div>
              </div>
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-[11px] flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                This operation will send an external email directly from your connected Google Account via the Gmail API. This action cannot be undone.
              </span>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowGmailConfirmModal(false)}
                className="px-4 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowGmailConfirmModal(false);
                  if (onSendGmailReply) {
                    await onSendGmailReply(email.id, editedDraft);
                  }
                }}
                disabled={isProcessing}
                className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow"
              >
                <SendHorizontal className="w-3.5 h-3.5" />
                <span>Confirm & Send Email</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
