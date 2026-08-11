import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { EmailInbox } from './components/EmailInbox';
import { EmailDetailWorkspace } from './components/EmailDetailWorkspace';
import { KnowledgeBaseManager } from './components/KnowledgeBaseManager';
import { AuditLogViewer } from './components/AuditLogViewer';
import { JWTInspectorModal } from './components/JWTInspectorModal';
import { TechnicalSpecModal } from './components/TechnicalSpecModal';
import { IngestEmailModal } from './components/IngestEmailModal';
import { AuthState, EmailItem, KnowledgeDoc, AuditLog, Role } from './types';
import { googleSignIn, getAccessToken, initAuth } from './lib/firebase';

export default function App() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    tenant: null,
    accessToken: null,
    idToken: null,
  });

  const [activeTab, setActiveTab] = useState<'inbox' | 'knowledge' | 'audit'>('inbox');
  const [emails, setEmails] = useState<EmailItem[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<EmailItem | null>(null);
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeDoc[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Google OAuth & Gmail Live Integration State
  const [googleUserEmail, setGoogleUserEmail] = useState<string | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [isSyncingGmail, setIsSyncingGmail] = useState(false);

  // Modals state
  const [isJWTModalOpen, setIsJWTModalOpen] = useState(false);
  const [isTechSpecModalOpen, setIsTechSpecModalOpen] = useState(false);
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);

  // Initial Authentication & Data Fetch
  useEffect(() => {
    loginAndInitialize('b23173@students.iitmandi.ac.in', 'ADMIN');

    // Initialize Firebase Google Auth listener
    initAuth((user, token) => {
      setGoogleUserEmail(user.email);
      setGoogleAccessToken(token);
    });
  }, []);

  const loginAndInitialize = async (email: string, role: Role) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      });

      if (!res.ok) throw new Error('Failed to login');
      const data = await res.json();

      const newAuthState: AuthState = {
        isAuthenticated: true,
        user: data.user,
        tenant: data.tenant,
        accessToken: data.accessToken,
        idToken: data.idToken,
      };

      setAuthState(newAuthState);

      // Fetch initial datasets with new access token
      await fetchAllData(data.accessToken);
    } catch (err: any) {
      console.error('Initialization error:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllData = async (token: string) => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    try {
      // 1. Fetch Emails
      const emailRes = await fetch('/api/emails', { headers });
      if (emailRes.ok) {
        const emailData = await emailRes.json();
        setEmails(emailData.emails);
        if (emailData.emails.length > 0 && !selectedEmail) {
          setSelectedEmail(emailData.emails[0]);
        }
      }

      // 2. Fetch Knowledge Base
      const kbRes = await fetch('/api/knowledge-base', { headers });
      if (kbRes.ok) {
        const kbData = await kbRes.json();
        setKnowledgeBase(kbData.documents);
      }

      // 3. Fetch Audit Logs
      const auditRes = await fetch('/api/audit-logs', { headers });
      if (auditRes.ok) {
        const auditData = await auditRes.json();
        setAuditLogs(auditData.auditLogs);
      }
    } catch (err: any) {
      console.error('Error fetching data:', err.message);
    }
  };

  // Role Switch Handler
  const handleSwitchRole = async (newRole: Role) => {
    if (!authState.accessToken) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/switch-role', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authState.accessToken}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (res.ok) {
        const data = await res.json();
        const updatedAuthState: AuthState = {
          ...authState,
          user: data.user,
          tenant: data.tenant,
          accessToken: data.accessToken,
        };
        setAuthState(updatedAuthState);

        // Re-fetch data under new scope permissions
        await fetchAllData(data.accessToken);
      }
    } catch (err: any) {
      console.error('Switch role error:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Ingest Email Handler
  const handleIngestEmail = async (emailData: {
    senderName: string;
    senderEmail: string;
    subject: string;
    body: string;
  }) => {
    if (!authState.accessToken) return;
    setIsProcessing(true);
    try {
      const res = await fetch('/api/emails/ingest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authState.accessToken}`,
        },
        body: JSON.stringify(emailData),
      });

      if (res.ok) {
        const data = await res.json();
        setEmails((prev) => [data.email, ...prev]);
        setSelectedEmail(data.email);
        setActiveTab('inbox');

        // Re-fetch audit logs
        fetchAllData(authState.accessToken);
      }
    } catch (err: any) {
      console.error('Ingest error:', err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Action: Approve Draft
  const handleApprove = async (emailId: string, editedContent: string, operatorNotes: string) => {
    if (!authState.accessToken) return;
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/emails/${emailId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authState.accessToken}`,
        },
        body: JSON.stringify({ editedContent, operatorNotes }),
      });

      if (res.ok) {
        const data = await res.json();
        setEmails((prev) => prev.map((e) => (e.id === emailId ? data.email : e)));
        setSelectedEmail(data.email);

        // Re-fetch audit logs
        fetchAllData(authState.accessToken);
      }
    } catch (err: any) {
      console.error('Approve error:', err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Action: Reject Draft
  const handleReject = async (emailId: string, operatorNotes: string) => {
    if (!authState.accessToken) return;
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/emails/${emailId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authState.accessToken}`,
        },
        body: JSON.stringify({ operatorNotes }),
      });

      if (res.ok) {
        const data = await res.json();
        setEmails((prev) => prev.map((e) => (e.id === emailId ? data.email : e)));
        setSelectedEmail(data.email);

        fetchAllData(authState.accessToken);
      }
    } catch (err: any) {
      console.error('Reject error:', err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Action: Escalate Email
  const handleEscalate = async (emailId: string, operatorNotes: string) => {
    if (!authState.accessToken) return;
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/emails/${emailId}/escalate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authState.accessToken}`,
        },
        body: JSON.stringify({ operatorNotes }),
      });

      if (res.ok) {
        const data = await res.json();
        setEmails((prev) => prev.map((e) => (e.id === emailId ? data.email : e)));
        setSelectedEmail(data.email);

        fetchAllData(authState.accessToken);
      }
    } catch (err: any) {
      console.error('Escalate error:', err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Action: Add Knowledge Doc
  const handleAddKnowledgeDoc = async (doc: {
    title: string;
    category: string;
    content: string;
    tags: string;
  }) => {
    if (!authState.accessToken) return;
    setIsProcessing(true);
    try {
      const res = await fetch('/api/knowledge-base', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authState.accessToken}`,
        },
        body: JSON.stringify(doc),
      });

      if (res.ok) {
        const data = await res.json();
        setKnowledgeBase((prev) => [data.document, ...prev]);

        fetchAllData(authState.accessToken);
      }
    } catch (err: any) {
      console.error('Add Knowledge Doc error:', err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Google OAuth Connect Handler
  const handleConnectGoogle = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUserEmail(result.user.email);
        setGoogleAccessToken(result.accessToken);
        // Automatically sync inbox once authorized
        await handleSyncGmail(result.accessToken);
      }
    } catch (err: any) {
      console.error('Failed Google OAuth connection:', err.message);
    }
  };

  // Gmail Inbox Sync Handler
  const handleSyncGmail = async (overrideToken?: string) => {
    const tokenToUse = overrideToken || googleAccessToken || getAccessToken();
    if (!tokenToUse || !authState.accessToken) {
      // Prompt user to connect Google if token missing
      await handleConnectGoogle();
      return;
    }

    setIsSyncingGmail(true);
    try {
      const res = await fetch('/api/gmail/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authState.accessToken}`,
        },
        body: JSON.stringify({ googleAccessToken: tokenToUse, maxResults: 8 }),
      });

      if (res.ok) {
        const data = await res.json();
        setEmails(data.emails);
        if (data.emails.length > 0 && !selectedEmail) {
          setSelectedEmail(data.emails[0]);
        }
        setActiveTab('inbox');
        fetchAllData(authState.accessToken);
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Gmail Sync Error: ${errData.error || 'Failed to sync with Gmail'}`);
      }
    } catch (err: any) {
      console.error('Gmail sync exception:', err.message);
    } finally {
      setIsSyncingGmail(false);
    }
  };

  // Send Reply via Gmail API Handler
  const handleSendGmailReply = async (emailId: string, replyContent: string) => {
    const tokenToUse = googleAccessToken || getAccessToken();
    if (!tokenToUse || !authState.accessToken) {
      alert('Google OAuth token required. Please click "Connect Gmail API".');
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch('/api/gmail/send-reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authState.accessToken}`,
        },
        body: JSON.stringify({
          googleAccessToken: tokenToUse,
          emailId,
          replyContent,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setEmails((prev) => prev.map((e) => (e.id === emailId ? data.email : e)));
        setSelectedEmail(data.email);
        fetchAllData(authState.accessToken);
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Gmail Outbound Send Error: ${errData.error || 'Failed to send reply'}`);
      }
    } catch (err: any) {
      console.error('Gmail send reply exception:', err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Top Header */}
      <Header
        authState={authState}
        onOpenJWTModal={() => setIsJWTModalOpen(true)}
        onOpenTechSpecModal={() => setIsTechSpecModalOpen(true)}
        onOpenIngestModal={() => setIsIngestModalOpen(true)}
        onSwitchRole={handleSwitchRole}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        googleUserEmail={googleUserEmail}
        isGoogleConnected={Boolean(googleAccessToken)}
        onConnectGoogle={handleConnectGoogle}
      />

      {/* Main Body Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* Tab 1: Email Triage Queue */}
        {activeTab === 'inbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-160px)] min-h-[600px]">
            <div className="lg:col-span-5 h-full">
              <EmailInbox
                emails={emails}
                selectedEmail={selectedEmail}
                onSelectEmail={setSelectedEmail}
                isLoading={isLoading}
                onRefresh={() => authState.accessToken && fetchAllData(authState.accessToken)}
                isGoogleConnected={Boolean(googleAccessToken)}
                onSyncGmail={() => handleSyncGmail()}
                isSyncingGmail={isSyncingGmail}
              />
            </div>

            <div className="lg:col-span-7 h-full">
              <EmailDetailWorkspace
                email={selectedEmail}
                authState={authState}
                onApprove={handleApprove}
                onReject={handleReject}
                onEscalate={handleEscalate}
                isProcessing={isProcessing}
                isGoogleConnected={Boolean(googleAccessToken)}
                onSendGmailReply={handleSendGmailReply}
              />
            </div>
          </div>
        )}

        {/* Tab 2: Knowledge Base Manager */}
        {activeTab === 'knowledge' && (
          <div className="h-[calc(100vh-160px)] min-h-[600px]">
            <KnowledgeBaseManager
              documents={knowledgeBase}
              authState={authState}
              onAddDocument={handleAddKnowledgeDoc}
              isLoading={isProcessing}
            />
          </div>
        )}

        {/* Tab 3: Security & Audit Log Viewer */}
        {activeTab === 'audit' && (
          <div className="h-[calc(100vh-160px)] min-h-[600px]">
            <AuditLogViewer
              logs={auditLogs}
              authState={authState}
              onRefresh={() => authState.accessToken && fetchAllData(authState.accessToken)}
              isLoading={isLoading}
            />
          </div>
        )}

      </main>

      {/* Modals */}
      <JWTInspectorModal
        isOpen={isJWTModalOpen}
        onClose={() => setIsJWTModalOpen(false)}
        authState={authState}
      />

      <TechnicalSpecModal
        isOpen={isTechSpecModalOpen}
        onClose={() => setIsTechSpecModalOpen(false)}
      />

      <IngestEmailModal
        isOpen={isIngestModalOpen}
        onClose={() => setIsIngestModalOpen(false)}
        onIngest={handleIngestEmail}
        isLoading={isProcessing}
        userEmail={authState.user?.email}
      />

    </div>
  );
}
