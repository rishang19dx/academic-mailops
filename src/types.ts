export type Role = 'ADMIN' | 'OPERATOR' | 'VIEWER';

export type ScopePermission = 
  | 'email:read'
  | 'email:write'
  | 'email:approve'
  | 'email:reject'
  | 'email:escalate'
  | 'knowledge:read'
  | 'knowledge:write'
  | 'admin:audit'
  | 'tenant:manage';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string;
  tenantId: string;
  role: Role;
  scopes: ScopePermission[];
}

export interface Tenant {
  id: string;
  name: string;
  domain: string;
  plan: 'University Enterprise' | 'Pro Academic' | 'Enterprise' | 'Pro' | 'Starter';
}

export type EmailStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'ESCALATED';

export type EmailCategory = 
  | 'Academic Affairs' 
  | 'Hostel & Campus Life' 
  | 'Scholarships & Finance' 
  | 'Registry & Certificates' 
  | 'General Inquiry'
  | 'Support' 
  | 'Sales' 
  | 'Billing' 
  | 'Technical' 
  | 'Spam';

export interface ClassificationResult {
  category: EmailCategory;
  intent: string;
  urgency: 'Low' | 'Medium' | 'High' | 'Critical';
  confidence: number;
  reasoning: string;
  suggestedAction: 'REPLY' | 'ESCALATE' | 'MARK_SPAM' | 'SCHEDULE';
}

export interface DraftResponse {
  id: string;
  emailId: string;
  suggestedAction: 'REPLY' | 'ESCALATE' | 'MARK_SPAM' | 'SCHEDULE';
  content: string;
  citations: {
    docId: string;
    title: string;
    snippet: string;
    relevanceScore: number;
  }[];
  confidence: number;
  model: string;
  createdAt: string;
}

export interface EmailItem {
  id: string;
  tenantId: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  status: EmailStatus;
  receivedAt: string;
  classification?: ClassificationResult;
  draft?: DraftResponse;
  operatorNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  gmailMessageId?: string;
  gmailThreadId?: string;
  isGmailSynced?: boolean;
  isGmailSent?: boolean;
}

export interface KnowledgeDoc {
  id: string;
  tenantId: string;
  title: string;
  category: string;
  content: string;
  tags: string[];
  updatedAt: string;
  author: string;
}

export interface AuditLog {
  id: string;
  tenantId: string;
  actorId: string;
  actorEmail: string;
  actorRole: Role;
  action: string;
  resource: string;
  resourceId: string;
  ipAddress: string;
  status: 'SUCCESS' | 'DENIED' | 'FAILED';
  details?: Record<string, any>;
  timestamp: string;
}

export interface JWTPayload {
  sub: string; // userId
  email: string;
  name: string;
  tenantId: string;
  role: Role;
  scopes: ScopePermission[];
  iss: string;
  aud: string;
  iat: number;
  exp: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  tenant: Tenant | null;
  accessToken: string | null;
  idToken: string | null;
}
