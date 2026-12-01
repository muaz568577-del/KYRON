export type Language = 'bn' | 'en';
export type PersonaRole = 'seller' | 'reseller' | 'admin';
export type Channel = 'whatsapp' | 'messenger' | 'fb_comment' | 'live_comment';
export type PaymentMethod = 'bkash' | 'nagad' | 'bank' | 'cod';
export type CourierProvider = 'pathao' | 'steadfast' | 'redx';

export interface BiText {
  bn: string;
  en: string;
}

export interface ProductVariant {
  id: string;
  label: string;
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
  variantLabel: string;
}

export interface Product {
  id: string;
  nameBn: string;
  nameEn: string;
  category: string;
  keywords: string[];
  costPrice: number;
  retailPrice: number;
  wholesalePrice: number;
  reorderLevel: number;
  variants: ProductVariant[];
  stockHistory: StockHistoryEntry[];
  imageEmoji: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  district: string;
  address: string;
  language: Language;
  tags: ('VIP' | 'Regular' | 'Risky' | 'Wholesale')[];
  notes: string;
  consentGranted: boolean;
  consentUpdatedAt: string;
  orderCount: number;
  returnCount: number;
  totalSpent: number;
}

export interface ParsedOrderDraft {
  items: {
    productId: string;
    productNameBn: string;
    productNameEn: string;
    variantId: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
  }[];
  customerName: string;
  phone: string;
  district: string;
  address: string;
  paymentMethod: PaymentMethod;
  trxId?: string;
  confidence: number;
  reasoningBn: string;
  reasoningEn: string;
  promptInjectionDetected: boolean;
  promptInjectionNote?: string;
  needsHumanReview: boolean;
  deliveryCharge: number;
  totalAmount: number;
}

export interface Conversation {
  id: string;
  channel: Channel;
  customerId: string;
  customerName: string;
  customerPhone: string;
  messageText: string;
  timestamp: string;
  status: 'new' | 'parsed' | 'approved' | 'rejected' | 'escalated';
  parsedDraft: ParsedOrderDraft;
  aiSuggestedReplyBn: string;
  aiSuggestedReplyEn: string;
  kbCitation?: string;
  unread: boolean;
}

export type OrderStatus =
  | 'pending_approval'
  | 'approved'
  | 'paid'
  | 'shipped'
  | 'delivered'
  | 'returned'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  productNameBn: string;
  productNameEn: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
}

export interface RiskAssessment {
  score: number; // 0-100
  level: 'low' | 'medium' | 'high';
  reasonsBn: string[];
  reasonsEn: string[];
  suggestionBn: string;
  suggestionEn: string;
  excludedProtectedTraits: string[];
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  district: string;
  address: string;
  channel: Channel;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'unpaid' | 'pending_verify' | 'paid' | 'cod_due' | 'mismatch';
  trxId?: string;
  status: OrderStatus;
  courier: CourierProvider;
  consignmentId?: string;
  risk: RiskAssessment;
  confidence: number;
  createdAt: string;
  approvedBy?: string;
  wasEditedOnApproval?: boolean;
  resellerId?: string;
  sourceConversationId?: string;
}

export interface ApprovalItem {
  id: string;
  type: 'order' | 'reply' | 'post' | 'bulk_message' | 'refund' | 'payment_match';
  titleBn: string;
  titleEn: string;
  understandingBn: string;
  understandingEn: string;
  reasoningBn: string;
  reasoningEn: string;
  confidence: number;
  agentName: string;
  status: 'pending' | 'approved' | 'edited_approved' | 'rejected';
  createdAt: string;
  relatedOrderId?: string;
  relatedConversationId?: string;
  payloadSummary: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  method: PaymentMethod;
  expectedAmount: number;
  claimedAmount: number;
  trxId: string;
  status: 'matched' | 'pending_review' | 'mismatch' | 'duplicate' | 'cod_due';
  flagReasonBn?: string;
  flagReasonEn?: string;
  timestamp: string;
}

export interface ShipmentTimelineEvent {
  time: string;
  labelBn: string;
  labelEn: string;
  done: boolean;
}

export interface ShipmentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  district: string;
  courier: CourierProvider;
  consignmentId: string;
  deliveryCharge: number;
  codAmount: number;
  status: 'booked' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'returned';
  timeline: ShipmentTimelineEvent[];
  risk: RiskAssessment;
}

