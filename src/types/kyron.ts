export type Language = 'bn' | 'en';
export type Persona = 'seller' | 'reseller' | 'admin';

export interface BilingualText {
  bn: string;
  en: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  stock: number;
  reserved: number;
}

export interface StockHistoryEntry {
  id: string;
  timestamp: string;
  delta: number;
  reason: string;
  actor: string;
}

export interface Product {
  id: string;
  nameBn: string;
  nameEn: string;
  category: string;
  price: number;
  wholesalePrice: number;
  costPrice: number;
  reorderLevel: number;
  imageUrl?: string;
  variants: ProductVariant[];
  history: StockHistoryEntry[];
}

export type CustomerTag = 'VIP' | 'risky' | 'regular' | 'repeat';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  district: string;
  address: string;
  language: Language;
  tags: CustomerTag[];
  notes: string;
  consentMarketing: boolean;
  totalOrders: number;
  totalSpent: number;
  returnCount: number;
}

export type Channel = 'whatsapp' | 'messenger' | 'fb_comment';

export interface ParsedOrderDraft {
  customerName: string;
  phone: string;
  productId: string;
  productName: string;
  variantId: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  address: string;
  district: string;
  paymentMethod: 'bKash' | 'Nagad' | 'Bank' | 'COD';
  confidence: number; // 0 to 100
  reasoningBn: string;
  reasoningEn: string;
  needsHumanReview: boolean;
  promptInjectionDetected?: boolean;
}

export interface ConversationMessage {
  id: string;
  channel: Channel;
  customerId: string;
  customerName: string;
  phone: string;
  text: string;
  timestamp: string;
  status: 'unparsed' | 'pending_approval' | 'approved' | 'rejected' | 'escalated';
  parsedDraft?: ParsedOrderDraft;
  aiReplyDraftBn?: string;
  aiReplyDraftEn?: string;
  replyApproved?: boolean;
}

export type OrderStatus =
  | 'pending_approval'
  | 'approved'
  | 'paid'
  | 'shipped'
  | 'delivered'
  | 'returned'
  | 'rejected';

export type CourierName = 'Pathao' | 'Steadfast' | 'RedX';

export interface RiskAssessment {
  score: number; // 0 - 100 (higher = riskier)
  level: 'low' | 'medium' | 'high';
  explanationBn: string;
  explanationEn: string;
  factors: string[];
  suggestionOnly: true;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  district: string;
  address: string;
  channel: Channel;
  items: {
    productId: string;
    productName: string;
    variantId: string;
    variantName: string;
    quantity: number;
    unitPrice: number;
  }[];
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: 'bKash' | 'Nagad' | 'Bank' | 'COD';
  paymentStatus: 'unpaid' | 'pending_match' | 'paid' | 'mismatch';
  trxId?: string;
  courier?: CourierName;
  consignmentId?: string;
  status: OrderStatus;
  risk: RiskAssessment;
  createdAt: string;
  sourceConversationId?: string;
}

export interface Reseller {
  id: string;
  name: string;
  shopName: string;
  phone: string;
  district: string;
  tier: 'Silver (5%)' | 'Gold (8%)' | 'Platinum (12%)';
  commissionRate: number;
  totalSales: number;
  commissionEarned: number;
  pendingPayout: number;
  ordersCount: number;
}

export interface LiveComment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
  detectedIntent: 'order' | 'inquiry' | 'none';
  productId?: string;
  quantity?: number;
  status: 'new' | 'drafted' | 'reserved' | 'sold_out' | 'replied';
  replyDraftBn?: string;
  replyDraftEn?: string;
}

export interface LiveSession {
  id: string;
  titleBn: string;
  titleEn: string;
  status: 'live' | 'ended';
  startedAt: string;
  viewers: number;
  featuredProductIds: string[];
  comments: LiveComment[];
}

export interface SocialPost {
  id: string;
  productId: string;
  tone: 'friendly' | 'festive' | 'premium';
  captionBn: string;
  captionEn: string;
  hashtags: string[];
  scheduledFor: string;
  status: 'ai_draft' | 'approved' | 'published_simulated';
  likesSimulated: number;
  commentsSimulated: number;
}

export interface ApprovalItem {
  id: string;
  type: 'order' | 'reply' | 'post' | 'bulk_message' | 'refund';
  titleBn: string;
  titleEn: string;
  understandingBn: string;
  understandingEn: string;
  confidence: number;
  reasoningBn: string;
  reasoningEn: string;
  agentName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  relatedId?: string;
}

export interface AgentProfile {
  id: string;
  name: string;
  roleBn: string;
  roleEn: string;
  autonomy: 'suggest-only' | 'needs-approval' | 'auto-safe';
  inputs: string;
  outputs: string;
  guardrailsBn: string;
  guardrailsEn: string;
  actionsToday: number;
  enabled: boolean;
}

export interface MemoryItem {
  id: string;
  scope: 'seller' | 'customer' | 'conversation';
  key: string;
  value: string;
  updatedAt: string;
}

export interface KnowledgeDoc {
  id: string;
  titleBn: string;
  titleEn: string;
  category: 'delivery' | 'returns' | 'payment' | 'sizing';
  contentBn: string;
  contentEn: string;
  updatedAt: string;
}

export interface WorkflowRule {
  id: string;
  nameBn: string;
  nameEn: string;
  trigger: string;
  conditions: string;
  steps: string[];
  approvalGate: string;
  enabled: boolean;
  runsCount: number;
  lastRunAt: string;
}

export interface AuditEntry {
  id: string;
  index: number;
  timestamp: string;
  actor: string;
  persona: Persona;
  action: string;
  target: string;
  details: string;
  previousHash: string;
  hash: string;
}

export interface ParserTestCase {
  id: string;
  input: string;
  expectedProductHint: string;
  expectedQty: number;
  expectedDistrict: string;
  expectedPayment: 'bKash' | 'Nagad' | 'COD' | 'Escalate';
  expectedEscalate: boolean;
}
