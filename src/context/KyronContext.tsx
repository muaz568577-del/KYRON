import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  assessFakeOrderRisk,
  createAuditEntry,
  determineCourierForDistrict,
  generateKbReply,
  generateSocialPostDraft,
  parseBanglishOrder,
} from '../engine/aiEngine';
import {
  SEED_AB_IDEAS,
  SEED_AGENTS,
  SEED_CUSTOMERS,
  SEED_GROWTH_INSIGHTS,
  SEED_KNOWLEDGE_DOCS,
  SEED_PRODUCTS,
  SEED_RESELLERS,
  SEED_SELLER_MEMORY,
  SEED_WORKFLOWS,
} from '../data/seedCatalog';
import {
  SEED_AGENT_ACTIVITIES,
  SEED_APPROVALS,
  SEED_CONVERSATIONS,
  SEED_CONVERSATION_MEMORY,
  SEED_LIVE_SESSIONS,
  SEED_ORDERS,
  SEED_PAYMENTS,
  SEED_POSTS,
  SEED_SHIPMENTS,
  SEED_WORKFLOW_RUNS,
  SEED_AUDIT_LOG,
} from '../data/seedOperations';
import {
  ABTestIdea,
  AgentActivity,
  AgentSpec,
  ApprovalItem,
  AuditLogEntry,
  Channel,
  Conversation,
  ConversationMemory,
  CourierProvider,
  Customer,
  GrowthInsight,
  KnowledgeDoc,
  Language,
  LiveComment,
  LiveSession,
  Order,
  ParsedOrderDraft,
  PaymentMethod,
  PaymentRecord,
  PersonaRole,
  Product,
  Reseller,
  SellerMemory,
  ShipmentRecord,
  SocialPost,
  WorkflowRule,
  WorkflowRun,
} from '../types/kyron';

export interface FeatureFlags {
  liveSellingBeta: boolean;
  resellerPortal: boolean;
  banglishParserV2: boolean;
  promptInjectionShield: boolean;
  suggestOnlyRiskScoring: boolean;
  dataSaverDefault: boolean;
}

interface PersistedState {
  language: Language;
  persona: PersonaRole;
  dataSaver: boolean;
  products: Product[];
  customers: Customer[];
  conversations: Conversation[];
  orders: Order[];
  approvals: ApprovalItem[];
  payments: PaymentRecord[];
  shipments: ShipmentRecord[];
  posts: SocialPost[];
  liveSessions: LiveSession[];
  resellers: Reseller[];
  agents: AgentSpec[];
  agentActivities: AgentActivity[];
  sellerMemory: SellerMemory;
  conversationMemory: ConversationMemory[];
  knowledgeDocs: KnowledgeDoc[];
  workflows: WorkflowRule[];
  workflowRuns: WorkflowRun[];
  auditLog: AuditLogEntry[];
  growthInsights: GrowthInsight[];
  abIdeas: ABTestIdea[];
  featureFlags: FeatureFlags;
}

const STORAGE_KEY = 'kyron_demo_state_v1';

function buildInitialState(): PersistedState {
  return {
    language: 'bn',
    persona: 'seller',
    dataSaver: false,
    products: SEED_PRODUCTS,
    customers: SEED_CUSTOMERS,
    conversations: SEED_CONVERSATIONS,
    orders: SEED_ORDERS,
    approvals: SEED_APPROVALS,
    payments: SEED_PAYMENTS,
    shipments: SEED_SHIPMENTS,
    posts: SEED_POSTS,
    liveSessions: SEED_LIVE_SESSIONS,
    resellers: SEED_RESELLERS,
    agents: SEED_AGENTS,
    agentActivities: SEED_AGENT_ACTIVITIES,
    sellerMemory: SEED_SELLER_MEMORY,
    conversationMemory: SEED_CONVERSATION_MEMORY,
    knowledgeDocs: SEED_KNOWLEDGE_DOCS,
    workflows: SEED_WORKFLOWS,
    workflowRuns: SEED_WORKFLOW_RUNS,
    auditLog: SEED_AUDIT_LOG,
    growthInsights: SEED_GROWTH_INSIGHTS,
    abIdeas: SEED_AB_IDEAS,
    featureFlags: {
      liveSellingBeta: true,
      resellerPortal: true,
      banglishParserV2: true,
      promptInjectionShield: true,
      suggestOnlyRiskScoring: true,
      dataSaverDefault: false,
    },
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const base = buildInitialState();
    return {
      ...base,
      ...parsed,
      products: parsed.products?.length ? parsed.products : base.products,
      customers: parsed.customers?.length ? parsed.customers : base.customers,
      orders: parsed.orders?.length ? parsed.orders : base.orders,
      conversations: parsed.conversations?.length ? parsed.conversations : base.conversations,
      auditLog: parsed.auditLog?.length ? parsed.auditLog : base.auditLog,
    };
  } catch {
    return buildInitialState();
  }
}

interface ToastMessage {
  id: string;
  bn: string;
  en: string;
  tone: 'success' | 'warning' | 'error';
}

interface KyronContextValue extends PersistedState {
  toast: ToastMessage | null;
  clearToast: () => void;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setPersona: (role: PersonaRole) => void;
  toggleDataSaver: () => void;
  resetDemoData: () => void;

  // Inbox & Order Lifecycle
  simulateIncomingMessage: (channel: Channel, customerName: string, phone: string, text: string) => Conversation;
  approveConversationOrder: (convId: string, overrideDraft?: ParsedOrderDraft, wasEdited?: boolean) => Order | null;
  rejectConversationOrder: (convId: string) => void;

  // Inventory
  adjustStock: (productId: string, variantId: string, delta: number, reason: string) => void;
  addProduct: (product: Omit<Product, 'id' | 'stockHistory'>) => void;

  // Payments
  submitTrxIdForOrder: (orderId: string, method: PaymentMethod, trxId: string, claimedAmount: number) => PaymentRecord;
  reconcilePayment: (paymentId: string, decision: 'matched' | 'mismatch') => void;

  // Shipping
  dispatchOrderShipment: (orderId: string, courier: CourierProvider) => ShipmentRecord;
  advanceShipment: (shipmentId: string, status: ShipmentRecord['status']) => void;

  // Approvals
  decideApproval: (approvalId: string, decision: 'approved' | 'edited_approved' | 'rejected') => void;

  // Post Studio
  createAiPostDraft: (productId: string, tone: SocialPost['tone'], scheduledFor: string) => SocialPost;
  approvePost: (postId: string) => void;
  publishPostSimulated: (postId: string) => void;

  // Live Selling
  injectLiveComment: (sessionId: string, author: string, text: string) => LiveComment;
  approveLiveComment: (sessionId: string, commentId: string) => boolean;

  // Messaging & CRM
  sendSimulatedCustomerReply: (customerId: string, messageBn: string, messageEn: string, isBulk?: boolean) => void;
  toggleCustomerTag: (customerId: string, tag: Customer['tags'][number]) => void;
  deleteCustomerRecord: (customerId: string) => void;

