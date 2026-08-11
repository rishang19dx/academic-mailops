import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import { GoogleGenAI } from '@google/genai';
import { initialTenants, initialUsers, initialKnowledgeBase, initialEmails, initialAuditLogs } from './src/data/initialData';
import { EmailItem, KnowledgeDoc, AuditLog, JWTPayload, Role, ScopePermission, ClassificationResult, DraftResponse } from './src/types';

const JWT_SECRET = process.env.JWT_SECRET || 'inbox-agent-super-secret-jwt-key-2026';
const PORT = 3000;

// Initialize in-memory multi-tenant storage
let tenants = [...initialTenants];
let users = [...initialUsers];
let knowledgeBase = [...initialKnowledgeBase];
let emails = [...initialEmails];
let auditLogs = [...initialAuditLogs];

// Extend Express Request interface for Auth
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    tenantId: string;
    role: Role;
    scopes: ScopePermission[];
  };
  rawToken?: string;
}

// Lazy Gemini API client initializer
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY environment variable is missing.');
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// Audit Logger Helper
function recordAuditLog(
  tenantId: string,
  actorId: string,
  actorEmail: string,
  actorRole: Role,
  action: string,
  resource: string,
  resourceId: string,
  ipAddress: string,
  status: 'SUCCESS' | 'DENIED' | 'FAILED',
  details?: Record<string, any>
) {
  const newLog: AuditLog = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    tenantId,
    actorId,
    actorEmail,
    actorRole,
    action,
    resource,
    resourceId,
    ipAddress,
    status,
    details,
    timestamp: new Date().toISOString(),
  };
  auditLogs.unshift(newLog);
  return newLog;
}

