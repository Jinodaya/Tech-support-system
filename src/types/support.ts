export type TicketCategory =
  | 'Hardware Issue'
  | 'Software Issue'
  | 'Network Problem'
  | 'Mobile Support'
  | 'Security Issue'
  | 'Email Support';

export type TicketPriority =
  | 'Critical'
  | 'High'
  | 'Medium'
  | 'Low'
  | 'Informational';

export type TicketStatus =
  | 'New'
  | 'In Progress'
  | 'Waiting'
  | 'Resolved'
  | 'Closed';

export type UserRole = 'Admin' | 'Agent' | 'Customer';

export type NavSection =
  | 'dashboard'
  | 'tickets'
  | 'chat'
  | 'knowledge'
  | 'customers'
  | 'agents'
  | 'analytics'
  | 'feedback'
  | 'reports';

export interface TicketNote {
  id: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  timestamp: string;
  isInternal: boolean;
}

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  customerId: string;
  customerName: string;
  assignedAgentId: string | null;
  assignedAgentName: string | null;
  createdAt: string;
  updatedAt: string;
  slaDeadline: string;
  slaTargetHours: number;
  responseTimeMinutes: number;
  escalated: boolean;
  escalationReason?: string;
  notes: TicketNote[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  plan: 'Enterprise' | 'Business' | 'Starter';
  location: string;
  joinedAt: string;
  satisfactionAvg: number;
}

export type AgentAvailability = 'Available' | 'Busy' | 'Away' | 'Offline';

export interface Agent {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  accessRole: 'Admin' | 'Agent';
  avatarUrl: string;
  availability: AgentAvailability;
  specialties: TicketCategory[];
  resolvedCount: number;
  avgResolutionHours: number;
  csatScore: number;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: TicketCategory;
  summary: string;
  steps: string[];
  author: string;
  updatedAt: string;
  views: number;
  helpfulCount: number;
  notHelpfulCount: number;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'agent';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface ChatConversation {
  id: string;
  customerId: string;
  customerName: string;
  customerCompany: string;
  channel: 'Web Widget' | 'Portal Chat';
  linkedTicketId: string | null;
  status: 'Active' | 'Waiting' | 'Ended';
  unreadCount: number;
  lastActivity: string;
  messages: ChatMessage[];
}

export interface FeedbackEntry {
  id: string;
  ticketId: string;
  ticketSubject: string;
  customerId: string;
  customerName: string;
  agentId: string;
  agentName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  npsScore: number;
  comment: string;
  submittedAt: string;
}

export interface EmailNotification {
  id: string;
  recipient: string;
  subject: string;
  preview: string;
  eventType: 'Created' | 'Assigned' | 'Escalated' | 'Resolved' | 'Survey';
  sentAt: string;
  read: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  title: string;
  linkedCustomerId?: string;
  linkedAgentId?: string;
}