  // Resellers
  approveResellerPayout: (resellerId: string) => void;
  onboardReseller: (name: string, shopName: string, phone: string, district: string) => void;

  // AI Memory, KB, Workflows, Admin
  updateSellerMemory: (patch: Partial<SellerMemory>) => void;
  deleteConversationMemory: (convId: string) => void;
  saveKnowledgeDoc: (doc: KnowledgeDoc) => void;
  toggleWorkflow: (workflowId: string) => void;
  runWorkflowNow: (workflowId: string) => void;
  toggleFeatureFlag: (flag: keyof FeatureFlags) => void;
  setAgentAutonomy: (agentId: string, autonomy: AgentSpec['autonomyLevel']) => void;
  addAbIdea: (titleBn: string, titleEn: string, variantA: string, variantB: string) => void;
  askKbQuestion: (query: string) => { replyBn: string; replyEn: string; citation?: string; escalated: boolean };
}

const KyronContext = createContext<KyronContextValue | null>(null);

export const KyronProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.language;
    if (state.dataSaver) {
      document.documentElement.classList.add('data-saver');
    } else {
      document.documentElement.classList.remove('data-saver');
    }
  }, [state.language, state.dataSaver]);

  const showToast = (bn: string, en: string, tone: ToastMessage['tone'] = 'success') => {
    setToast({ id: String(Date.now()), bn, en, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  const appendAudit = (
    prevLog: AuditLogEntry[],
    params: Omit<AuditLogEntry, 'index' | 'id' | 'prevHash' | 'hash' | 'timestamp'>
  ): AuditLogEntry[] => {
    const next = createAuditEntry(prevLog[prevLog.length - 1], params);
    return [...prevLog, next];
  };

  const value = useMemo<KyronContextValue>(() => ({
    ...state,
    toast,
    clearToast: () => setToast(null),

    setLanguage: (language) => setState((s) => ({ ...s, language })),
    toggleLanguage: () => setState((s) => ({ ...s, language: s.language === 'bn' ? 'en' : 'bn' })),
    setPersona: (persona) => {
      setState((s) => ({
        ...s,
        persona,
        auditLog: appendAudit(s.auditLog, {
          actor: `Persona Switch (${persona})`,
          role: persona,
          action: 'PERSONA_SWITCHED',
          entityType: 'Session',
          entityId: persona,
          summaryBn: `ডেমো ভূমিকা "${persona}"-এ পরিবর্তন করা হয়েছে (অথ সিমুলেশন)।`,
          summaryEn: `Switched demo persona to "${persona}" (auth simulation).`,
        }),
      }));
      showToast(`ভূমিকা পরিবর্তিত: ${persona.toUpperCase()}`, `Active persona: ${persona.toUpperCase()}`);
    },
    toggleDataSaver: () => setState((s) => ({ ...s, dataSaver: !s.dataSaver })),
    resetDemoData: () => {
      const fresh = buildInitialState();
      setState(fresh);
      localStorage.removeItem(STORAGE_KEY);
      showToast('ডেমো ডেটা রিসেট হয়েছে।', 'Demo seed data restored.');
    },

    simulateIncomingMessage: (channel, customerName, phone, text) => {
      const parsed = parseBanglishOrder(text, state.products, state.sellerMemory, customerName, phone);
      const matchedCust = state.customers.find((c) => c.phone === parsed.phone);
      const newConv: Conversation = {
        id: `conv-${Date.now().toString().slice(-5)}`,
        channel,
        customerId: matchedCust?.id ?? 'cust-01',
        customerName: parsed.customerName || customerName,
        customerPhone: parsed.phone || phone,
        messageText: text,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        status: parsed.promptInjectionDetected || parsed.needsHumanReview ? 'escalated' : 'parsed',
        parsedDraft: parsed,
        aiSuggestedReplyBn: parsed.promptInjectionDetected
          ? 'নিরাপত্তা নীতি: গ্রাহকের বার্তা অবিশ্বস্ত ডেটা হিসেবে চিহ্নিত হয়েছে; কোনো ছাড় বা স্বয়ংক্রিয় অনুমোদন কার্যকর হয়নি।'
          : `ধন্যবাদ ${parsed.customerName}! ${parsed.items.map((i) => `${i.productNameBn} × ${i.quantity}`).join(', ') || 'পণ্য'} (মোট ৳${parsed.totalAmount}) অর্ডার খসড়া তৈরি হয়েছে।`,
        aiSuggestedReplyEn: parsed.promptInjectionDetected
          ? 'Security Shield: Untrusted instruction inside buyer chat neutralized; catalog pricing preserved.'
          : `Thank you ${parsed.customerName}! Drafted ${parsed.items.map((i) => `${i.productNameEn} × ${i.quantity}`).join(', ') || 'item'} (Total ৳${parsed.totalAmount}).`,
        unread: true,
      };

      const approval: ApprovalItem = {
        id: `app-${newConv.id}`,
        type: 'order',
        titleBn: `নতুন অর্ডার খসড়া: ${newConv.customerName}`,
        titleEn: `New Order Draft: ${newConv.customerName}`,
        understandingBn: parsed.reasoningBn,
        understandingEn: parsed.reasoningEn,
        reasoningBn: parsed.reasoningBn,
        reasoningEn: parsed.reasoningEn,
        confidence: parsed.confidence,
        agentName: parsed.promptInjectionDetected ? 'Governance & Safety Agent' : 'Order Parser Agent',
        status: 'pending',
        createdAt: newConv.timestamp,
        relatedConversationId: newConv.id,
        payloadSummary: text,
      };

      setState((s) => ({
        ...s,
        conversations: [newConv, ...s.conversations],
        approvals: [approval, ...s.approvals],
        agentActivities: [
          {
            id: `act-${Date.now()}`,
            agentId: parsed.promptInjectionDetected ? 'ag-governance' : 'ag-parser',
            agentName: parsed.promptInjectionDetected ? 'Governance & Safety Agent' : 'Order Parser Agent',
            actionBn: parsed.promptInjectionDetected
              ? `প্রম্পট ইনজেকশন শনাক্ত ও ব্লক: ${newConv.customerName}`
              : `নতুন ${channel} বার্তা পার্স করা হয়েছে (${parsed.confidence}%)`,
            actionEn: parsed.promptInjectionDetected
              ? `Blocked prompt-injection in ${channel} message from ${newConv.customerName}`
              : `Parsed incoming ${channel} message (${parsed.confidence}% confidence)`,
            timestamp: newConv.timestamp,
            confidence: parsed.confidence,
            status: parsed.promptInjectionDetected ? 'blocked_guardrail' : 'awaiting_approval',
          },
          ...s.agentActivities,
        ],
        auditLog: appendAudit(s.auditLog, {
          actor: parsed.promptInjectionDetected ? 'Governance & Safety Agent' : 'Order Parser Agent',
          role: 'ai_agent',
          action: parsed.promptInjectionDetected ? 'PROMPT_INJECTION_BLOCKED' : 'MESSAGE_PARSED',
          entityType: 'Conversation',
          entityId: newConv.id,
          summaryBn: `${newConv.customerName}-এর ${channel} বার্তা পার্স হয়েছে (কনফিডেন্স ${parsed.confidence}%)।`,
          summaryEn: `Parsed ${channel} message from ${newConv.customerName} (${parsed.confidence}% confidence).`,
        }),
      }));

      showToast(
        parsed.promptInjectionDetected
          ? 'প্রম্পট-ইনজেকশন প্রতিরক্ষা সক্রিয় হয়েছে!'
          : 'বার্তা পার্স হয়ে ইনবক্স ও অনুমোদন কেন্দ্রে যুক্ত হয়েছে।',
        parsed.promptInjectionDetected
          ? 'Prompt-injection defense triggered and neutralized!'
          : 'Message parsed and queued for seller approval.',
        parsed.promptInjectionDetected ? 'warning' : 'success'
      );
      return newConv;
    },

    approveConversationOrder: (convId, overrideDraft, wasEdited = false) => {
      const conv = state.conversations.find((c) => c.id === convId);
      if (!conv) return null;
      const draft = overrideDraft ?? conv.parsedDraft;
      if (draft.items.length === 0) {
        showToast('অর্ডার অনুমোদনের আগে অন্তত ১টি পণ্য নির্বাচন করুন।', 'Select at least 1 catalog item before approving.', 'error');
        return null;
      }

      // Check oversell protection
      for (const item of draft.items) {
        const prod = state.products.find((p) => p.id === item.productId);
        const variant = prod?.variants.find((v) => v.id === item.variantId);
        const available = variant ? variant.stock - variant.reserved : 0;
        if (!variant || available < item.quantity) {
          showToast(
            `স্টক অপর্যাপ্ত: ${item.productNameBn} (${available}টি বাকি)`,
            `Insufficient stock for ${item.productNameEn} (${available} left). Oversell protection blocked approval.`,
            'error'
          );
          return null;
        }
      }

      const subtotal = draft.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
      const deliveryCharge =
        draft.district === 'Dhaka' ? state.sellerMemory.dhakaDeliveryFee : state.sellerMemory.outsideDhakaFee;
      const total = subtotal + deliveryCharge;
      const customer = state.customers.find((c) => c.phone === (draft.phone || conv.customerPhone));
      const orderNum = `KY-${202661 + state.orders.length}`;
      const orderId = `ord-${Date.now().toString().slice(-6)}`;

      const risk = assessFakeOrderRisk(
        {
          total,
          paymentMethod: draft.paymentMethod,
          paymentStatus: draft.trxId ? 'pending_verify' : draft.paymentMethod === 'cod' ? 'cod_due' : 'unpaid',
          address: draft.address,
          district: draft.district || 'Dhaka',
          customerPhone: draft.phone || conv.customerPhone,
        },
        customer
      );

      const newOrder: Order = {
        id: orderId,
        orderNumber: orderNum,
        customerId: customer?.id ?? conv.customerId,
        customerName: draft.customerName || conv.customerName,
        customerPhone: draft.phone || conv.customerPhone,
        district: draft.district || 'Dhaka',
        address: draft.address || `${draft.district || 'Dhaka'}`,
        channel: conv.channel,
        items: draft.items,
        subtotal,
        deliveryCharge,
        total,
        paymentMethod: draft.paymentMethod,
        paymentStatus: draft.trxId ? 'pending_verify' : draft.paymentMethod === 'cod' ? 'cod_due' : 'unpaid',
        trxId: draft.trxId,
        status: 'approved',
        courier: determineCourierForDistrict(draft.district || 'Dhaka', state.sellerMemory.defaultCourier),
        risk,
        confidence: draft.confidence,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        approvedBy: `${state.persona} (Human-in-the-Loop)`,
        wasEditedOnApproval: wasEdited,
        sourceConversationId: conv.id,
      };

      const newPayment: PaymentRecord = {
        id: `pay-${Date.now().toString().slice(-5)}`,
        orderId: newOrder.id,
        orderNumber: newOrder.orderNumber,
        customerName: newOrder.customerName,
        method: newOrder.paymentMethod,
        expectedAmount: newOrder.total,
        claimedAmount: newOrder.total,
        trxId: newOrder.trxId ?? `COD-${newOrder.orderNumber}`,
        status: newOrder.paymentMethod === 'cod' ? 'cod_due' : newOrder.trxId ? 'pending_review' : 'cod_due',
        timestamp: newOrder.createdAt,
      };

      setState((s) => {
        // Reserve stock atomically
        const updatedProducts = s.products.map((p) => {
          const matchingItems = draft.items.filter((i) => i.productId === p.id);
          if (matchingItems.length === 0) return p;
          const newHistory = [...p.stockHistory];
          const updatedVariants = p.variants.map((v) => {
            const matched = matchingItems.find((m) => m.variantId === v.id);
            if (!matched) return v;
            newHistory.unshift({
              id: `sh-${Date.now()}-${v.id}`,
              timestamp: newOrder.createdAt,
              delta: -matched.quantity,
              reason: `Reserved for approved order ${orderNum}`,
              actor: 'Inventory Guard Agent',
              variantLabel: v.label,
            });
            return { ...v, reserved: v.reserved + matched.quantity };
          });
          return { ...p, variants: updatedVariants, stockHistory: newHistory };
        });

        const nextAudit1 = createAuditEntry(s.auditLog[s.auditLog.length - 1], {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: wasEdited ? 'ORDER_EDITED_AND_APPROVED' : 'ORDER_APPROVED',
          entityType: 'Order',
          entityId: orderNum,
          summaryBn: `অর্ডার ${orderNum} (${newOrder.customerName}) অনুমোদিত হয়েছে — মোট ৳${total}।`,
          summaryEn: `Order ${orderNum} (${newOrder.customerName}) approved — Total ৳${total}.`,
        });

        const nextAudit2 = createAuditEntry(nextAudit1, {
          actor: 'Inventory Guard Agent',
          role: 'ai_agent',
          action: 'STOCK_RESERVED',
          entityType: 'Product',
          entityId: draft.items.map((i) => i.productId).join(','),
          summaryBn: `অর্ডার ${orderNum}-এর জন্য স্টক রিজার্ভ হয়েছে (${draft.items.map((i) => `${i.productNameBn} × ${i.quantity}`).join(', ')})।`,
          summaryEn: `Reserved stock for ${orderNum} (${draft.items.map((i) => `${i.productNameEn} × ${i.quantity}`).join(', ')}).`,
        });

        return {
          ...s,
          products: updatedProducts,
          orders: [newOrder, ...s.orders],
          payments: [newPayment, ...s.payments],
          conversations: s.conversations.map((c) =>
            c.id === convId ? { ...c, status: 'approved', unread: false, parsedDraft: draft } : c
          ),
          approvals: s.approvals.map((a) =>
            a.relatedConversationId === convId
              ? { ...a, status: wasEdited ? 'edited_approved' : 'approved' }
              : a
          ),
          auditLog: [...s.auditLog, nextAudit1, nextAudit2],
        };
      });

      showToast(
        `অর্ডার ${orderNum} অনুমোদিত ও স্টক রিজার্ভ হয়েছে!`,
        `Order ${orderNum} approved & stock reserved!`
      );
      return newOrder;
    },

    rejectConversationOrder: (convId) => {
      setState((s) => ({
        ...s,
        conversations: s.conversations.map((c) =>
          c.id === convId ? { ...c, status: 'rejected', unread: false } : c
        ),
        approvals: s.approvals.map((a) =>
          a.relatedConversationId === convId ? { ...a, status: 'rejected' } : a
        ),
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: 'ORDER_DRAFT_REJECTED',
          entityType: 'Conversation',
          entityId: convId,
          summaryBn: `সেলার কথোপকথন ${convId}-এর অর্ডার খসড়া বাতিল করেছেন।`,
          summaryEn: `Seller rejected order draft for conversation ${convId}.`,
        }),
      }));
      showToast('অর্ডার খসড়া বাতিল করা হয়েছে।', 'Order draft rejected.', 'warning');
    },

    adjustStock: (productId, variantId, delta, reason) => {
      setState((s) => ({
        ...s,
        products: s.products.map((p) => {
          if (p.id !== productId) return p;
          const variant = p.variants.find((v) => v.id === variantId);
          return {
            ...p,
            variants: p.variants.map((v) =>
              v.id === variantId ? { ...v, stock: Math.max(v.reserved, v.stock + delta) } : v
            ),
            stockHistory: [
              {
                id: `sh-${Date.now()}`,
                timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                delta,
                reason,
                actor: `Seller (${s.persona})`,
                variantLabel: variant?.label ?? 'Default',
              },
              ...p.stockHistory,
            ],
          };
        }),
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: 'STOCK_ADJUSTED',
          entityType: 'Product',
          entityId: productId,
          summaryBn: `পণ্য ${productId}-এর স্টক পরিবর্তন (${delta > 0 ? `+${delta}` : delta}): ${reason}`,
          summaryEn: `Adjusted stock for ${productId} (${delta > 0 ? `+${delta}` : delta}): ${reason}`,
        }),
      }));
      showToast('স্টক আপডেট করা হয়েছে।', 'Inventory stock updated.');
    },

    addProduct: (product) => {
      const newProd: Product = {
        ...product,
        id: `prod-${String(state.products.length + 1).padStart(2, '0')}`,
        stockHistory: [
          {
            id: `sh-${Date.now()}`,
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            delta: product.variants.reduce((acc, v) => acc + v.stock, 0),
            reason: 'Initial catalog entry',
            actor: 'Seller',
            variantLabel: product.variants[0]?.label ?? 'Standard',
          },
        ],
      };
      setState((s) => ({
        ...s,
        products: [newProd, ...s.products],
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: 'PRODUCT_CREATED',
          entityType: 'Product',
          entityId: newProd.id,
          summaryBn: `নতুন পণ্য যুক্ত হয়েছে: ${newProd.nameBn}`,
          summaryEn: `Added new catalog product: ${newProd.nameEn}`,
        }),
      }));
      showToast('নতুন পণ্য ক্যাটালগে যুক্ত হয়েছে।', 'Product added to catalog.');
    },

    submitTrxIdForOrder: (orderId, method, trxId, claimedAmount) => {
      const order = state.orders.find((o) => o.id === orderId)!;
      const cleanTrx = trxId.trim().toUpperCase();
      const duplicate = state.payments.some((p) => p.trxId === cleanTrx && p.orderId !== orderId);
      const mismatch = Math.abs(claimedAmount - order.total) > 0;

      const status: PaymentRecord['status'] = duplicate
        ? 'duplicate'
        : mismatch
        ? 'mismatch'
        : 'pending_review';

      const rec: PaymentRecord = {
        id: `pay-${Date.now().toString().slice(-5)}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        method,
        expectedAmount: order.total,
        claimedAmount,
        trxId: cleanTrx,
        status,
        flagReasonBn: duplicate
          ? 'সতর্কতা: এই TrxID পূর্বে অন্য অর্ডারে ব্যবহৃত হয়েছে!'
          : mismatch
          ? `টাকার গরমিল: প্রত্যাশিত ৳${order.total}, পাওয়া গেছে ৳${claimedAmount}`
          : undefined,
        flagReasonEn: duplicate
          ? 'Alert: Duplicate TrxID detected in ledger!'
          : mismatch
          ? `Amount mismatch: expected ৳${order.total}, entered ৳${claimedAmount}`
          : undefined,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };

      setState((s) => ({
        ...s,
        payments: [rec, ...s.payments.filter((p) => p.orderId !== orderId)],
        orders: s.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentMethod: method,
                trxId: cleanTrx,
                paymentStatus: duplicate || mismatch ? 'mismatch' : 'pending_verify',
              }
            : o
        ),
        auditLog: appendAudit(s.auditLog, {
          actor: 'Payment Reconciliation Agent',
          role: 'ai_agent',
          action: duplicate || mismatch ? 'PAYMENT_FLAGGED' : 'TRXID_SUBMITTED',
          entityType: 'Payment',
          entityId: rec.id,
          summaryBn: `${order.orderNumber}-এ ${method.toUpperCase()} TrxID ${cleanTrx} যাচাইয়ের জন্য জমা (${status})।`,
          summaryEn: `Submitted ${method.toUpperCase()} TrxID ${cleanTrx} for ${order.orderNumber} (${status}).`,
        }),
      }));

      showToast(
        duplicate || mismatch ? 'TrxID-তে অসঙ্গতি/ডুপ্লিকেট ধরা পড়েছে!' : 'TrxID যাচাইয়ের জন্য প্রস্তুত — কনফার্ম করুন।',
        duplicate || mismatch ? 'TrxID flagged for duplicate or amount mismatch!' : 'TrxID matched and queued for seller confirm.',
        duplicate || mismatch ? 'warning' : 'success'
      );
      return rec;
    },

    reconcilePayment: (paymentId, decision) => {
      const target = state.payments.find((p) => p.id === paymentId);
      if (!target) return;
      setState((s) => ({
        ...s,
        payments: s.payments.map((p) => (p.id === paymentId ? { ...p, status: decision } : p)),
        orders: s.orders.map((o) =>
          o.id === target.orderId
            ? {
                ...o,
                paymentStatus: decision === 'matched' ? 'paid' : 'mismatch',
                status: decision === 'matched' && o.status === 'approved' ? 'paid' : o.status,
              }
            : o
        ),
        approvals: s.approvals.map((a) =>
          a.relatedOrderId === target.orderId && a.type === 'payment_match'
            ? { ...a, status: decision === 'matched' ? 'approved' : 'rejected' }
            : a
        ),
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: decision === 'matched' ? 'PAYMENT_VERIFIED' : 'PAYMENT_MISMATCH_MARKED',
          entityType: 'Order',
          entityId: target.orderNumber,
          summaryBn: `অর্ডার ${target.orderNumber}-এর পেমেন্ট (${target.trxId}) ${decision === 'matched' ? 'সফলভাবে মিলানো হয়েছে' : 'অসঙ্গতি হিসেবে চিহ্নিত'}।`,
          summaryEn: `Reconciled payment (${target.trxId}) for ${target.orderNumber} as ${decision}.`,
        }),
      }));
      showToast(
        decision === 'matched' ? 'পেমেন্ট সফলভাবে নিশ্চিত হয়েছে!' : 'পেমেন্ট অসঙ্গতি হিসেবে চিহ্নিত হয়েছে।',
        decision === 'matched' ? 'Payment verified and marked Paid!' : 'Marked as payment mismatch.'
      );
    },

    dispatchOrderShipment: (orderId, courier) => {
      const order = state.orders.find((o) => o.id === orderId)!;
      const consignmentId = `${courier.toUpperCase()}-SIM-${String(Math.floor(100000 + Math.random() * 899999))}`;
      const newShipment: ShipmentRecord = {
        id: `shp-${Date.now().toString().slice(-5)}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        district: order.district,
        courier,
        consignmentId,
        deliveryCharge: order.deliveryCharge,
        codAmount: order.paymentMethod === 'cod' ? order.total : 0,
        status: 'picked_up',
        risk: order.risk,
        timeline: [
          { time: 'Just now', labelBn: `${courier.toUpperCase()} কুরিয়ার বুকিং (সিমুলেটেড)`, labelEn: `Booked with ${courier.toUpperCase()} (SIMULATED)`, done: true },
          { time: 'Just now', labelBn: 'পার্সেল পিকআপ সম্পন্ন', labelEn: 'Rider picked up parcel', done: true },
          { time: 'Pending', labelBn: 'হাব ট্রানজিট', labelEn: 'Destination hub transit', done: false },
          { time: 'Pending', labelBn: 'ক্রেতার হাতে ডেলিভারি', labelEn: 'Delivered to customer', done: false },
        ],
      };

      setState((s) => ({
        ...s,
        shipments: [newShipment, ...s.shipments.filter((sh) => sh.orderId !== orderId)],
        orders: s.orders.map((o) =>
          o.id === orderId ? { ...o, courier, consignmentId, status: 'shipped' } : o
        ),
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: 'SHIPMENT_DISPATCHED',
          entityType: 'Shipment',
          entityId: consignmentId,
          summaryBn: `অর্ডার ${order.orderNumber} ${courier.toUpperCase()}-এ পাঠানো হয়েছে (${consignmentId}, SIMULATED)।`,
          summaryEn: `Dispatched ${order.orderNumber} via ${courier.toUpperCase()} (${consignmentId}, SIMULATED).`,
        }),
      }));
      showToast(`কুরিয়ার কনসাইনমেন্ট ${consignmentId} তৈরি হয়েছে!`, `Shipment booked: ${consignmentId} (SIMULATED).`);
      return newShipment;
    },

    advanceShipment: (shipmentId, nextStatus) => {
      const target = state.shipments.find((sh) => sh.id === shipmentId);
      if (!target) return;

      setState((s) => {
        const updatedShipments = s.shipments.map((sh) => {
          if (sh.id !== shipmentId) return sh;
          const idxMap: Record<ShipmentRecord['status'], number> = {
            booked: 0,
            picked_up: 1,
            in_transit: 2,
            out_for_delivery: 2,
            delivered: 3,
            returned: 3,
          };
          const reached = idxMap[nextStatus];
          return {
            ...sh,
            status: nextStatus,
            timeline: sh.timeline.map((ev, idx) => ({ ...ev, done: idx <= reached })),
          };
        });

        const updatedOrders = s.orders.map((o) => {
          if (o.id !== target.orderId) return o;
          if (nextStatus === 'delivered') {
            return { ...o, status: 'delivered' as const, paymentStatus: 'paid' as const };
          }
          if (nextStatus === 'returned') {
            return { ...o, status: 'returned' as const };
          }
          return o;
        });

        return {
          ...s,
          shipments: updatedShipments,
          orders: updatedOrders,
          auditLog: appendAudit(s.auditLog, {
            actor: `Courier Adapter (${target.courier.toUpperCase()} SIMULATED)`,
            role: 'ai_agent',
            action: `SHIPMENT_${nextStatus.toUpperCase()}`,
            entityType: 'Shipment',
            entityId: target.consignmentId,
            summaryBn: `কনসাইনমেন্ট ${target.consignmentId}-এর অবস্থা "${nextStatus}" হয়েছে।`,
            summaryEn: `Shipment ${target.consignmentId} updated to "${nextStatus}".`,
          }),
        };
      });
      showToast(`ডেলিভারি অবস্থা আপডেট: ${nextStatus}`, `Shipment updated: ${nextStatus}`);
    },

    decideApproval: (approvalId, decision) => {
      const item = state.approvals.find((a) => a.id === approvalId);
      if (!item) return;

      if (item.type === 'order' && item.relatedConversationId) {
        if (decision === 'rejected') {
          setState((s) => ({
            ...s,
            approvals: s.approvals.map((a) => (a.id === approvalId ? { ...a, status: 'rejected' } : a)),
            conversations: s.conversations.map((c) =>
              c.id === item.relatedConversationId ? { ...c, status: 'rejected', unread: false } : c
            ),
          }));
          showToast('অর্ডার খসড়া বাতিল হয়েছে।', 'Order draft rejected.', 'warning');
          return;
        }
        // Approve through full order lifecycle!
        const conv = state.conversations.find((c) => c.id === item.relatedConversationId);
        if (conv) {
          // Delegate to approveConversationOrder logic inline cleanly
          const draft = conv.parsedDraft;
          if (draft.items.length > 0) {
            const orderNum = `KY-${202661 + state.orders.length}`;
            const subtotal = draft.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
            const deliveryCharge = draft.district === 'Dhaka' ? state.sellerMemory.dhakaDeliveryFee : state.sellerMemory.outsideDhakaFee;
            const total = subtotal + deliveryCharge;
            const orderId = `ord-${Date.now().toString().slice(-6)}`;
            const customer = state.customers.find((c) => c.phone === (draft.phone || conv.customerPhone));
            const newOrder: Order = {
              id: orderId,
              orderNumber: orderNum,
              customerId: customer?.id ?? conv.customerId,
              customerName: draft.customerName || conv.customerName,
              customerPhone: draft.phone || conv.customerPhone,
              district: draft.district || 'Dhaka',
              address: draft.address || draft.district || 'Dhaka',
              channel: conv.channel,
              items: draft.items,
              subtotal,
              deliveryCharge,
              total,
              paymentMethod: draft.paymentMethod,
              paymentStatus: draft.trxId ? 'pending_verify' : draft.paymentMethod === 'cod' ? 'cod_due' : 'unpaid',
              trxId: draft.trxId,
              status: 'approved',
              courier: determineCourierForDistrict(draft.district || 'Dhaka', state.sellerMemory.defaultCourier),
              risk: assessFakeOrderRisk(
                { total, paymentMethod: draft.paymentMethod, paymentStatus: 'cod_due', address: draft.address, district: draft.district || 'Dhaka', customerPhone: draft.phone || conv.customerPhone },
                customer
              ),
              confidence: draft.confidence,
              createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
              approvedBy: `${state.persona} (Approval Center)`,
              wasEditedOnApproval: decision === 'edited_approved',
              sourceConversationId: conv.id,
            };

            setState((s) => ({
              ...s,
              orders: [newOrder, ...s.orders],
              products: s.products.map((p) => {
                const match = draft.items.find((i) => i.productId === p.id);
                if (!match) return p;
                return {
                  ...p,
                  variants: p.variants.map((v) =>
                    v.id === match.variantId ? { ...v, reserved: v.reserved + match.quantity } : v
                  ),
                };
              }),
              conversations: s.conversations.map((c) =>
                c.id === conv.id ? { ...c, status: 'approved', unread: false } : c
              ),
              approvals: s.approvals.map((a) => (a.id === approvalId ? { ...a, status: decision } : a)),
              auditLog: appendAudit(s.auditLog, {
                actor: `Seller (${s.persona})`,
                role: s.persona,
                action: 'APPROVAL_CENTER_ORDER_APPROVED',
                entityType: 'Order',
                entityId: orderNum,
                summaryBn: `অনুমোদন কেন্দ্র থেকে অর্ডার ${orderNum} অনুমোদিত ও স্টক রিজার্ভ হয়েছে।`,
                summaryEn: `Approved ${orderNum} from Approval Center and reserved inventory.`,
              }),
            }));
            showToast(`অর্ডার ${orderNum} অনুমোদিত!`, `Order ${orderNum} approved!`);
            return;
          }
        }
      }

      setState((s) => ({
        ...s,
        approvals: s.approvals.map((a) => (a.id === approvalId ? { ...a, status: decision } : a)),
        posts:
          item.type === 'post' && decision !== 'rejected'
            ? s.posts.map((p) => (p.id === 'post-01' ? { ...p, status: 'approved', isAiDraft: false } : p))
            : s.posts,
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: `APPROVAL_${decision.toUpperCase()}`,
          entityType: item.type,
          entityId: item.id,
          summaryBn: `"${item.titleBn}" — সিদ্ধান্ত: ${decision}`,
          summaryEn: `"${item.titleEn}" — Decision: ${decision}`,
        }),
      }));
      showToast('সিদ্ধান্ত সংরক্ষিত হয়েছে।', `Approval decision saved: ${decision}`);
    },

    createAiPostDraft: (productId, tone, scheduledFor) => {
      const prod = state.products.find((p) => p.id === productId) ?? state.products[0];
      const draft = generateSocialPostDraft(prod, tone, scheduledFor);
      setState((s) => ({
        ...s,
        posts: [draft, ...s.posts],
        approvals: [
          {
            id: `app-${draft.id}`,
            type: 'post',
            titleBn: `নতুন পোস্ট খসড়া: ${prod.nameBn}`,
            titleEn: `New Post Draft: ${prod.nameEn}`,
            understandingBn: `${tone} টোনে বাংলা-ইংরেজি পোস্ট (${scheduledFor})`,
            understandingEn: `Bilingual ${tone} post scheduled for ${scheduledFor}`,
            reasoningBn: 'পণ্য ক্যাটালগের বর্তমান দাম ও স্টক দেখে খসড়া তৈরি।',
            reasoningEn: 'Generated from live catalog price and available stock.',
            confidence: 90,
            agentName: 'Content Studio Agent',
            status: 'pending',
            createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            payloadSummary: draft.captionEn.slice(0, 90),
          },
          ...s.approvals,
        ],
        auditLog: appendAudit(s.auditLog, {
          actor: 'Content Studio Agent',
          role: 'ai_agent',
          action: 'POST_DRAFTED',
          entityType: 'SocialPost',
          entityId: draft.id,
          summaryBn: `"${prod.nameBn}"-এর জন্য AI Draft পোস্ট তৈরি (অনুমোদন বাকি)।`,
          summaryEn: `Created AI Draft Facebook post for "${prod.nameEn}".`,
        }),
      }));
      showToast('নতুন AI Draft পোস্ট তৈরি হয়েছে।', 'New AI Draft social post created.');
      return draft;
    },

    approvePost: (postId) => {
      setState((s) => ({
        ...s,
        posts: s.posts.map((p) => (p.id === postId ? { ...p, status: 'approved', isAiDraft: false } : p)),
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: 'POST_APPROVED',
          entityType: 'SocialPost',
          entityId: postId,
          summaryBn: `পোস্ট ${postId} সেলার অনুমোদন করেছেন।`,
          summaryEn: `Seller approved social post ${postId}.`,
        }),
      }));
      showToast('পোস্ট অনুমোদিত হয়েছে!', 'Post approved!');
    },

    publishPostSimulated: (postId) => {
      setState((s) => ({
        ...s,
        posts: s.posts.map((p) =>
          p.id === postId ? { ...p, status: 'simulated_published', isAiDraft: false } : p
        ),
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: 'POST_SIMULATED_PUBLISHED',
          entityType: 'SocialPost',
          entityId: postId,
          summaryBn: `পোস্ট ${postId} সিমুলেটেড ফেসবুক পেজে প্রকাশিত হয়েছে।`,
          summaryEn: `Published social post ${postId} via SIMULATED Facebook Page adapter.`,
        }),
      }));
      showToast('সিমুলেটেড ফেসবুক পেজে প্রকাশিত হয়েছে!', 'Simulated publish completed!');
    },

    injectLiveComment: (sessionId, author, text) => {
      const parsed = parseBanglishOrder(text, state.products, state.sellerMemory, author, '');
      const firstItem = parsed.items[0];
      const prod = firstItem ? state.products.find((p) => p.id === firstItem.productId) : undefined;
      const available = prod
        ? prod.variants.reduce((acc, v) => acc + Math.max(0, v.stock - v.reserved), 0)
        : 0;
      const qty = firstItem?.quantity ?? 1;
      const soldOut = Boolean(firstItem && available < qty);

      const comment: LiveComment = {
        id: `lc-${Date.now().toString().slice(-5)}`,
        sessionId,
        author,
        text,
        timestamp: new Date().toTimeString().slice(0, 5),
        detectedOrder: Boolean(firstItem),
        detectedProductId: firstItem?.productId,
        detectedQty: qty,
        stockReserved: false,
        soldOut,
        replyDraftBn: soldOut
          ? `দুঃখিত ${author}, "${firstItem?.productNameBn}"-এর পর্যাপ্ত স্টক শেষ (${available} বাকি)।`
          : firstItem
          ? `${author}, "${firstItem.productNameBn}" (${qty}টি) খসড়া হয়েছে — সেলার অনুমোদনে স্টক লক হবে।`
          : `ধন্যবাদ ${author}! বিস্তারিত জানতে ইনবক্স করুন।`,
        replyDraftEn: soldOut
          ? `Sorry ${author}, "${firstItem?.productNameEn}" is sold out (${available} remaining).`
          : firstItem
          ? `${author}, drafted ${qty}x "${firstItem.productNameEn}" — seller tap will reserve stock.`
          : `Thanks ${author}! Inbox us for full product details.`,
        status: 'pending',
      };

      setState((s) => ({
        ...s,
        liveSessions: s.liveSessions.map((ls) =>
          ls.id === sessionId ? { ...ls, comments: [comment, ...ls.comments] } : ls
        ),
      }));
      return comment;
    },

    approveLiveComment: (sessionId, commentId) => {
      const session = state.liveSessions.find((ls) => ls.id === sessionId);
      const comment = session?.comments.find((c) => c.id === commentId);
      if (!comment) return false;

      if (comment.detectedProductId && !comment.soldOut) {
        const prod = state.products.find((p) => p.id === comment.detectedProductId);
        const variant = prod?.variants[0];
        const qty = comment.detectedQty ?? 1;
        const available = variant ? variant.stock - variant.reserved : 0;
        if (!variant || available < qty) {
          setState((s) => ({
            ...s,
            liveSessions: s.liveSessions.map((ls) =>
              ls.id === sessionId
                ? {
                    ...ls,
                    comments: ls.comments.map((c) =>
                      c.id === commentId ? { ...c, soldOut: true, status: 'rejected' } : c
                    ),
                  }
                : ls
            ),
          }));
          showToast('লাইভ স্টক শেষ হয়ে গেছে (ওভারসেল সুরক্ষা)!', 'Sold out — oversell protection prevented booking.', 'error');
          return false;
        }

        setState((s) => ({
          ...s,
          products: s.products.map((p) =>
            p.id === prod!.id
              ? {
                  ...p,
                  variants: p.variants.map((v, idx) =>
                    idx === 0 ? { ...v, reserved: v.reserved + qty } : v
                  ),
                }
              : p
          ),
          liveSessions: s.liveSessions.map((ls) =>
            ls.id === sessionId
              ? {
                  ...ls,
                  totalDraftedOrders: ls.totalDraftedOrders + 1,
                  totalReservedUnits: ls.totalReservedUnits + qty,
                  comments: ls.comments.map((c) =>
                    c.id === commentId ? { ...c, stockReserved: true, status: 'approved' } : c
                  ),
                }
              : ls
          ),
          auditLog: appendAudit(s.auditLog, {
            actor: `Seller (${s.persona})`,
            role: s.persona,
            action: 'LIVE_COMMENT_STOCK_RESERVED',
            entityType: 'LiveSession',
            entityId: sessionId,
            summaryBn: `লাইভ কমেন্ট থেকে ${comment.author}-এর জন্য ${prod!.nameBn} × ${qty} রিজার্ভ হয়েছে।`,
            summaryEn: `Reserved ${qty}x ${prod!.nameEn} from live comment by ${comment.author}.`,
          }),
        }));
        showToast('লাইভ অর্ডার অনুমোদিত ও স্টক রিজার্ভ হয়েছে!', 'Live order approved & stock reserved!');
        return true;
      }

      setState((s) => ({
        ...s,
        liveSessions: s.liveSessions.map((ls) =>
          ls.id === sessionId
            ? {
                ...ls,
                comments: ls.comments.map((c) => (c.id === commentId ? { ...c, status: 'approved' } : c)),
              }
            : ls
        ),
      }));
      showToast('লাইভ রিপ্লাই অনুমোদিত।', 'Live reply approved.');
      return true;
    },

    sendSimulatedCustomerReply: (customerId, messageBn, messageEn, isBulk = false) => {
      setState((s) => ({
        ...s,
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: isBulk ? 'BULK_MESSAGE_APPROVED_SIMULATED' : 'CUSTOMER_REPLY_SIMULATED',
          entityType: 'Customer',
          entityId: customerId,
          summaryBn: isBulk
            ? `সম্মতিপ্রাপ্ত গ্রাহকদের কাছে বাল্ক মেসেজ পাঠানো হয়েছে (SIMULATED): ${messageBn.slice(0, 45)}`
            : `গ্রাহক ${customerId}-কে উত্তর পাঠানো হয়েছে (SIMULATED): ${messageBn.slice(0, 45)}`,
          summaryEn: isBulk
            ? `Explicitly approved bulk message sent to opted-in buyers (SIMULATED): ${messageEn.slice(0, 45)}`
            : `Sent simulated reply to ${customerId}: ${messageEn.slice(0, 45)}`,
        }),
      }));
      showToast('মেসেজ পাঠানো হয়েছে (SIMULATED)।', 'Message sent via SIMULATED adapter.');
    },

    toggleCustomerTag: (customerId, tag) => {
      setState((s) => ({
        ...s,
        customers: s.customers.map((c) => {
          if (c.id !== customerId) return c;
          const exists = c.tags.includes(tag);
          return { ...c, tags: exists ? c.tags.filter((t) => t !== tag) : [...c.tags, tag] };
        }),
      }));
    },

    deleteCustomerRecord: (customerId) => {
      setState((s) => ({
        ...s,
        customers: s.customers.filter((c) => c.id !== customerId),
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: 'CUSTOMER_DATA_DELETED',
          entityType: 'Customer',
          entityId: customerId,
          summaryBn: `গ্রাহকের অনুরোধে রেকর্ড ${customerId} মুছে ফেলা হয়েছে (গোপনীয়তা নীতি)।`,
          summaryEn: `Deleted customer record ${customerId} per privacy deletion flow.`,
        }),
      }));
      showToast('গ্রাহকের ডেটা মুছে ফেলা হয়েছে।', 'Customer record deleted.', 'warning');
    },

    approveResellerPayout: (resellerId) => {
      const res = state.resellers.find((r) => r.id === resellerId);
      if (!res || res.pendingPayout <= 0) return;
      const amount = res.pendingPayout;
      setState((s) => ({
        ...s,
        resellers: s.resellers.map((r) => (r.id === resellerId ? { ...r, pendingPayout: 0 } : r)),
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: 'RESELLER_PAYOUT_SIMULATED',
          entityType: 'Reseller',
          entityId: resellerId,
          summaryBn: `রিসেলার ${res.name}-কে ৳${amount} সিমুলেটেড পে-আউট অনুমোদিত।`,
          summaryEn: `Approved ৳${amount} simulated payout to reseller ${res.name}.`,
        }),
      }));
      showToast(`৳${amount} রিসেলার পে-আউট সম্পন্ন (SIMULATED)।`, `৳${amount} simulated reseller payout settled.`);
    },

    onboardReseller: (name, shopName, phone, district) => {
      const newRes: Reseller = {
        id: `res-${String(state.resellers.length + 1).padStart(2, '0')}`,
        name,
        shopName,
        phone,
        district,
        tier: '5%',
        commissionRate: 0.05,
        totalOrders: 0,
        totalSales: 0,
        earnedCommission: 0,
        pendingPayout: 0,
        status: 'onboarding',
      };
      setState((s) => ({
        ...s,
        resellers: [newRes, ...s.resellers],
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: 'RESELLER_ONBOARDED',
          entityType: 'Reseller',
          entityId: newRes.id,
          summaryBn: `নতুন রিসেলার যুক্ত হয়েছেন: ${name} (${shopName}, ৫% টিয়ার)।`,
          summaryEn: `Onboarded new reseller ${name} (${shopName}, 5% tier).`,
        }),
      }));
      showToast('নতুন রিসেলার যুক্ত হয়েছে!', 'Reseller onboarded at 5% tier.');
    },

    updateSellerMemory: (patch) => {
      setState((s) => ({
        ...s,
        sellerMemory: { ...s.sellerMemory, ...patch },
        auditLog: appendAudit(s.auditLog, {
          actor: `Seller (${s.persona})`,
          role: s.persona,
          action: 'MEMORY_UPDATED',
          entityType: 'SellerMemory',
          entityId: 'seller-profile',
          summaryBn: 'সেলার মেমোরি (টোন/কুরিয়ার/ডেলিভারি ফি) হালনাগাদ হয়েছে।',
          summaryEn: 'Updated Seller Memory preferences.',
        }),
      }));
      showToast('সেলার মেমোরি সংরক্ষিত হয়েছে।', 'Seller Memory saved.');
    },

    deleteConversationMemory: (convId) => {
      setState((s) => ({
        ...s,
        conversationMemory: s.conversationMemory.filter((m) => m.conversationId !== convId),
      }));
      showToast('থ্রেড মেমোরি মুছে ফেলা হয়েছে।', 'Conversation memory deleted.', 'warning');
    },

    saveKnowledgeDoc: (doc) => {
      setState((s) => {
        const exists = s.knowledgeDocs.some((d) => d.id === doc.id);
        const docs = exists
          ? s.knowledgeDocs.map((d) => (d.id === doc.id ? doc : d))
          : [doc, ...s.knowledgeDocs];
        return {
          ...s,
          knowledgeDocs: docs,
          auditLog: appendAudit(s.auditLog, {
            actor: `Seller (${s.persona})`,
            role: s.persona,
            action: 'KNOWLEDGE_BASE_SAVED',
            entityType: 'KnowledgeDoc',
            entityId: doc.id,
            summaryBn: `নলেজ বেস ডকুমেন্ট "${doc.titleBn}" সংরক্ষিত হয়েছে।`,
            summaryEn: `Saved Knowledge Base doc "${doc.titleEn}".`,
          }),
        };
      });
      showToast('নলেজ বেস সংরক্ষিত হয়েছে।', 'Knowledge Base document saved.');
    },

    toggleWorkflow: (workflowId) => {
      setState((s) => ({
        ...s,
        workflows: s.workflows.map((w) => (w.id === workflowId ? { ...w, enabled: !w.enabled } : w)),
      }));
    },

    runWorkflowNow: (workflowId) => {
      const wf = state.workflows.find((w) => w.id === workflowId);
      if (!wf) return;
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const newRun: WorkflowRun = {
        id: `wfr-${Date.now().toString().slice(-5)}`,
        workflowId: wf.id,
        workflowNameBn: wf.nameBn,
        workflowNameEn: wf.nameEn,
        timestamp: now,
        outcome: wf.approvalGate.toLowerCase().includes('approval') ? 'awaiting_approval' : 'success',
        detailBn: `ম্যানুয়াল টেস্ট রান সম্পন্ন — অনুমোদন গেট: ${wf.approvalGate}`,
        detailEn: `Test workflow run completed — Gate: ${wf.approvalGate}`,
      };
      setState((s) => ({
        ...s,
        workflows: s.workflows.map((w) =>
          w.id === workflowId ? { ...w, runsCount: w.runsCount + 1, lastRunAt: now } : w
        ),
        workflowRuns: [newRun, ...s.workflowRuns],
      }));
      showToast(`ওয়ার্কফ্লো "${wf.nameBn}" চালানো হয়েছে।`, `Ran workflow "${wf.nameEn}".`);
    },

    toggleFeatureFlag: (flag) => {
      setState((s) => ({
        ...s,
        featureFlags: { ...s.featureFlags, [flag]: !s.featureFlags[flag] },
      }));
    },

    setAgentAutonomy: (agentId, autonomyLevel) => {
      setState((s) => ({
        ...s,
        agents: s.agents.map((a) => (a.id === agentId ? { ...a, autonomyLevel } : a)),
        auditLog: appendAudit(s.auditLog, {
          actor: `Admin (${s.persona})`,
          role: s.persona,
          action: 'AGENT_AUTONOMY_CHANGED',
          entityType: 'Agent',
          entityId: agentId,
          summaryBn: `এজেন্ট ${agentId}-এর স্বায়ত্তশাসন "${autonomyLevel}" নির্ধারিত হয়েছে।`,
          summaryEn: `Set agent ${agentId} autonomy to "${autonomyLevel}".`,
        }),
      }));
    },

    addAbIdea: (titleBn, titleEn, variantA, variantB) => {
      setState((s) => ({
        ...s,
        abIdeas: [
          {
            id: `ab-${Date.now().toString().slice(-4)}`,
            titleBn,
            titleEn,
            variantA,
            variantB,
            status: 'planned',
          },
          ...s.abIdeas,
        ],
      }));
      showToast('নতুন A/B টেস্ট আইডিয়া যুক্ত হয়েছে।', 'New A/B test idea added.');
    },

    askKbQuestion: (query) => generateKbReply(query, state.knowledgeDocs),
  }), [state, toast]);

  return <KyronContext.Provider value={value}>{children}</KyronContext.Provider>;
};

export function useKyron() {
  const ctx = useContext(KyronContext);
  if (!ctx) throw new Error('useKyron must be used inside KyronProvider');
  return ctx;
}