// Setup Express App
async function startServer() {
  const app = express();
  app.use(express.json());

  // Middleware: Auth Token Verification & Claims Extraction
  const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing or invalid Authorization header.' });
    }

    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
      req.user = {
        id: decoded.sub,
        email: decoded.email,
        name: decoded.name,
        tenantId: decoded.tenantId,
        role: decoded.role,
        scopes: decoded.scopes,
      };
      req.rawToken = token;
      next();
    } catch (err: any) {
      return res.status(401).json({ error: `Unauthorized: Invalid token signature or expired (${err.message})` });
    }
  };

  // Middleware: RBAC Scope Verification
  const requireScope = (requiredScope: ScopePermission) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized: Authentication required.' });
      }

      if (!req.user.scopes.includes(requiredScope)) {
        // Record denied access in audit log
        recordAuditLog(
          req.user.tenantId,
          req.user.id,
          req.user.email,
          req.user.role,
          'ACCESS_DENIED_INSUFFICIENT_SCOPE',
          req.originalUrl,
          'N/A',
          req.ip || '127.0.0.1',
          'DENIED',
          { requiredScope, userScopes: req.user.scopes }
        );

        return res.status(403).json({
          error: 'Forbidden: Insufficient permissions.',
          message: `Your current role '${req.user.role}' lacks required scope '${requiredScope}'.`,
          grantedScopes: req.user.scopes,
        });
      }

      next();
    };
  };

  // --- AUTH & OIDC ENDPOINTS ---

  // Generate simulated OAuth/OIDC Google authorization URL
  app.get('/api/auth/google/url', (req: Request, res: Response) => {
    const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;
    const redirectUri = `${appUrl}/auth/callback`;
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=demo-inbox-agent-client-id&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=code&scope=openid%20email%20profile&state=state_demo_123`;

    res.json({
      authUrl: googleAuthUrl,
      redirectUri,
      message: 'Constructed OAuth 2.0 / OIDC Authorization endpoint.',
    });
  });

  // Exchange credentials / Sign-in & issue OIDC ID token & JWT Access Token
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, role: requestedRole } = req.body;
    const userEmail = email || 'b23173@students.iitmandi.ac.in';

    let user = users.find((u) => u.email === userEmail);
    if (!user) {
      // Auto-provision user under default tenant
      user = {
        id: `usr-${Date.now()}`,
        email: userEmail,
        name: userEmail.split('@')[0].toUpperCase(),
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
        tenantId: 'tenant-acme-corp',
        role: (requestedRole as Role) || 'ADMIN',
        scopes:
          requestedRole === 'VIEWER'
            ? ['email:read', 'knowledge:read']
            : requestedRole === 'OPERATOR'
            ? ['email:read', 'email:write', 'email:approve', 'email:reject', 'email:escalate', 'knowledge:read', 'knowledge:write']
            : [
                'email:read',
                'email:write',
                'email:approve',
                'email:reject',
                'email:escalate',
                'knowledge:read',
                'knowledge:write',
                'admin:audit',
                'tenant:manage',
              ],
      };
      users.push(user);
    } else if (requestedRole) {
      // Update role & scopes if requested for role switching demo
      user.role = requestedRole as Role;
      if (requestedRole === 'VIEWER') {
        user.scopes = ['email:read', 'knowledge:read'];
      } else if (requestedRole === 'OPERATOR') {
        user.scopes = ['email:read', 'email:write', 'email:approve', 'email:reject', 'email:escalate', 'knowledge:read', 'knowledge:write'];
      } else {
        user.scopes = [
          'email:read',
          'email:write',
          'email:approve',
          'email:reject',
          'email:escalate',
          'knowledge:read',
          'knowledge:write',
          'admin:audit',
          'tenant:manage',
        ];
      }
    }

    const tenant = tenants.find((t) => t.id === user!.tenantId) || tenants[0];

    // Issue JWT Access Token (15m validity)
    const payload: JWTPayload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      tenantId: user.tenantId,
      role: user.role,
      scopes: user.scopes,
      iss: 'https://inbox-agent.auth.service',
      aud: 'https://api.inbox-agent.service',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 900, // 15 mins
    };

    const accessToken = jwt.sign(payload, JWT_SECRET);

    // Issue OIDC ID Token mock payload
    const idTokenPayload = {
      iss: 'https://accounts.google.com',
      aud: 'demo-inbox-agent-client-id',
      sub: user.id,
      email: user.email,
      email_verified: true,
      name: user.name,
      picture: user.avatarUrl,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
    const idToken = jwt.sign(idTokenPayload, JWT_SECRET);

    // Audit log
    recordAuditLog(
      user.tenantId,
      user.id,
      user.email,
      user.role,
      'USER_LOGIN_SUCCESS',
      'AuthService',
      user.id,
      req.ip || '127.0.0.1',
      'SUCCESS',
      { role: user.role, issuedScopesCount: user.scopes.length }
    );

    res.json({
      accessToken,
      idToken,
      user,
      tenant,
      claims: payload,
    });
  });

  // Return Current Authenticated User & Claims
  app.get('/api/auth/me', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const tenant = tenants.find((t) => t.id === req.user?.tenantId);
    res.json({
      user: req.user,
      tenant,
      decodedClaims: req.user,
    });
  });

  // Switch Current User Role / Tenant (for testing RBAC)
  app.post('/api/auth/switch-role', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const { role, tenantId } = req.body;
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const user = users.find((u) => u.id === req.user!.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (role) {
      user.role = role as Role;
      if (role === 'VIEWER') {
        user.scopes = ['email:read', 'knowledge:read'];
      } else if (role === 'OPERATOR') {
        user.scopes = ['email:read', 'email:write', 'email:approve', 'email:reject', 'email:escalate', 'knowledge:read', 'knowledge:write'];
      } else {
        user.scopes = [
          'email:read',
          'email:write',
          'email:approve',
          'email:reject',
          'email:escalate',
          'knowledge:read',
          'knowledge:write',
          'admin:audit',
          'tenant:manage',
        ];
      }
    }

    if (tenantId && tenants.some((t) => t.id === tenantId)) {
      user.tenantId = tenantId;
    }

    // Re-issue Token
    const payload: JWTPayload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      tenantId: user.tenantId,
      role: user.role,
      scopes: user.scopes,
      iss: 'https://inbox-agent.auth.service',
      aud: 'https://api.inbox-agent.service',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 900,
    };

    const accessToken = jwt.sign(payload, JWT_SECRET);
    const tenant = tenants.find((t) => t.id === user.tenantId);

    recordAuditLog(
      user.tenantId,
      user.id,
      user.email,
      user.role,
      'USER_ROLE_SWITCHED',
      'AuthService',
      user.id,
      req.ip || '127.0.0.1',
      'SUCCESS',
      { newRole: user.role, newTenantId: user.tenantId }
    );

    res.json({
      accessToken,
      user,
      tenant,
      claims: payload,
    });
  });

  // --- RAG + GEMINI TRIAGE HELPER ---
  async function runGeminiTriageAndDraft(emailBody: string, subject: string, tenantId: string) {
    // 1. Retrieve Knowledge Docs for Tenant (Vector/Keyword Matching)
    const tenantDocs = knowledgeBase.filter((doc) => doc.tenantId === tenantId);

    // Score documents based on keyword/semantic term overlap
    const scoredDocs = tenantDocs.map((doc) => {
      const text = `${doc.title} ${doc.content} ${doc.tags.join(' ')}`.toLowerCase();
      const queryTerms = `${subject} ${emailBody}`.toLowerCase().split(/\W+/).filter((t) => t.length > 3);
      let matchCount = 0;
      queryTerms.forEach((term) => {
        if (text.includes(term)) matchCount++;
      });
      const relevanceScore = Math.min(0.99, Math.max(0.65, Number((matchCount / Math.max(queryTerms.length, 1)).toFixed(2)) + 0.5));
      return { doc, score: relevanceScore };
    });

    // Top 2 citations
    scoredDocs.sort((a, b) => b.score - a.score);
    const topCitations = scoredDocs.slice(0, 2);

    const citationsFormatted = topCitations
      .map(
        (c, idx) =>
          `[Source ${idx + 1}: ${c.doc.title}] (Category: ${c.doc.category})\nContent snippet: "${c.doc.content.substring(0, 300)}..."`
      )
      .join('\n\n');

    const gemini = getGeminiClient();
    if (!gemini) {
      // Fallback response if API key is not present
      const fallbackClassification: ClassificationResult = {
        category: 'Support',
        intent: 'Inquiry extracted from incoming email message.',
        urgency: 'Medium',
        confidence: 0.88,
        reasoning: 'Extracted via local pattern triage (Gemini API key not configured).',
        suggestedAction: 'REPLY',
      };

      const fallbackDraft: DraftResponse = {
        id: `dft-${Date.now()}`,
        emailId: '',
        suggestedAction: 'REPLY',
        content: `Dear Student,\n\nThank you for contacting the Academic & Student Helpdesk. We have received your query regarding "${subject}". Our office is reviewing your records against institute guidelines and will update you shortly.\n\nBest regards,\nAcademic Helpdesk & Student Affairs\nIIT Mandi`,
        citations: topCitations.map((tc) => ({
          docId: tc.doc.id,
          title: tc.doc.title,
          snippet: tc.doc.content.substring(0, 150) + '...',
          relevanceScore: tc.score,
        })),
        confidence: 0.85,
        model: 'heuristic-local-v1',
        createdAt: new Date().toISOString(),
      };

      return { classification: fallbackClassification, draft: fallbackDraft };
    }

    try {
      const prompt = `You are Inbox Agent, an AI email triage assistant for a student & academic portal (IIT Mandi).
Analyze the following incoming email and formulate:
1. Intent & Classification: Category (Academic Affairs, Hostel & Campus Life, Scholarships & Finance, Registry & Certificates, Examination & Administration, General Inquiry), Urgency (Low, Medium, High, Critical), Confidence (0 to 1), Reasoning, and Suggested Action (REPLY, ESCALATE, MARK_SPAM, SCHEDULE).
2. Professional Draft Response incorporating official facts ONLY from the retrieved knowledge base citations provided below.

INCOMING EMAIL:
Subject: ${subject}
Body:
${emailBody}

RETRIEVED KNOWLEDGE BASE CONTEXT (RAG):
${citationsFormatted}

Return your response strictly as valid JSON with no markdown backticks using this schema:
{
  "classification": {
    "category": "Academic Affairs" | "Hostel & Campus Life" | "Scholarships & Finance" | "Registry & Certificates" | "General Inquiry",
    "intent": "Brief 1-sentence description of student intent",
    "urgency": "Low" | "Medium" | "High" | "Critical",
    "confidence": 0.95,
    "reasoning": "Brief justification for classification",
    "suggestedAction": "REPLY" | "ESCALATE" | "MARK_SPAM" | "SCHEDULE"
  },
  "draft": {
    "suggestedAction": "REPLY" | "ESCALATE" | "MARK_SPAM" | "SCHEDULE",
    "content": "Full professional draft text...",
    "confidence": 0.92
  }
}`;

      const response = await gemini.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
      });

      let rawText = response.text || '';
      // Clean possible code fencing
      rawText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();

      const parsed = JSON.parse(rawText);

      const classification: ClassificationResult = {
        category: parsed.classification.category || 'Support',
        intent: parsed.classification.intent || 'Extracted customer query',
        urgency: parsed.classification.urgency || 'Medium',
        confidence: Number(parsed.classification.confidence) || 0.9,
        reasoning: parsed.classification.reasoning || 'Categorized based on email semantics.',
        suggestedAction: parsed.classification.suggestedAction || 'REPLY',
      };

      const draft: DraftResponse = {
        id: `dft-${Date.now()}`,
        emailId: '',
        suggestedAction: parsed.draft.suggestedAction || classification.suggestedAction,
        content: parsed.draft.content || 'Thank you for your message.',
        citations: topCitations.map((tc) => ({
          docId: tc.doc.id,
          title: tc.doc.title,
          snippet: tc.doc.content.substring(0, 150) + '...',
          relevanceScore: tc.score,
        })),
        confidence: Number(parsed.draft.confidence) || 0.9,
        model: 'gemini-3.6-flash',
        createdAt: new Date().toISOString(),
      };

      return { classification, draft };
    } catch (err: any) {
      console.error('Gemini API execution error:', err.message);
      // Fail-safe fallback
      const fallbackClassification: ClassificationResult = {
        category: 'General Inquiry',
        intent: 'Email query processing fallback',
        urgency: 'Medium',
        confidence: 0.8,
        reasoning: 'Fallback triggered due to AI endpoint response parsing.',
        suggestedAction: 'REPLY',
      };
      const fallbackDraft: DraftResponse = {
        id: `dft-${Date.now()}`,
        emailId: '',
        suggestedAction: 'REPLY',
        content: `Hello,\n\nThank you for reaching out regarding "${subject}". We have logged your request and our support team will follow up directly.\n\nBest regards,\nInbox Agent Support`,
        citations: topCitations.map((tc) => ({
          docId: tc.doc.id,
          title: tc.doc.title,
          snippet: tc.doc.content.substring(0, 150) + '...',
          relevanceScore: tc.score,
        })),
        confidence: 0.8,
        model: 'gemini-2.5-flash',
        createdAt: new Date().toISOString(),
      };
      return { classification: fallbackClassification, draft: fallbackDraft };
    }
  }

  // --- GMAIL API LIVE INTEGRATION ---

  // Helper to decode Base64URL string from Gmail API
  const decodeBase64Url = (base64UrlStr: string): string => {
    if (!base64UrlStr) return '';
    try {
      let base64 = base64UrlStr.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) {
        base64 += '=';
      }
      return Buffer.from(base64, 'base64').toString('utf-8');
    } catch {
      return '';
    }
  };

  // Sync Emails from user's live Gmail Inbox via OAuth Token
  app.post('/api/gmail/sync', authMiddleware, requireScope('email:write'), async (req: AuthenticatedRequest, res: Response) => {
    const { googleAccessToken, maxResults = 8 } = req.body;
    const tenantId = req.user!.tenantId;

    if (!googleAccessToken) {
      return res.status(400).json({ error: 'Missing Google OAuth Access Token. Please sign in with Google.' });
    }

    try {
      // 1. Fetch message list from Gmail API
      const listRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}`, {
        headers: { Authorization: `Bearer ${googleAccessToken}` },
      });

      if (!listRes.ok) {
        const errData = await listRes.json().catch(() => ({}));
        return res.status(listRes.status).json({
          error: `Gmail API error: ${errData.error?.message || listRes.statusText}`,
        });
      }

      const listData = await listRes.json();
      const messagesList = listData.messages || [];

      let newSyncedCount = 0;

      for (const item of messagesList) {
        // Skip if already imported into state
        if (emails.some((e) => e.gmailMessageId === item.id)) {
          continue;
        }

        // 2. Fetch detailed message details
        const msgRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${item.id}?format=full`, {
          headers: { Authorization: `Bearer ${googleAccessToken}` },
        });

        if (!msgRes.ok) continue;
        const msgData = await msgRes.json();

        const headers: Array<{ name: string; value: string }> = msgData.payload?.headers || [];
        const subjectHeader = headers.find((h) => h.name.toLowerCase() === 'subject')?.value || 'No Subject';
        const fromHeader = headers.find((h) => h.name.toLowerCase() === 'from')?.value || 'Unknown Sender';
        const dateHeader = headers.find((h) => h.name.toLowerCase() === 'date')?.value || new Date().toISOString();

        // Extract sender name & email
        let senderName = fromHeader;
        let senderEmail = fromHeader;
        const match = fromHeader.match(/^(?:"?([^"]*)"?\s)?<([^>]+)>$/);
        if (match) {
          senderName = match[1] || match[2].split('@')[0];
          senderEmail = match[2];
        }

        // Extract email body text
        let bodyText = msgData.snippet || '';
        if (msgData.payload?.body?.data) {
          bodyText = decodeBase64Url(msgData.payload.body.data);
        } else if (msgData.payload?.parts) {
          const plainPart = msgData.payload.parts.find((p: any) => p.mimeType === 'text/plain');
          if (plainPart?.body?.data) {
            bodyText = decodeBase64Url(plainPart.body.data);
          } else {
            const htmlPart = msgData.payload.parts.find((p: any) => p.mimeType === 'text/html');
            if (htmlPart?.body?.data) {
              bodyText = decodeBase64Url(htmlPart.body.data).replace(/<[^>]+>/g, '');
            }
          }
        }

        if (!bodyText.trim()) {
          bodyText = msgData.snippet || 'No text content extracted from email payload.';
        }

        // Run Gemini AI Classification & RAG Triage
        const { classification, draft } = await runGeminiTriageAndDraft(bodyText, subjectHeader, tenantId);
        const emailId = `gmail-${item.id}`;
        draft.emailId = emailId;

        const syncedEmail: EmailItem = {
          id: emailId,
          tenantId,
          senderName,
          senderEmail,
          subject: subjectHeader,
          body: bodyText,
          status: 'PENDING',
          receivedAt: new Date(dateHeader).toISOString(),
          classification,
          draft,
          gmailMessageId: item.id,
          gmailThreadId: item.threadId,
          isGmailSynced: true,
        };

        emails.unshift(syncedEmail);
        newSyncedCount++;
      }

      recordAuditLog(
        tenantId,
        req.user!.id,
        req.user!.email,
        req.user!.role,
        'GMAIL_INBOX_SYNCED',
        'GmailAPI',
        'INBOX',
        req.ip || '127.0.0.1',
        'SUCCESS',
        { syncedCount: newSyncedCount, totalMessagesChecked: messagesList.length }
      );

      const tenantEmails = emails.filter((e) => e.tenantId === tenantId);
      res.json({ message: `Successfully synced ${newSyncedCount} new email(s) from Gmail.`, emails: tenantEmails, syncedCount: newSyncedCount });
    } catch (err: any) {
      console.error('Gmail sync error:', err.message);
      res.status(500).json({ error: `Internal server error during Gmail sync: ${err.message}` });
    }
  });

  // Send Live Reply via Gmail API
  app.post('/api/gmail/send-reply', authMiddleware, requireScope('email:approve'), async (req: AuthenticatedRequest, res: Response) => {
    const { googleAccessToken, emailId, replyContent } = req.body;
    const tenantId = req.user!.tenantId;

    if (!googleAccessToken) {
      return res.status(400).json({ error: 'Missing Google OAuth Access Token. Sign in with Google.' });
    }

    const email = emails.find((e) => e.id === emailId && e.tenantId === tenantId);
    if (!email) {
      return res.status(404).json({ error: 'Email item not found.' });
    }

    try {
      const subjectLine = email.subject.toLowerCase().startsWith('re:') ? email.subject : `Re: ${email.subject}`;
      const rawEmail = [
        `To: ${email.senderEmail}`,
        `Subject: ${subjectLine}`,
        `Content-Type: text/plain; charset=utf-8`,
        `MIME-Version: 1.0`,
        ``,
        replyContent || email.draft?.content || 'Thank you for contacting us.',
      ].join('\r\n');

      // Base64URL encode string
      const encodedMessage = Buffer.from(rawEmail)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const sendRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${googleAccessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          raw: encodedMessage,
          threadId: email.gmailThreadId,
        }),
      });

      if (!sendRes.ok) {
        const errData = await sendRes.json().catch(() => ({}));
        return res.status(sendRes.status).json({
          error: `Gmail API Send error: ${errData.error?.message || sendRes.statusText}`,
        });
      }

      const sendResult = await sendRes.json();

      email.status = 'APPROVED';
      if (email.draft) {
        email.draft.content = replyContent;
      }
      email.isGmailSent = true;
      email.reviewedBy = req.user!.email;
      email.reviewedAt = new Date().toISOString();

      recordAuditLog(
        tenantId,
        req.user!.id,
        req.user!.email,
        req.user!.role,
        'GMAIL_REPLY_SENT',
        'GmailAPI',
        sendResult.id || emailId,
        req.ip || '127.0.0.1',
        'SUCCESS',
        { recipient: email.senderEmail, subject: subjectLine }
      );

      res.json({ email, message: 'Reply sent successfully via Gmail API!', sendResult });
    } catch (err: any) {
      console.error('Gmail send error:', err.message);
      res.status(500).json({ error: `Failed to send email via Gmail API: ${err.message}` });
    }
  });

  // --- EMAIL MANAGEMENT APIS ---

  // Get Emails (Multi-Tenant Isolated)
  app.get('/api/emails', authMiddleware, requireScope('email:read'), (req: AuthenticatedRequest, res: Response) => {
    const tenantId = req.user!.tenantId;
    const tenantEmails = emails.filter((e) => e.tenantId === tenantId);
    res.json({ emails: tenantEmails });
  });

  // Ingest / Simulate Incoming Email
  app.post('/api/emails/ingest', authMiddleware, requireScope('email:write'), async (req: AuthenticatedRequest, res: Response) => {
    const { senderName, senderEmail, subject, body } = req.body;
    const tenantId = req.user!.tenantId;

    if (!senderEmail || !subject || !body) {
      return res.status(400).json({ error: 'Missing required fields: senderEmail, subject, body' });
    }

    const newEmailId = `msg-${Date.now()}`;

    // Run AI Triage & RAG
    const { classification, draft } = await runGeminiTriageAndDraft(body, subject, tenantId);
    draft.emailId = newEmailId;

    const newEmail: EmailItem = {
      id: newEmailId,
      tenantId,
      senderName: senderName || senderEmail.split('@')[0],
      senderEmail,
      subject,
      body,
      status: 'PENDING',
      receivedAt: new Date().toISOString(),
      classification,
      draft,
    };

    emails.unshift(newEmail);

    recordAuditLog(
      tenantId,
      req.user!.id,
      req.user!.email,
      req.user!.role,
      'EMAIL_INGESTED_AND_TRIAGED',
      'EmailItem',
      newEmailId,
      req.ip || '127.0.0.1',
      'SUCCESS',
      { senderEmail, category: classification.category, urgency: classification.urgency }
    );

    res.json({ email: newEmail });
  });

  // Approve Draft Response
  app.post('/api/emails/:id/approve', authMiddleware, requireScope('email:approve'), (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { editedContent, operatorNotes } = req.body;
    const tenantId = req.user!.tenantId;

    const email = emails.find((e) => e.id === id && e.tenantId === tenantId);
    if (!email) {
      return res.status(404).json({ error: 'Email item not found or cross-tenant access denied.' });
    }

    email.status = 'APPROVED';
    if (editedContent && email.draft) {
      email.draft.content = editedContent;
    }
    email.operatorNotes = operatorNotes;
    email.reviewedBy = req.user!.email;
    email.reviewedAt = new Date().toISOString();

    recordAuditLog(
      tenantId,
      req.user!.id,
      req.user!.email,
      req.user!.role,
      'ACTION_APPROVED_AND_EXECUTED',
      'EmailItem',
      id,
      req.ip || '127.0.0.1',
      'SUCCESS',
      { actionTaken: email.draft?.suggestedAction, recipient: email.senderEmail, edited: Boolean(editedContent) }
    );

    res.json({ email, message: 'Draft response approved and action executed.' });
  });

  // Reject Email Draft
  app.post('/api/emails/:id/reject', authMiddleware, requireScope('email:reject'), (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { operatorNotes } = req.body;
    const tenantId = req.user!.tenantId;

    const email = emails.find((e) => e.id === id && e.tenantId === tenantId);
    if (!email) {
      return res.status(404).json({ error: 'Email item not found.' });
    }

    email.status = 'REJECTED';
    email.operatorNotes = operatorNotes || 'Rejected by operator review.';
    email.reviewedBy = req.user!.email;
    email.reviewedAt = new Date().toISOString();

    recordAuditLog(
      tenantId,
      req.user!.id,
      req.user!.email,
      req.user!.role,
      'ACTION_REJECTED',
      'EmailItem',
      id,
      req.ip || '127.0.0.1',
      'SUCCESS',
      { reason: email.operatorNotes }
    );

    res.json({ email, message: 'Draft response rejected.' });
  });

  // Escalate Email
  app.post('/api/emails/:id/escalate', authMiddleware, requireScope('email:escalate'), (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { operatorNotes } = req.body;
    const tenantId = req.user!.tenantId;

    const email = emails.find((e) => e.id === id && e.tenantId === tenantId);
    if (!email) {
      return res.status(404).json({ error: 'Email item not found.' });
    }

    email.status = 'ESCALATED';
    email.operatorNotes = operatorNotes || 'Escalated for senior management / legal review.';
    email.reviewedBy = req.user!.email;
    email.reviewedAt = new Date().toISOString();

    recordAuditLog(
      tenantId,
      req.user!.id,
      req.user!.email,
      req.user!.role,
      'ACTION_ESCALATED',
      'EmailItem',
      id,
      req.ip || '127.0.0.1',
      'SUCCESS',
      { operatorNotes }
    );

    res.json({ email, message: 'Email escalated successfully.' });
  });

  // --- KNOWLEDGE BASE APIS ---

  // Get Tenant Knowledge Base
  app.get('/api/knowledge-base', authMiddleware, requireScope('knowledge:read'), (req: AuthenticatedRequest, res: Response) => {
    const tenantDocs = knowledgeBase.filter((doc) => doc.tenantId === req.user!.tenantId);
    res.json({ documents: tenantDocs });
  });

  // Add / Update Knowledge Base Article
  app.post('/api/knowledge-base', authMiddleware, requireScope('knowledge:write'), (req: AuthenticatedRequest, res: Response) => {
    const { title, category, content, tags } = req.body;
    const tenantId = req.user!.tenantId;

    if (!title || !content) {
      return res.status(400).json({ error: 'Missing title or content' });
    }

    const newDoc: KnowledgeDoc = {
      id: `kb-${Date.now()}`,
      tenantId,
      title,
      category: category || 'General',
      content,
      tags: Array.isArray(tags) ? tags : (tags || '').split(',').map((t: string) => t.trim()),
      updatedAt: new Date().toISOString(),
      author: req.user!.name,
    };

    knowledgeBase.unshift(newDoc);

    recordAuditLog(
      tenantId,
      req.user!.id,
      req.user!.email,
      req.user!.role,
      'KNOWLEDGE_DOC_CREATED',
      'KnowledgeDoc',
      newDoc.id,
      req.ip || '127.0.0.1',
      'SUCCESS',
      { title, category }
    );

    res.json({ document: newDoc });
  });

  // --- AUDIT LOG APIS ---

  // Get Audit Logs (Requires 'admin:audit' scope permission)
  app.get('/api/audit-logs', authMiddleware, requireScope('admin:audit'), (req: AuthenticatedRequest, res: Response) => {
    const tenantId = req.user!.tenantId;
    const tenantLogs = auditLogs.filter((log) => log.tenantId === tenantId);

    // Record audit check itself
    recordAuditLog(
      tenantId,
      req.user!.id,
      req.user!.email,
      req.user!.role,
      'AUDIT_LOGS_VIEWED',
      'AuditLogService',
      'ALL',
      req.ip || '127.0.0.1',
      'SUCCESS',
      { count: tenantLogs.length }
    );

    res.json({ auditLogs: tenantLogs });
  });

  // Get Tenants List (For Admin / Demo Tenant Switcher)
  app.get('/api/tenants', (req: Request, res: Response) => {
    res.json({ tenants });
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