export interface SocialPost {
  id: string;
  productId: string;
  tone: 'friendly' | 'festive' | 'premium';
  captionBn: string;
  captionEn: string;
  hashtags: string[];
  ctaBn: string;
  ctaEn: string;
  scheduledFor: string;
  status: 'ai_draft' | 'approved' | 'scheduled' | 'simulated_published';
  isAiDraft: boolean;
}

export interface LiveComment {
  id: string;
  sessionId: string;
  author: string;
  text: string;
  timestamp: string;
  detectedOrder: boolean;
  detectedProductId?: string;
  detectedQty?: number;
  stockReserved: boolean;
  soldOut: boolean;
  replyDraftBn: string;
  replyDraftEn: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface LiveSession {
  id: string;
  titleBn: string;
  titleEn: string;
  status: 'live' | 'ended' | 'scheduled';
  startedAt: string;
  peakViewers: number;
  featuredProductIds: string[];
  comments: LiveComment[];
  totalDraftedOrders: number;
  totalReservedUnits: number;
}

export interface Reseller {
  id: string;
  name: string;
  shopName: string;
  phone: string;
  district: string;
  tier: '5%' | '8%' | '12%';
  commissionRate: number;
  totalOrders: number;
  totalSales: number;
  earnedCommission: number;
  pendingPayout: number;
  status: 'active' | 'onboarding';
}

export interface AgentSpec {
  id: string;
  nameBn: string;
  nameEn: string;
  role: string;
  purposeBn: string;
  purposeEn: string;
  inputs: string[];
  outputs: string[];
  autonomyLevel: 'suggest-only' | 'needs-approval' | 'auto-safe';
  guardrailsBn: string[];
  guardrailsEn: string[];
  recentActionsCount: number;
}

export interface AgentActivity {
  id: string;
  agentId: string;
  agentName: string;
  actionBn: string;
  actionEn: string;
  timestamp: string;
  confidence: number;
  status: 'completed' | 'awaiting_approval' | 'blocked_guardrail';
}

export interface SellerMemory {
  shopName: string;
  brandTone: 'friendly' | 'festive' | 'premium';
  defaultCourier: CourierProvider;
  dhakaDeliveryFee: number;
  outsideDhakaFee: number;
  bkashNumberSimulated: string;
  nagadNumberSimulated: string;
  autoReplyGreetingBn: string;
  autoReplyGreetingEn: string;
}

export interface ConversationMemory {
  conversationId: string;
  customerName: string;
  summaryBn: string;
  summaryEn: string;
  lastUpdated: string;
}

export interface KnowledgeDoc {
  id: string;
  titleBn: string;
  titleEn: string;
  category: string;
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

export interface WorkflowRun {
  id: string;
  workflowId: string;
  workflowNameEn: string;
  workflowNameBn: string;
  timestamp: string;
  outcome: 'success' | 'awaiting_approval' | 'blocked';
  detailBn: string;
  detailEn: string;
}

export interface AuditLogEntry {
  index: number;
  id: string;
  timestamp: string;
  actor: string;
  role: PersonaRole | 'ai_agent';
  action: string;
  entityType: string;
  entityId: string;
  summaryBn: string;
  summaryEn: string;
  prevHash: string;
  hash: string;
}

export interface ParserTestCase {
  id: string;
  channel: Channel;
  input: string;
  expectedDistrict: string;
  expectedPayment: PaymentMethod;
  expectedItemsMin: number;
  expectInjectionFlag?: boolean;
  expectLowConfidence?: boolean;
  labelBn: string;
  labelEn: string;
}

export interface GrowthInsight {
  id: string;
  titleBn: string;
  titleEn: string;
  diagnosisBn: string;
  diagnosisEn: string;
  stepsBn: [string, string, string];
  stepsEn: [string, string, string];
  impactNoteBn: string;
  impactNoteEn: string;
  sampleLabel: true;
}

export interface ABTestIdea {
  id: string;
  titleBn: string;
  titleEn: string;
  variantA: string;
  variantB: string;
  status: 'planned' | 'running' | 'completed';
  winner?: 'A' | 'B' | 'inconclusive';
}
